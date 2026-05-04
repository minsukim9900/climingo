"""영상 자동 분류 background worker."""
from __future__ import annotations

import logging
import shutil
import tempfile
from datetime import date
from pathlib import Path

from app.core.config import get_settings
from app.infrastructure.db import session_scope
from app.infrastructure.s3_client import get_s3_client
from app.repositories.problem_repo import load_problem_db_global
from app.repositories.user_problem_repo import (
    fetch_user_problem_for_classify,
    mark_fail,
    update_success_with_ai_inference,
)

log = logging.getLogger(__name__)


_STATUS_EXTERNAL_TO_API: dict[str, str] = {
    "SUCCESS": "SUCCESS",
    "FAIL": "FAIL",
}


def classify_user_problem_video(user_problem_id: int, video_s3_key: str) -> None:
    """Background entry. raise X — 200 ack 이미 반환됨. 실패 시 status='FAIL' 마킹."""
    settings = get_settings()
    work_root = Path(settings.media_temp_dir)
    work_root.mkdir(parents=True, exist_ok=True)
    work_dir = Path(tempfile.mkdtemp(prefix="climingo-classify-", dir=str(work_root)))
    today = date.today()

    try:
        local_video = work_dir / "input.mp4"
        try:
            _download_s3_to(local_video, video_s3_key)
        except Exception as exc:
            log.exception(
                f"S3 download failed up_id={user_problem_id} key={video_s3_key}: {exc}"
            )
            _mark_fail_safe(user_problem_id, today)
            return

        from app.pipeline.utils import video_meta

        meta = video_meta(local_video)
        duration_sec = float(meta.get("duration_sec", 0.0))
        if duration_sec < settings.pipeline_min_video_sec:
            log.warning(
                f"VIDEO_TOO_SHORT up_id={user_problem_id} dur={duration_sec:.2f}s"
            )
            _mark_fail_safe(user_problem_id, today)
            return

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

            problem_db = load_problem_db_global(session)
            if not problem_db.problems:
                log.warning("ProblemDB is empty — no problem_top_embedding rows")

        from app.pipeline import run_pipeline_v3

        result = run_pipeline_v3(
            video_path=local_video,
            problem_db=problem_db,
            out_dir=work_dir / "out",
            sample_fps=settings.pipeline_sample_fps,
            sticker_detect_every_n=settings.pipeline_sticker_every_n,
            top_hold_every_n=settings.pipeline_top_hold_every_n,
            hand_every_n=settings.pipeline_hand_every_n,
            radius_px=settings.pipeline_radius_px,
            top_k_per_sticker=settings.pipeline_top_k_per_sticker,
        )

        external = str(result.get("status_external", "FAIL"))
        api_status = _STATUS_EXTERNAL_TO_API.get(external, "FAIL")
        final = result.get("final", {}) or {}
        ai_problem_id_raw = final.get("problemId")
        ai_wall_id = final.get("wallId")
        ai_problem_level = final.get("problemLevel")

        ai_problem_id: int | None = None
        if ai_problem_id_raw not in (None, "", "unknown"):
            try:
                ai_problem_id = int(str(ai_problem_id_raw).split("#", 1)[0])
            except (TypeError, ValueError):
                ai_problem_id = None

        with session_scope() as session:
            if api_status == "SUCCESS" and ai_problem_id is not None:
                update_success_with_ai_inference(
                    session, user_problem_id, ai_problem_id, completed_on=today
                )
            else:
                mark_fail(session, user_problem_id, completed_on=today)

        log.info(
            f"classify done up_id={user_problem_id} wallId={ai_wall_id} "
            f"problemId={ai_problem_id} level={ai_problem_level} "
            f"api_status={api_status} (internal={external})"
        )

    except Exception as exc:
        log.exception(f"classify failed up_id={user_problem_id}: {exc}")
        _mark_fail_safe(user_problem_id, today)
    finally:
        shutil.rmtree(work_dir, ignore_errors=True)


def _download_s3_to(dest: Path, object_key: str) -> None:
    settings = get_settings()
    if settings.storage_backend == "local":
        src = (Path(settings.media_local_root) / object_key).resolve()
        if not src.exists():
            raise FileNotFoundError(f"local object not found: {src}")
        shutil.copyfile(src, dest)
        return

    if not settings.s3_bucket:
        raise RuntimeError("S3_BUCKET must be set when STORAGE_BACKEND=s3")
    client = get_s3_client()
    client.download_file(settings.s3_bucket, object_key, str(dest))


def _mark_fail_safe(user_problem_id: int, completed_on: date) -> None:
    try:
        with session_scope() as session:
            mark_fail(session, user_problem_id, completed_on)
    except Exception:
        log.exception("Failed to mark user_problem as FAIL")
