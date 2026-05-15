import logging
from dataclasses import dataclass

import numpy as np

from app.core.config import Settings, get_settings
from app.core.exceptions import AiServiceException
from app.infrastructure.wall_embedding_repository import (
    WallEmbeddingMatch,
    WallEmbeddingRepository,
)
from app.schemas.walls import (
    ClimbingWallImageInput,
    WallSearchData,
)
from app.services.image_embedding_provider import ImageEmbeddingProvider
from app.services.storage_service import StorageService
from app.services.wall_sift_match import sift_inliers, sift_match_with_homography

log = logging.getLogger(__name__)


@dataclass(frozen=True)
class FrameSample:
    """8-sample climber-aware wall identification 의 단일 sample.

    frame_path: 원본 frame 의 disk 경로 (orchestrator 가 ref frame 으로 재사용 가능).
    frame_bytes: 그 frame 의 JPEG bytes (DINOv2 embed + SIFT 매칭에 사용).
    embedding: full frame 의 DINOv2 임베딩.
    crop_bbox: 영상 전체의 climber union bbox (모든 sample 공통). 없으면 None → full frame SIFT.
    """
    frame_path: str
    frame_bytes: bytes
    embedding: list[float]
    crop_bbox: tuple[int, int, int, int] | None = None


def _embedding_literal(embedding: list[float]) -> str:
    return "[" + ",".join(f"{value:.8f}" for value in embedding) + "]"


def create_wall_embeddings(
    images: list[ClimbingWallImageInput],
    storage: StorageService,
    embedding_provider: ImageEmbeddingProvider,
    repository: WallEmbeddingRepository,
) -> None:
    for image in images:
        media, content = storage.load_object_bytes(image.objectKey)
        embedding = embedding_provider.embed(media, content)

        repository.update_wall_image_embedding(
            climbing_center_wall_image_id=image.climbingCenterWallImageId,
            climbing_center_wall_id=image.climbingCenterWallId,
            wall_image_object_key=media.object_key,
            embedding=embedding,
        )


def find_wall_for_query(
    query_bytes: bytes,
    embedding: list[float],
    storage: StorageService,
    repository: WallEmbeddingRepository,
    settings: Settings,
) -> WallEmbeddingMatch | None:
    """cosine top-K → SIFT inliers max → top-1 (gate by wall_sift_min_inliers).

    K <= 1 면 SIFT 비활성 (기존 단일 cosine 동작).
    """
    k = max(1, settings.wall_sift_top_k)
    candidates = repository.find_nearest_walls_topk(embedding, k)
    if not candidates:
        return None
    if k == 1:
        cand = candidates[0]
        if cand.match_score < settings.wall_search_min_score:
            return None
        return cand

    best: WallEmbeddingMatch | None = None
    best_inliers = -1
    for cand in candidates:
        try:
            _, cand_bytes = storage.load_object_bytes(cand.wall_image_object_key)
        except Exception as exc:
            log.warning(
                f"wall candidate load failed wall_id={cand.wall_id} "
                f"key={cand.wall_image_object_key}: {exc}"
            )
            continue
        inliers = sift_inliers(query_bytes, cand_bytes)
        log.info(
            f"wall sift wall_id={cand.wall_id} cosine={cand.match_score:.4f} inliers={inliers}"
        )
        if inliers > best_inliers:
            best_inliers = inliers
            best = WallEmbeddingMatch(
                wall_id=cand.wall_id,
                wall_image_object_key=cand.wall_image_object_key,
                match_score=cand.match_score,
                sift_inliers=inliers,
            )

    if best is None or best_inliers < settings.wall_sift_min_inliers:
        return None
    return best


def find_wall_for_query_v2(
    samples: list[FrameSample],
    storage: StorageService,
    repository: WallEmbeddingRepository,
    settings: Settings,
) -> WallEmbeddingMatch | None:
    """Climber-aware wall identification (S14P31A402-293).

    1. samples 의 평균 embedding 으로 DINOv2 cosine top-K 후보 추출
    2. 각 후보 wall × 각 sample 의 climber-crop SIFT (LMEDS, H matrix 동반)
    3. wall 별 avg-inliers 로 top-1 결정
    4. min_inliers / margin_threshold gate — 미달 시 None (정직한 FAIL)
    5. top wall 의 sample 들 중 inliers × view_quality 최대의 (sample, H) 반환

    반환된 H 는 orchestrator.run_pipeline_v3 의 best_homography 로 재사용 가능 →
    _select_best_frame_homography 의 모든-frame SIFT loop 를 skip.
    """
    if not samples:
        return None

    k = max(2, settings.wall_sift_top_k)

    # Step 1. 평균 embedding (L2-normalized) → cosine top-K candidates
    matrix = np.array([s.embedding for s in samples], dtype=np.float32)
    avg = matrix.mean(axis=0)
    norm = float(np.linalg.norm(avg))
    if norm == 0.0:
        return None
    avg_embedding = (avg / norm).tolist()
    candidates = repository.find_nearest_walls_topk(avg_embedding, k)
    if not candidates:
        return None
    candidates_by_wall: dict[int, WallEmbeddingMatch] = {c.wall_id: c for c in candidates}

    # Step 2. 각 (candidate, sample) SIFT — climber-crop + LMEDS homography
    # per_wall[wall_id] = list of (inliers, H, view_quality, frame_path) per sample
    per_wall: dict[int, list[tuple[int, "np.ndarray | None", float, str]]] = {}
    for wall_id, cand in candidates_by_wall.items():
        try:
            _, wall_bytes = storage.load_object_bytes(cand.wall_image_object_key)
        except Exception as exc:
            log.warning(
                f"wall candidate load failed wall_id={wall_id} "
                f"key={cand.wall_image_object_key}: {exc}"
            )
            continue

        wall_arr = np.frombuffer(wall_bytes, dtype=np.uint8)
        import cv2  # local import — cv2 는 무겁고 service 모듈은 import 시간 최소화
        wall_bgr = cv2.imdecode(wall_arr, cv2.IMREAD_COLOR)
        if wall_bgr is None:
            continue
        h_w, w_w = wall_bgr.shape[:2]
        wall_corners = np.array(
            [[[0, 0], [w_w, 0], [w_w, h_w], [0, h_w]]], dtype=np.float32
        )

        sample_results: list[tuple[int, "np.ndarray | None", float, str]] = []
        for sample in samples:
            inliers, H = sift_match_with_homography(
                sample.frame_bytes, wall_bytes, crop_bbox=sample.crop_bbox,
            )
            view_quality = 0.0
            if H is not None and inliers > 0:
                frame_arr = np.frombuffer(sample.frame_bytes, dtype=np.uint8)
                frame_bgr = cv2.imdecode(frame_arr, cv2.IMREAD_COLOR)
                if frame_bgr is not None:
                    h_f, w_f = frame_bgr.shape[:2]
                    transformed = cv2.perspectiveTransform(wall_corners, H)[0]
                    area = float(cv2.contourArea(transformed.astype(np.float32)))
                    area_ratio = area / (h_f * w_f) if h_f * w_f > 0 else 0.0
                    if area_ratio > 0.01:
                        view_quality = min(area_ratio, 1.0 / area_ratio)
            sample_results.append((inliers, H, view_quality, sample.frame_path))
        per_wall[wall_id] = sample_results
        log.info(
            f"wall sift v2 wall_id={wall_id} cosine={cand.match_score:.4f} "
            f"avg_inliers={sum(r[0] for r in sample_results) / max(1, len(sample_results)):.1f} "
            f"max_inliers={max((r[0] for r in sample_results), default=0)}"
        )

    if not per_wall:
        return None

    # Step 3. wall 별 avg-inliers
    wall_avg: dict[int, float] = {
        wid: (sum(r[0] for r in results) / len(results) if results else 0.0)
        for wid, results in per_wall.items()
    }
    ranking = sorted(wall_avg.items(), key=lambda item: -item[1])
    top_wid, top_avg = ranking[0]
    second_avg = ranking[1][1] if len(ranking) > 1 else 0.0

    # Step 4. min_inliers + margin gate (정직한 FAIL)
    if top_avg < settings.wall_sift_min_inliers:
        log.info(f"wall id v2 reject: top_avg={top_avg:.1f} < min={settings.wall_sift_min_inliers}")
        return None
    margin = (top_avg - second_avg) / top_avg if top_avg > 0 else 0.0
    if margin < settings.wall_id_margin_threshold:
        log.info(
            f"wall id v2 reject (ambiguous): margin={margin:.2%} < "
            f"threshold={settings.wall_id_margin_threshold:.2%} "
            f"(top1={top_avg:.1f}, top2={second_avg:.1f})"
        )
        return None

    # Step 5. top wall 의 best (sample, H) — inliers × view_quality 최대
    top_results = [
        (inl, H, vq, fp) for (inl, H, vq, fp) in per_wall[top_wid] if H is not None
    ]
    if not top_results:
        return None
    best_inl, best_H, best_vq, best_path = max(
        top_results, key=lambda r: r[0] * r[2]
    )

    cand = candidates_by_wall[top_wid]
    return WallEmbeddingMatch(
        wall_id=cand.wall_id,
        wall_image_object_key=cand.wall_image_object_key,
        match_score=cand.match_score,
        sift_inliers=int(top_avg),
        best_homography=best_H,
        best_homography_frame_path=best_path,
    )


def search_similar_walls(
    object_key: str,
    storage: StorageService,
    embedding_provider: ImageEmbeddingProvider,
    repository: WallEmbeddingRepository,
) -> WallSearchData:
    settings = get_settings()
    media, content = storage.load_object_bytes(object_key)
    embedding = embedding_provider.embed(media, content)
    match = find_wall_for_query(content, embedding, storage, repository, settings)

    if match is None:
        raise AiServiceException(
            status_code=422,
            code="NO_MATCH",
            message="No similar wall matched the uploaded image.",
        )

    return WallSearchData(
        climbingCenterWallId=match.wall_id,
        wallImageObjectKey=match.wall_image_object_key,
        matchScore=round(match.match_score, 6),
        embedding=_embedding_literal(embedding),
    )
