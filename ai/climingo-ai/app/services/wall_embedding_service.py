import logging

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
from app.services.wall_sift_match import sift_inliers

log = logging.getLogger(__name__)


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

    # 압도적 1등 short-circuit: top-1 cosine 이 threshold 이상이면 SIFT cascade skip.
    # 같은 wall 등록 사진을 그대로 search 한 케이스 (cosine ~1.0) 가 대표적.
    top = candidates[0]
    if top.match_score >= settings.wall_cosine_fast_path_threshold:
        log.info(
            f"wall search cosine fast-path: wall_id={top.wall_id} "
            f"cosine={top.match_score:.4f} >= {settings.wall_cosine_fast_path_threshold}"
        )
        return top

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
