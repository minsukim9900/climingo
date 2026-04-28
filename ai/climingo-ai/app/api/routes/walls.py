from fastapi import APIRouter, File, UploadFile

from app.schemas.walls import (
    WallEmbeddingRequest,
    WallEmbeddingResponse,
    WallSearchResponse,
)
from app.services.wall_embedding_service import (
    create_wall_embeddings,
    search_similar_walls,
)

router = APIRouter(prefix="/ai/walls", tags=["Walls"])


@router.post("/{wallId}/embeddings", response_model=WallEmbeddingResponse)
async def create_embeddings(
    wallId: int, request: WallEmbeddingRequest
) -> WallEmbeddingResponse:
    embeddings = create_wall_embeddings(wallId, request.s3Keys)
    return WallEmbeddingResponse(wallId=wallId, embeddings=embeddings)


@router.post("/search", response_model=WallSearchResponse)
async def search_walls(image: UploadFile = File(...)) -> WallSearchResponse:
    matches = await search_similar_walls(image)
    return WallSearchResponse(matches=matches)
