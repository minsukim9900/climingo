"""classify_user_problem_video unit tests (모델/DB 호출 monkeypatch)."""
from contextlib import contextmanager
from dataclasses import dataclass
from datetime import date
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


@pytest.fixture(autouse=True)
def _isolate_io(monkeypatch, tmp_path):
    """모든 외부 IO (storage, embedder, wall repo, video_meta, session, run_pipeline_v3) mock."""
    fake_storage = MagicMock()
    fake_storage.download_to_path = lambda key, dest: dest.write_bytes(b"x")
    monkeypatch.setattr(svc, "get_storage_service", lambda: fake_storage)

    monkeypatch.setattr(
        svc, "_read_first_frame",
        lambda path: (b"jpg-bytes", np.zeros((10, 10, 3), dtype=np.uint8)),
    )

    fake_embedder = MagicMock()
    fake_embedder.embed = lambda media, content: [0.1] * 768
    monkeypatch.setattr(svc, "get_image_embedding_provider", lambda: fake_embedder)

    fake_repo = MagicMock()
    fake_repo.find_nearest_walls_topk = lambda emb, k: [FakeWallMatch()]
    monkeypatch.setattr(svc, "WallEmbeddingRepository", lambda settings: fake_repo)
    monkeypatch.setattr(
        svc, "find_wall_for_query",
        lambda content, emb, storage, repo, settings: FakeWallMatch(),
    )

    monkeypatch.setattr(
        "app.pipeline.utils.video_meta",
        lambda path: {"duration_sec": 60.0, "width": 1920, "height": 1080, "fps": 30},
    )
    monkeypatch.setattr(
        "app.pipeline.utils.imread_unicode",
        lambda path: np.zeros((100, 100, 3), dtype=np.uint8),
    )

    fake_session = MagicMock()
    fake_up = MagicMock(
        user_problem_id=999, user_id=1,
        status="IN_PROGRESS", video_object_key="videos/test/v1.mp4",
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
        lambda s, up_id, pid, completed_on: captured["success"].append(
            (up_id, pid, completed_on)
        ),
    )
    monkeypatch.setattr(
        svc, "mark_fail",
        lambda s, up_id, completed_on: captured["fail"].append((up_id, completed_on)),
    )
    return captured


def _set_pipeline_result(monkeypatch, result):
    monkeypatch.setattr("app.pipeline.run_pipeline_v3", lambda **kwargs: result)


def test_success_updates_problem_id(_isolate_io, monkeypatch):
    _set_pipeline_result(
        monkeypatch,
        {"status_external": "SUCCESS", "final": {"wallId": 1, "problemId": "11"}},
    )
    svc.classify_user_problem_video(999, "videos/test/v1.mp4")
    assert _isolate_io["success"] == [(999, 11, date.today())]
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
    assert _isolate_io["fail"] == [(999, date.today())]
    assert _isolate_io["success"] == []


def test_ambiguous_external_falls_back_to_fail(_isolate_io, monkeypatch):
    _set_pipeline_result(
        monkeypatch,
        {"status_external": "AMBIGUOUS", "final": {"problemId": "11"}},
    )
    svc.classify_user_problem_video(999, "videos/test/v1.mp4")
    assert _isolate_io["fail"] == [(999, date.today())]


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
    assert _isolate_io["fail"] == [(999, date.today())]
    assert pipeline_called["flag"] is False, "short video should skip pipeline"


def test_pipeline_exception_marks_fail(_isolate_io, monkeypatch):
    def boom(**kwargs):
        raise RuntimeError("simulated GPU OOM")

    monkeypatch.setattr("app.pipeline.run_pipeline_v3", boom)
    svc.classify_user_problem_video(999, "videos/test/v1.mp4")
    assert _isolate_io["fail"] == [(999, date.today())]


def test_user_problem_not_found_returns_silently(_isolate_io, monkeypatch):
    monkeypatch.setattr(svc, "fetch_user_problem_for_classify", lambda s, _id: None)
    _set_pipeline_result(
        monkeypatch, {"status_external": "SUCCESS", "final": {"problemId": "11"}}
    )
    svc.classify_user_problem_video(999, "videos/test/v1.mp4")
    assert _isolate_io["success"] == []
    assert _isolate_io["fail"] == []


def test_no_wall_match_marks_fail(_isolate_io, monkeypatch):
    """wall search 가 None → fail."""
    monkeypatch.setattr(
        svc, "find_wall_for_query",
        lambda content, emb, storage, repo, settings: None,
    )
    pipeline_called = {"flag": False}
    monkeypatch.setattr(
        "app.pipeline.run_pipeline_v3",
        lambda **kwargs: pipeline_called.update(flag=True) or {},
    )
    svc.classify_user_problem_video(999, "videos/test/v1.mp4")
    assert _isolate_io["fail"] == [(999, date.today())]
    assert pipeline_called["flag"] is False


def test_wall_score_below_threshold_marks_fail(_isolate_io, monkeypatch):
    """cascade gate (cosine threshold or SIFT inliers) 미달 → find_wall_for_query None."""
    monkeypatch.setattr(
        svc, "find_wall_for_query",
        lambda content, emb, storage, repo, settings: None,
    )
    pipeline_called = {"flag": False}
    monkeypatch.setattr(
        "app.pipeline.run_pipeline_v3",
        lambda **kwargs: pipeline_called.update(flag=True) or {},
    )
    svc.classify_user_problem_video(999, "videos/test/v1.mp4")
    assert _isolate_io["fail"] == [(999, date.today())]
    assert pipeline_called["flag"] is False


def test_first_frame_read_failure_marks_fail(_isolate_io, monkeypatch):
    """cv2 가 첫 frame read 실패 → fail. pipeline 호출 X."""
    monkeypatch.setattr(svc, "_read_first_frame", lambda path: (None, None))
    pipeline_called = {"flag": False}
    monkeypatch.setattr(
        "app.pipeline.run_pipeline_v3",
        lambda **kwargs: pipeline_called.update(flag=True) or {},
    )
    svc.classify_user_problem_video(999, "videos/test/v1.mp4")
    assert _isolate_io["fail"] == [(999, date.today())]
    assert pipeline_called["flag"] is False


def test_video_download_fail_marks_fail(_isolate_io, monkeypatch):
    """S3 video download 예외 → fail. pipeline 호출 X."""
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
    assert _isolate_io["fail"] == [(999, date.today())]
    assert pipeline_called["flag"] is False


def test_empty_problem_db_marks_fail(_isolate_io, monkeypatch):
    """wall 매칭됐지만 problem 등록 X (신규 wall) → fail."""
    fake_problem_db = MagicMock(problems={})
    monkeypatch.setattr(svc, "load_problems_for_wall", lambda s, wid: fake_problem_db)
    pipeline_called = {"flag": False}
    monkeypatch.setattr(
        "app.pipeline.run_pipeline_v3",
        lambda **kwargs: pipeline_called.update(flag=True) or {},
    )
    svc.classify_user_problem_video(999, "videos/test/v1.mp4")
    assert _isolate_io["fail"] == [(999, date.today())]
    assert pipeline_called["flag"] is False
