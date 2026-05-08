from app.core.config import get_settings
from app.core.exceptions import AiServiceException
from app.infrastructure.wall_embedding_repository import WallEmbeddingRepository
from app.schemas.walls import (
    ClimbingWallImageInput,
    WallSearchData,
)
from app.services.image_embedding_provider import ImageEmbeddingProvider
from app.services.storage_service import StorageService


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


def search_similar_walls(
    object_key: str,
    storage: StorageService,
    embedding_provider: ImageEmbeddingProvider,
    repository: WallEmbeddingRepository,
) -> WallSearchData:
    settings = get_settings()
    media, content = storage.load_object_bytes(object_key)
    embedding = embedding_provider.embed(media, content)
    match = repository.find_nearest_wall(embedding)

    if match is None:
        raise AiServiceException(
            status_code=422,
            code="NO_WALL_EMBEDDINGS",
            message="No wall embeddings are available for search.",
        )

    if match.match_score < settings.wall_search_min_score:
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
