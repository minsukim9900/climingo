"""update_problem_embeddings unit tests."""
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


def test_success_updates_each_embedding(storage_stub, fake_session_scope, monkeypatch):
    monkeypatch.setattr(
        svc, "embed_holds",
        lambda img, holds: np.array([[0.1] * 768], dtype=np.float32),
    )
    update_calls: list[int] = []

    def fake_update(session, embedding_id, embedding):
        update_calls.append(embedding_id)
        return True

    monkeypatch.setattr(svc, "update_problem_top_embedding", fake_update)

    inputs = [
        ProblemTopImageInput(problemTopEmbeddingId=11, objectKey="a.jpg"),
        ProblemTopImageInput(problemTopEmbeddingId=12, objectKey="b.jpg"),
    ]
    svc.update_problem_embeddings(inputs, storage_stub)
    assert update_calls == [11, 12]


def test_embedding_not_found_raises_404(storage_stub, fake_session_scope, monkeypatch):
    monkeypatch.setattr(
        svc, "embed_holds",
        lambda img, holds: np.array([[0.1] * 768], dtype=np.float32),
    )
    monkeypatch.setattr(svc, "update_problem_top_embedding", lambda s, eid, emb: False)

    with pytest.raises(AiServiceException) as exc_info:
        svc.update_problem_embeddings(
            [ProblemTopImageInput(problemTopEmbeddingId=999, objectKey="k.jpg")],
            storage_stub,
        )
    assert exc_info.value.status_code == 404
    assert exc_info.value.code == "EMBEDDING_NOT_FOUND"


def test_empty_embedding_raises_500(storage_stub, fake_session_scope, monkeypatch):
    monkeypatch.setattr(
        svc, "embed_holds",
        lambda img, holds: np.zeros((0, 768), dtype=np.float32),
    )

    with pytest.raises(AiServiceException) as exc_info:
        svc.update_problem_embeddings(
            [ProblemTopImageInput(problemTopEmbeddingId=11, objectKey="k.jpg")],
            storage_stub,
        )
    assert exc_info.value.status_code == 500
    assert exc_info.value.code == "EMBEDDING_FAILED"
