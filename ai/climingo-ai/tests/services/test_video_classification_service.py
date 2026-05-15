"""classify_user_problem_video unit tests — climber-aware wall id (S14P31A402-293)."""
from contextlib import contextmanager
from dataclasses import dataclass
from pathlib import Path
from unittest.mock import MagicMock

import numpy as np
import pytest

from app.services import video_classification_service as svc


@dataclass
class FakeWallMatch:
    wall_id: int = 1
    wall_image_object_key: str = "walls/1/main.jpg"
    match_score: float = 0.9
    sift_inliers: int | None = 100
    best_homography: object | None = None
    best_homography_frame_path: str | None = None


@pytest.fixture(autouse=True)
def _isolate_io(monkeypatch, tmp_path):
    """모든 외부 IO mock — frame extraction / pose / DINOv2 / wall repo / storage / DB / pipeline."""
    fake_storage = MagicMock()
    fake_storage.download_to_path = lambda key, dest: Path(dest).write_bytes(b"x")
    monkeypatch.setattr(svc, "get_storage_service", lambda: fake_storage)

    fake_frame = tmp_path / "frame_001.jpg"
    fake_frame.write_bytes(b"jpg")
    monkeypatch.setattr(
        svc, "extract_frames",
        lambda video, out_dir, fps: [fake_frame, fake_frame, fake_frame],
    )

    monkeypatch.setattr(
        svc, "imread_unicode",
        lambda path: np.zeros((100, 100, 3), dtype=np.uint8),
    )

    monkeypatch.setattr(
        svc, "track_hands_in_frame",
        lambda img: {
            "n_persons": 1,
            "left_wrist": [50, 50, 0.9],
            "right_wrist": [55, 50, 0.9],
            "body_apex_y": 40.0,
            "person_bbox": [40, 40, 80, 80],
            "raw_kpts": None,
            "raw_scores": None,
        },
    )

    fake_embedder = MagicMock()
    fake_embedder.embed = lambda media, content: [0.1] * 768
    monkeypatch.setattr(svc, "get_image_embedding_provider", lambda: fake_embedder)

    fake_repo = MagicMock()
    monkeypatch.setattr(svc, "WallEmbeddingRepository", lambda settings: fake_repo)

    monkeypatch.setattr(
        svc, "find_wall_for_query_v2",
        lambda samples, storage, repo, settings: FakeWallMatch(),
    )

    monkeypatch.setattr(
        "app.pipeline.utils.video_meta",
        lambda path: {"duration_sec": 60.0, "width": 1920, "height": 1080, "fps": 30},
    )

    fake_session = MagicMock()
    fake_up = MagicMock(
        user_problem_id=999,
        user_id=1,
        status="IN_PROGRESS",
        video_object_key="videos/test/v1.mp4",
        problem_id=11,
    )
    fake_problem_db = MagicMock(problems={"11": MagicMock()})

    @contextmanager
    def fake_scope():
        yield fake_session

    monkeypatch.setattr(svc, "session_scope", fake_scope)
    monkeypatch.setattr(svc, "fetch_user_problem_for_classify", lambda s, _id: fake_up)
    monkeypatch.setattr(svc, "load_problems_for_wall", lambda s, wid: fake_problem_db)

    captured = {"success": [], "fail": []}
    monkeypatch.setattr(
        svc, "update_success_with_ai_inference",
        lambda s, up_id, pid: captured["success"].append((up_id, pid)),
    )
    monkeypatch.setattr(
        svc, "mark_fail",
        lambda s, up_id: captured["fail"].append(up_id),
    )

    monkeypatch.setattr(svc, "notify_classify_result", lambda *a, **kw: None)

    return captured


def _set_pipeline_result(monkeypatch, result):
    monkeypatch.setattr("app.pipeline.run_pipeline_v3", lambda **kwargs: result)


def test_success_updates_problem_id(_isolate_io, monkeypatch):
    _set_pipeline_result(
        monkeypatch,
        {"status_external": "SUCCESS", "final": {"wallId": 1, "problemId": "11"}},
    )
    svc.classify_user_problem_video(999, "videos/test/v1.mp4")
    assert _isolate_io["success"] == [(999, 11)]
    assert _isolate_io["fail"] == []


def test_success_with_view_suffix_strips_to_int(_isolate_io, monkeypatch):
    _set_pipeline_result(
        monkeypatch,
        {"status_external": "SUCCESS", "final": {"problemId": "42#v3"}},
    )
    svc.classify_user_problem_video(999, "videos/test/v1.mp4")
    assert _isolate_io["success"][0][1] == 42


def test_fail_external_marks_fail(_isolate_io, monkeypatch):
    _set_pipeline_result(monkeypatch, {"status_external": "FAIL", "final": {}})
    svc.classify_user_problem_video(999, "videos/test/v1.mp4")
    assert _isolate_io["fail"] == [999]
    assert _isolate_io["success"] == []


def test_ambiguous_external_falls_back_to_fail(_isolate_io, monkeypatch):
    _set_pipeline_result(
        monkeypatch,
        {"status_external": "AMBIGUOUS", "final": {"problemId": "11"}},
    )
    svc.classify_user_problem_video(999, "videos/test/v1.mp4")
    assert _isolate_io["fail"] == [999]


def test_short_video_marks_fail(_isolate_io, monkeypatch):
    monkeypatch.setattr(
        "app.pipeline.utils.video_meta",
        lambda path: {"duration_sec": 2.0},
    )
    pipeline_called = {"flag": False}

    def fake_pipeline(**kwargs):
        pipeline_called["flag"] = True
        return {}

    monkeypatch.setattr("app.pipeline.run_pipeline_v3", fake_pipeline)
    svc.classify_user_problem_video(999, "videos/test/v1.mp4")
    assert _isolate_io["fail"] == [999]
    assert pipeline_called["flag"] is False, "short video should skip pipeline"


def test_pipeline_exception_marks_fail(_isolate_io, monkeypatch):
    def boom(**kwargs):
        raise RuntimeError("simulated GPU OOM")

    monkeypatch.setattr("app.pipeline.run_pipeline_v3", boom)
    svc.classify_user_problem_video(999, "videos/test/v1.mp4")
    assert _isolate_io["fail"] == [999]


def test_user_problem_not_found_returns_silently(_isolate_io, monkeypatch):
    monkeypatch.setattr(svc, "fetch_user_problem_for_classify", lambda s, _id: None)
    _set_pipeline_result(
        monkeypatch, {"status_external": "SUCCESS", "final": {"problemId": "11"}}
    )
    svc.classify_user_problem_video(999, "videos/test/v1.mp4")
    assert _isolate_io["success"] == []
    assert _isolate_io["fail"] == []


def test_no_wall_match_marks_fail(_isolate_io, monkeypatch):
    """wall id v2 가 None (no candidates / inliers gate / margin gate) → fail, pipeline skip."""
    monkeypatch.setattr(
        svc, "find_wall_for_query_v2",
        lambda samples, storage, repo, settings: None,
    )
    pipeline_called = {"flag": False}
    monkeypatch.setattr(
        "app.pipeline.run_pipeline_v3",
        lambda **kwargs: pipeline_called.update(flag=True) or {},
    )
    svc.classify_user_problem_video(999, "videos/test/v1.mp4")
    assert _isolate_io["fail"] == [999]
    assert pipeline_called["flag"] is False


def test_no_frames_extracted_marks_fail(_isolate_io, monkeypatch):
    """frame 추출 결과 0 → fail, pipeline skip."""
    monkeypatch.setattr(
        svc, "extract_frames",
        lambda video, out_dir, fps: [],
    )
    pipeline_called = {"flag": False}
    monkeypatch.setattr(
        "app.pipeline.run_pipeline_v3",
        lambda **kwargs: pipeline_called.update(flag=True) or {},
    )
    svc.classify_user_problem_video(999, "videos/test/v1.mp4")
    assert _isolate_io["fail"] == [999]
    assert pipeline_called["flag"] is False


def test_extract_frames_exception_marks_fail(_isolate_io, monkeypatch):
    """ffmpeg 실패 등 frame 추출 예외 → fail, pipeline skip."""
    def boom(video, out_dir, fps):
        raise RuntimeError("ffmpeg failed")

    monkeypatch.setattr(svc, "extract_frames", boom)
    pipeline_called = {"flag": False}
    monkeypatch.setattr(
        "app.pipeline.run_pipeline_v3",
        lambda **kwargs: pipeline_called.update(flag=True) or {},
    )
    svc.classify_user_problem_video(999, "videos/test/v1.mp4")
    assert _isolate_io["fail"] == [999]
    assert pipeline_called["flag"] is False


def test_video_download_fail_marks_fail(_isolate_io, monkeypatch):
    """S3 download 예외 → fail, pipeline skip."""
    fake_storage = MagicMock()

    def boom_download(key, dest):
        raise RuntimeError("S3 connection error")

    fake_storage.download_to_path = boom_download
    monkeypatch.setattr(svc, "get_storage_service", lambda: fake_storage)
    pipeline_called = {"flag": False}
    monkeypatch.setattr(
        "app.pipeline.run_pipeline_v3",
        lambda **kwargs: pipeline_called.update(flag=True) or {},
    )
    svc.classify_user_problem_video(999, "videos/test/v1.mp4")
    assert _isolate_io["fail"] == [999]
    assert pipeline_called["flag"] is False


def test_empty_problem_db_marks_fail(_isolate_io, monkeypatch):
    """wall id 매칭 OK 단 problem 등록 X → fail."""
    fake_problem_db = MagicMock(problems={})
    monkeypatch.setattr(svc, "load_problems_for_wall", lambda s, wid: fake_problem_db)
    pipeline_called = {"flag": False}
    monkeypatch.setattr(
        "app.pipeline.run_pipeline_v3",
        lambda **kwargs: pipeline_called.update(flag=True) or {},
    )
    svc.classify_user_problem_video(999, "videos/test/v1.mp4")
    assert _isolate_io["fail"] == [999]
    assert pipeline_called["flag"] is False


def test_homography_passed_to_pipeline(_isolate_io, monkeypatch):
    """wall id v2 의 best_homography / frame_path 가 run_pipeline_v3 에 전달되는지."""
    fake_H = np.eye(3, dtype=np.float64)
    monkeypatch.setattr(
        svc, "find_wall_for_query_v2",
        lambda samples, storage, repo, settings: FakeWallMatch(
            best_homography=fake_H,
            best_homography_frame_path="/tmp/frame_010.jpg",
        ),
    )
    captured_kwargs = {}

    def capture_pipeline(**kwargs):
        captured_kwargs.update(kwargs)
        return {"status_external": "SUCCESS", "final": {"problemId": "11"}}

    monkeypatch.setattr("app.pipeline.run_pipeline_v3", capture_pipeline)
    svc.classify_user_problem_video(999, "videos/test/v1.mp4")
    assert captured_kwargs["best_homography"] is fake_H
    assert captured_kwargs["best_homography_frame_path"] == "/tmp/frame_010.jpg"
    assert captured_kwargs["frame_paths"]  # pre-extracted frames 도 전달
