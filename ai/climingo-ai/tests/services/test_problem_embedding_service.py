"""create_problem_embeddings unit tests."""
from contextlib import contextmanager
from unittest.mock import MagicMock

import numpy as np
import pytest

from app.core.exceptions import AiServiceException
from app.schemas.problems import ProblemTopImageInput
from app.services import problem_embedding_service as svc


@pytest.fixture
def storage_stub(monkeypatch):
    monkeypatch.setattr(svc, "imread_unicode", lambda path: np.zeros((10, 10, 3), dtype=np.uint8))
    s = MagicMock()
    s.download_to_path = lambda key, dest: dest.write_bytes(b"x")
    return s


@pytest.fixture
def fake_session_scope(monkeypatch):
    @contextmanager
    def scope():
        yield MagicMock()
    monkeypatch.setattr(svc, "session_scope", scope)


def test_problem_not_found_raises_404(storage_stub, fake_session_scope, monkeypatch):
    monkeypatch.setattr(svc, "assert_problem_exists", lambda s, pid: False)

    with pytest.raises(AiServiceException) as exc_info:
        svc.create_problem_embeddings(
            999,
            [ProblemTopImageInput(objectKey="k.jpg", imageUrl="u.jpg")],
            storage_stub,
        )
    assert exc_info.value.status_code == 404
    assert exc_info.value.code == "PROBLEM_NOT_FOUND"


def test_success_inserts_each_image(storage_stub, fake_session_scope, monkeypatch):
    monkeypatch.setattr(svc, "assert_problem_exists", lambda s, pid: True)
    monkeypatch.setattr(
        svc, "embed_holds",
        lambda img, holds: np.array([[0.1] * 2048], dtype=np.float32),
    )
    insert_calls: list[dict] = []
    counter = {"id": 100}

    def fake_insert(session, problem_id, object_key, image_url, embedding):
        counter["id"] += 1
        insert_calls.append({"pid": problem_id, "okey": object_key, "url": image_url})
        return counter["id"]

    monkeypatch.setattr(svc, "insert_problem_top_embedding", fake_insert)

    inputs = [
        ProblemTopImageInput(objectKey="a.jpg", imageUrl="https://cdn/a.jpg"),
        ProblemTopImageInput(objectKey="b.jpg", imageUrl="https://cdn/b.jpg"),
    ]
    results = svc.create_problem_embeddings(11, inputs, storage_stub)

    assert len(results) == 2
    assert results[0].problemTopEmbeddingId == 101
    assert results[0].objectKey == "a.jpg"
    assert results[1].problemTopEmbeddingId == 102
    assert results[1].objectKey == "b.jpg"
    assert insert_calls == [
        {"pid": 11, "okey": "a.jpg", "url": "https://cdn/a.jpg"},
        {"pid": 11, "okey": "b.jpg", "url": "https://cdn/b.jpg"},
    ]


def test_empty_embedding_raises_500(storage_stub, fake_session_scope, monkeypatch):
    monkeypatch.setattr(svc, "assert_problem_exists", lambda s, pid: True)
    monkeypatch.setattr(
        svc, "embed_holds",
        lambda img, holds: np.zeros((0, 2048), dtype=np.float32),
    )

    with pytest.raises(AiServiceException) as exc_info:
        svc.create_problem_embeddings(
            11,
            [ProblemTopImageInput(objectKey="k.jpg", imageUrl="u.jpg")],
            storage_stub,
        )
    assert exc_info.value.status_code == 500
    assert exc_info.value.code == "EMBEDDING_FAILED"
