"""영상 자동 분류 background worker — wall identification + homography.

Stage:
  A. video frame[0] → image embed → wall identification (find_nearest_wall)
  B. wall image S3 download
  C. 그 wall 의 problem 좌표 load (top_x, top_y, level)
  D. orchestrator.run_pipeline_v3 — homography + 좌표 변환 + dwell verdict
"""
from __future__ import annotations

import logging
import shutil
import tempfile
from pathlib import Path

import cv2
import numpy as np

from app.core.config import get_settings
from app.infrastructure.db import session_scope
from app.infrastructure.wall_embedding_repository import WallEmbeddingRepository
from app.repositories.problem_repo import load_problems_for_wall
from app.repositories.user_problem_repo import (
    fetch_user_problem_for_classify,
    mark_fail,
    update_success_with_ai_inference,
)
from app.services.image_embedding_provider import get_image_embedding_provider
from app.services.result_notify import notify_classify_result
from app.services.storage_service import MediaObject, get_storage_service
from app.services.wall_embedding_service import find_wall_for_query

log = logging.getLogger(__name__)


def classify_user_problem_video(user_problem_id: int, video_s3_key: str) -> None:
    """Background entry. raise X — 200 ack 이미 반환됨. 실패 시 status='FAIL' 마킹."""
    settings = get_settings()
    work_root = Path(settings.media_temp_dir)
    work_root.mkdir(parents=True, exist_ok=True)
    work_dir = Path(tempfile.mkdtemp(prefix="climingo-classify-", dir=str(work_root)))

    try:
        local_video = work_dir / "input.mp4"

        try:
            storage = get_storage_service()
            storage.download_to_path(video_s3_key, local_video)
        except Exception as exc:
            log.exception(
                f"S3 download failed up_id={user_problem_id} key={video_s3_key}: {exc}"
            )
            _mark_fail_safe(user_problem_id)
            return

        from app.pipeline.utils import video_meta

        meta = video_meta(local_video)
        if float(meta.get("duration_sec", 0.0)) < settings.pipeline_min_video_sec:
            log.warning(
                f"VIDEO_TOO_SHORT up_id={user_problem_id} dur={meta.get('duration_sec')}"
            )
            _mark_fail_safe(user_problem_id)
            return

        ref_frame_bytes, ref_frame_bgr = _read_first_frame(local_video)
        if ref_frame_bgr is None:
            log.warning(f"NO_FRAMES up_id={user_problem_id}")
            _mark_fail_safe(user_problem_id)
            return

        embedding_provider = get_image_embedding_provider()
        repo = WallEmbeddingRepository(settings=settings)
        media_stub = MediaObject(
            object_key=f"video_frame:{video_s3_key}",
            source="local",
            size_bytes=len(ref_frame_bytes),
            content_type="image/jpeg",
            sample=ref_frame_bytes[:1024],
        )

        try:
            embedding = embedding_provider.embed(media_stub, ref_frame_bytes)
            wall_match = find_wall_for_query(
                ref_frame_bytes,
                embedding,
                storage,
                repo,
                settings,
            )
        except Exception as exc:
            log.exception(f"wall identification failed up_id={user_problem_id}: {exc}")
            _mark_fail_safe(user_problem_id)
            return

        if wall_match is None:
            log.warning(f"NO_WALL_MATCH up_id={user_problem_id}")
            _mark_fail_safe(user_problem_id)
            return

        log.info(
            f"wall matched up_id={user_problem_id} wall_id={wall_match.wall_id} "
            f"cosine={wall_match.match_score:.3f} inliers={wall_match.sift_inliers}"
        )

        wall_image_path = work_dir / "wall.jpg"

        try:
            storage.download_to_path(wall_match.wall_image_object_key, wall_image_path)
        except Exception as exc:
            log.exception(f"wall image download failed up_id={user_problem_id}: {exc}")
            _mark_fail_safe(user_problem_id)
            return

        from app.pipeline.utils import imread_unicode

        wall_image_bgr = imread_unicode(wall_image_path)

        with session_scope() as session:
            up = fetch_user_problem_for_classify(session, user_problem_id)

            if up is None:
                log.error(f"user_problem not found id={user_problem_id}")
                return

            if up.video_object_key and up.video_object_key != video_s3_key:
                log.warning(
                    f"videoS3Key mismatch up_id={user_problem_id} "
                    f"db={up.video_object_key} req={video_s3_key}"
                )

            user_id = up.user_id
            fallback_problem_id = up.problem_id
            problem_db = load_problems_for_wall(session, wall_match.wall_id)

        if not problem_db.problems:
            log.warning(f"no problems for wall_id={wall_match.wall_id}")
            _mark_fail_safe(user_problem_id)
            return

        from app.pipeline import run_pipeline_v3

        result = run_pipeline_v3(
            video_path=local_video,
            wall_image_bgr=wall_image_bgr,
            problem_db=problem_db,
            wall_id=wall_match.wall_id,
            out_dir=work_dir / "out",
            sample_fps=settings.pipeline_sample_fps,
        )

        external = str(result.get("status_external", "FAIL"))
        final = result.get("final", {}) or {}
        ai_problem_id_raw = final.get("problemId")

        ai_problem_id: int | None = None
        if ai_problem_id_raw not in (None, "", "unknown"):
            try:
                ai_problem_id = int(str(ai_problem_id_raw).split("#", 1)[0])
            except (TypeError, ValueError):
                ai_problem_id = None

        with session_scope() as session:
            if external == "SUCCESS" and ai_problem_id is not None:
                update_success_with_ai_inference(
                    session,
                    user_problem_id,
                    ai_problem_id,
                )
            else:
                mark_fail(
                    session,
                    user_problem_id,
                )

        notify_problem_id = (
            ai_problem_id if ai_problem_id is not None else fallback_problem_id
        )
        notify_classify_result(user_id, notify_problem_id or 0, external)

        log.info(
            f"classify done up_id={user_problem_id} wallId={wall_match.wall_id} "
            f"problemId={ai_problem_id} level={final.get('problemLevel')} status={external}"
        )

    except Exception as exc:
        log.exception(f"classify failed up_id={user_problem_id}: {exc}")
        _mark_fail_safe(user_problem_id)
    finally:
        shutil.rmtree(work_dir, ignore_errors=True)


def _read_first_frame(video_path: Path):
    cap = cv2.VideoCapture(str(video_path))

    try:
        ok, frame = cap.read()

        if not ok or frame is None:
            return None, None

        ok2, buf = cv2.imencode(".jpg", frame, [cv2.IMWRITE_JPEG_QUALITY, 92])

        if not ok2:
            return None, None

        return buf.tobytes(), frame
    finally:
        cap.release()


def _mark_fail_safe(user_problem_id: int) -> None:
    user_id: int | None = None
    fallback_problem_id: int | None = None

    try:
        with session_scope() as session:
            up = fetch_user_problem_for_classify(session, user_problem_id)

            if up is not None:
                user_id = up.user_id
                fallback_problem_id = up.problem_id

            mark_fail(
                session,
                user_problem_id,
            )
    except Exception:
        log.exception("Failed to mark user_problem as FAIL")
        return

    if user_id is not None:
        notify_classify_result(user_id, fallback_problem_id or 0, "FAIL")