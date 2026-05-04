"""classify_user_problem_video unit tests (모델/DB 호출 monkeypatch)."""
from datetime import date
from unittest.mock import MagicMock

import pytest

from app.services import video_classification_service as svc


@pytest.fixture(autouse=True)
def _isolate_io(monkeypatch, tmp_path):
    """모든 외부 IO (S3 download, video_meta, run_pipeline_v3, session_scope) mock."""
    monkeypatch.setattr(svc, "_download_s3_to", lambda dest, key: dest.write_bytes(b"x"))

    fake_session = MagicMock()
    fake_up = MagicMock(
        user_problem_id=999,
        user_id=1,
        problem_id=1,
        status="IN_PROGRESS",
        video_object_key="videos/test/v1.mp4",
    )
    fake_problem_db = MagicMock(problems={"11#v1": MagicMock()})

    from contextlib import contextmanager

    @contextmanager
    def fake_scope():
        yield fake_session

    monkeypatch.setattr(svc, "session_scope", fake_scope)
    monkeypatch.setattr(svc, "fetch_user_problem_for_classify", lambda s, _id: fake_up)
    monkeypatch.setattr(svc, "load_problem_db_global", lambda s: fake_problem_db)

    captured = {"success": [], "fail": []}
    monkeypatch.setattr(
        svc,
        "update_success_with_ai_inference",
        lambda s, up_id, pid, completed_on: captured["success"].append(
            (up_id, pid, completed_on)
        ),
    )
    monkeypatch.setattr(
        svc,
        "mark_fail",
        lambda s, up_id, completed_on: captured["fail"].append(
            (up_id, completed_on)
        ),
    )

    monkeypatch.setattr(
        "app.pipeline.utils.video_meta",
        lambda path: {"duration_sec": 60.0, "width": 1920, "height": 1080, "fps": 30},
    )

    return captured


def _set_pipeline_result(monkeypatch, result):
    monkeypatch.setattr("app.pipeline.run_pipeline_v3", lambda **kwargs: result)


def test_success_updates_problem_id(_isolate_io, monkeypatch):
    _set_pipeline_result(
        monkeypatch,
        {"status_external": "SUCCESS", "final": {"wallId": "1", "problemId": "11"}},
    )

    svc.classify_user_problem_video(999, "videos/test/v1.mp4")

    assert _isolate_io["success"] == [(999, 11, date.today())]
    assert _isolate_io["fail"] == []


def test_success_with_view_suffix_strips_to_int(_isolate_io, monkeypatch):
    """ProblemEntry key 가 'pid#view' 형태일 때 pid 만 추출."""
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
