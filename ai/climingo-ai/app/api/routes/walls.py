from fastapi import APIRouter, Depends

from app.infrastructure.wall_embedding_repository import (
    WallEmbeddingRepository,
    get_wall_embedding_repository,
)
from app.schemas.common import ErrorResponse
from app.schemas.walls import (
    WallEmbeddingRequest,
    WallEmbeddingResponse,
    WallSearchRequest,
    WallSearchResponse,
)
from app.services.image_embedding_provider import (
    ImageEmbeddingProvider,
    get_image_embedding_provider,
)
from app.services.storage_service import StorageService, get_storage_service
from app.services.wall_embedding_service import (
    create_wall_embeddings,
    search_similar_walls,
)

router = APIRouter(prefix="/ai/walls", tags=["AI - Walls"])

error_responses = {
    400: {"model": ErrorResponse},
    404: {"model": ErrorResponse},
    413: {"model": ErrorResponse},
    422: {"model": ErrorResponse},
    500: {"model": ErrorResponse},
}


@router.post(
    "/embeddings",
    response_model=WallEmbeddingResponse,
    responses=error_responses,
    summary="Create wall embeddings from uploaded wall images",
)
def create_embeddings(
    request: WallEmbeddingRequest,
    storage: StorageService = Depends(get_storage_service),
    embedding_provider: ImageEmbeddingProvider = Depends(get_image_embedding_provider),
    repository: WallEmbeddingRepository = Depends(get_wall_embedding_repository),
) -> WallEmbeddingResponse:
    create_wall_embeddings(
        request.climbingWallImages,
        storage,
        embedding_provider,
        repository,
    )
    return WallEmbeddingResponse()


@router.post(
    "/search",
    response_model=WallSearchResponse,
    responses=error_responses,
    summary="Find a climbing wall by uploaded search image",
)
def search_walls(
    request: WallSearchRequest,
    storage: StorageService = Depends(get_storage_service),
    embedding_provider: ImageEmbeddingProvider = Depends(get_image_embedding_provider),
    repository: WallEmbeddingRepository = Depends(get_wall_embedding_repository),
) -> WallSearchResponse:
    match = search_similar_walls(
        request.objectKey,
        storage,
        embedding_provider,
        repository,
    )
    return WallSearchResponse(data=match)
