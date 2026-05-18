"""find_wall_for_query (DINOv2 cosine top-K + SIFT cascade) unit tests."""
from unittest.mock import MagicMock

from app.infrastructure.wall_embedding_repository import WallEmbeddingMatch
from app.services import wall_embedding_service as svc


def _settings(top_k=5, min_inliers=30, min_score=0.7, fast_path=1.01):
    """기본 fast_path=1.01 — cosine 값(<=1.0) 으로 절대 발동 X (기존 SIFT cascade test 보호)."""
    s = MagicMock()
    s.wall_sift_top_k = top_k
    s.wall_sift_min_inliers = min_inliers
    s.wall_search_min_score = min_score
    s.wall_cosine_fast_path_threshold = fast_path
    return s


def test_no_candidates_returns_none():
    repo = MagicMock()
    repo.find_nearest_walls_topk = lambda emb, k: []
    match = svc.find_wall_for_query(
        b"q", [0.1] * 768, MagicMock(), repo, _settings()
    )
    assert match is None


def test_k1_passes_cosine_threshold():
    repo = MagicMock()
    repo.find_nearest_walls_topk = lambda emb, k: [
        WallEmbeddingMatch(1, "walls/1.jpg", 0.8)
    ]
    match = svc.find_wall_for_query(
        b"q", [0.1] * 768, MagicMock(), repo, _settings(top_k=1)
    )
    assert match is not None
    assert match.wall_id == 1


def test_k1_fails_cosine_threshold():
    repo = MagicMock()
    repo.find_nearest_walls_topk = lambda emb, k: [
        WallEmbeddingMatch(1, "walls/1.jpg", 0.5)
    ]
    match = svc.find_wall_for_query(
        b"q", [0.1] * 768, MagicMock(), repo, _settings(top_k=1, min_score=0.7)
    )
    assert match is None


def test_topk_sift_selects_max_inliers(monkeypatch):
    cands = [
        WallEmbeddingMatch(1, "walls/1.jpg", 0.95),
        WallEmbeddingMatch(2, "walls/2.jpg", 0.90),
        WallEmbeddingMatch(3, "walls/3.jpg", 0.85),
    ]
    repo = MagicMock()
    repo.find_nearest_walls_topk = lambda emb, k: cands
    storage = MagicMock()
    storage.load_object_bytes = lambda key: (MagicMock(), key.encode())

    sift_results = {
        b"walls/1.jpg": 20,
        b"walls/2.jpg": 150,
        b"walls/3.jpg": 80,
    }
    monkeypatch.setattr(svc, "sift_inliers", lambda q, c: sift_results[c])

    match = svc.find_wall_for_query(
        b"q", [0.1] * 768, storage, repo, _settings(top_k=3, min_inliers=30)
    )
    assert match is not None
    assert match.wall_id == 2
    assert match.sift_inliers == 150


def test_topk_sift_gate_returns_none(monkeypatch):
    cands = [
        WallEmbeddingMatch(1, "walls/1.jpg", 0.95),
        WallEmbeddingMatch(2, "walls/2.jpg", 0.90),
    ]
    repo = MagicMock()
    repo.find_nearest_walls_topk = lambda emb, k: cands
    storage = MagicMock()
    storage.load_object_bytes = lambda key: (MagicMock(), key.encode())
    monkeypatch.setattr(svc, "sift_inliers", lambda q, c: 5)

    match = svc.find_wall_for_query(
        b"q", [0.1] * 768, storage, repo, _settings(top_k=3, min_inliers=30)
    )
    assert match is None


def test_topk_fast_path_skips_sift(monkeypatch):
    """top-1 cosine >= fast_path threshold → SIFT cascade skip, 즉시 return."""
    cands = [
        WallEmbeddingMatch(1, "walls/1.jpg", 0.97),
        WallEmbeddingMatch(2, "walls/2.jpg", 0.85),
        WallEmbeddingMatch(3, "walls/3.jpg", 0.82),
    ]
    repo = MagicMock()
    repo.find_nearest_walls_topk = lambda emb, k: cands

    sift_calls = {"count": 0}

    def fake_sift(*args, **kwargs):
        sift_calls["count"] += 1
        return 999

    monkeypatch.setattr(svc, "sift_inliers", fake_sift)
    storage = MagicMock()

    match = svc.find_wall_for_query(
        b"q", [0.1] * 768, storage, repo,
        _settings(top_k=3, fast_path=0.95),
    )
    assert match is not None
    assert match.wall_id == 1
    assert match.match_score == 0.97
    assert sift_calls["count"] == 0, "fast-path 진입 시 SIFT 호출 0회여야 함"


def test_topk_below_fast_path_uses_sift_cascade(monkeypatch):
    """top-1 cosine < fast_path threshold → 기존 SIFT cascade 그대로 동작."""
    cands = [
        WallEmbeddingMatch(1, "walls/1.jpg", 0.90),
        WallEmbeddingMatch(2, "walls/2.jpg", 0.88),
    ]
    repo = MagicMock()
    repo.find_nearest_walls_topk = lambda emb, k: cands
    storage = MagicMock()
    storage.load_object_bytes = lambda key: (MagicMock(), key.encode())
    monkeypatch.setattr(
        svc, "sift_inliers",
        lambda q, c: 200 if b"2.jpg" in c else 50,
    )

    match = svc.find_wall_for_query(
        b"q", [0.1] * 768, storage, repo,
        _settings(top_k=2, min_inliers=30, fast_path=0.95),
    )
    assert match is not None
    assert match.wall_id == 2
    assert match.sift_inliers == 200


def test_topk_storage_failure_skips_candidate(monkeypatch):
    """첫 candidate storage 실패 → 두번째 candidate 사용."""
    cands = [
        WallEmbeddingMatch(1, "walls/broken.jpg", 0.95),
        WallEmbeddingMatch(2, "walls/2.jpg", 0.90),
    ]
    repo = MagicMock()
    repo.find_nearest_walls_topk = lambda emb, k: cands

    def load(key):
        if "broken" in key:
            raise RuntimeError("S3 timeout")
        return (MagicMock(), key.encode())

    storage = MagicMock()
    storage.load_object_bytes = load
    monkeypatch.setattr(svc, "sift_inliers", lambda q, c: 100)

    match = svc.find_wall_for_query(
        b"q", [0.1] * 768, storage, repo, _settings(top_k=2, min_inliers=30)
    )
    assert match is not None
    assert match.wall_id == 2
