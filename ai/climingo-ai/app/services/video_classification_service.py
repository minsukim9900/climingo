"""영상 자동 분류 background worker — wall identification + homography.

Stage:
  A. video → 전체 frame 추출 → N 균등 sample → DINOv2 + YOLO-pose →
     climber-aware wall identification (find_wall_for_query_v2)
  B. wall image S3 download
  C. 그 wall 의 problem 좌표 load (top_x, top_y, level)
  D. orchestrator.run_pipeline_v3 — homography + 좌표 변환 + dwell verdict
     (Stage A 의 best homography 재사용 → _select_best_frame_homography skip)
"""
from __future__ import annotations

import logging
import shutil
import tempfile
from pathlib import Path

from app.core.config import get_settings
from app.infrastructure.db import session_scope
from app.infrastructure.wall_embedding_repository import WallEmbeddingRepository
from app.pipeline.hands import track_hands_in_frame
from app.pipeline.utils import extract_frames, imread_unicode
from app.repositories.problem_repo import load_problems_for_wall
from app.repositories.user_problem_repo import (
    fetch_user_problem_for_classify,
    mark_fail,
    update_success_with_ai_inference,
)
from app.services.image_embedding_provider import get_image_embedding_provider
from app.services.result_notify import notify_classify_result
from app.services.storage_service import MediaObject, get_storage_service
from app.services.wall_embedding_service import FrameSample, find_wall_for_query_v2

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

        frames_dir = work_dir / "frames"
        try:
            frame_paths = extract_frames(
                local_video, frames_dir, fps=settings.pipeline_sample_fps
            )
        except Exception as exc:
            log.exception(f"frame extraction failed up_id={user_problem_id}: {exc}")
            _mark_fail_safe(user_problem_id)
            return
        if not frame_paths:
            log.warning(f"NO_FRAMES up_id={user_problem_id}")
            _mark_fail_safe(user_problem_id)
            return

        embedding_provider = get_image_embedding_provider()
        repo = WallEmbeddingRepository(settings=settings)

        try:
            samples = _build_wall_id_samples(
                frame_paths=frame_paths,
                video_s3_key=video_s3_key,
                embedding_provider=embedding_provider,
                sample_count=settings.wall_id_sample_count,
            )
        except Exception as exc:
            log.exception(f"sample build failed up_id={user_problem_id}: {exc}")
            _mark_fail_safe(user_problem_id)
            return
        if not samples:
            log.warning(f"NO_SAMPLES up_id={user_problem_id}")
            _mark_fail_safe(user_problem_id)
            return

        try:
            wall_match = find_wall_for_query_v2(samples, storage, repo, settings)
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
            frame_paths=frame_paths,
            best_homography=wall_match.best_homography,
            best_homography_frame_path=wall_match.best_homography_frame_path,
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


def _build_wall_id_samples(
    *,
    frame_paths: list[Path],
    video_s3_key: str,
    embedding_provider,
    sample_count: int,
) -> list[FrameSample]:
    """frame_paths 에서 sample_count 만큼 균등 추출 → (path, jpg bytes, DINOv2 embed, person_bbox).

    모든 sample 의 person_bbox 합집합으로 climber union crop bbox 계산 — 동일 영상에서
    climber 가 차지한 영역만 SIFT 가 비교하도록 (S14P31A402-293 wall id 알고리즘).
    """
    if not frame_paths:
        return []
    n = max(1, sample_count)
    if len(frame_paths) <= n:
        sampled_paths = list(frame_paths)
    else:
        stride = len(frame_paths) / n
        sampled_paths = [frame_paths[int(i * stride)] for i in range(n)]

    sample_records: list[tuple[Path, bytes, list[float], list[float] | None]] = []
    frame_w = frame_h = 0
    for fp in sampled_paths:
        try:
            img = imread_unicode(fp)
        except Exception as exc:
            log.warning(f"sample frame read failed {fp}: {exc}")
            continue
        if frame_w == 0:
            frame_h, frame_w = img.shape[:2]
        try:
            frame_bytes = fp.read_bytes()
        except OSError as exc:
            log.warning(f"sample frame read_bytes failed {fp}: {exc}")
            continue
        media_stub = MediaObject(
            object_key=f"video_frame:{video_s3_key}:{fp.name}",
            source="local",
            size_bytes=len(frame_bytes),
            content_type="image/jpeg",
            sample=frame_bytes[:1024],
        )
        embedding = embedding_provider.embed(media_stub, frame_bytes)
        pose = track_hands_in_frame(img)
        sample_records.append((fp, frame_bytes, embedding, pose.get("person_bbox")))

    if not sample_records:
        return []

    person_boxes = [pb for *_, pb in sample_records if pb is not None]
    crop_bbox: tuple[int, int, int, int] | None = None
    if person_boxes and frame_w > 0 and frame_h > 0:
        x1 = max(0, int(min(b[0] for b in person_boxes)))
        y1 = max(0, int(min(b[1] for b in person_boxes)))
        x2 = min(frame_w, int(max(b[2] for b in person_boxes)))
        y2 = min(frame_h, int(max(b[3] for b in person_boxes)))
        if x2 > x1 and y2 > y1:
            crop_bbox = (x1, y1, x2, y2)

    return [
        FrameSample(
            frame_path=str(fp),
            frame_bytes=frame_bytes,
            embedding=embedding,
            crop_bbox=crop_bbox,
        )
        for (fp, frame_bytes, embedding, _) in sample_records
    ]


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
