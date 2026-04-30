from fastapi import APIRouter, Depends

from app.schemas.common import ErrorResponse
from app.schemas.users import BodyEmbeddingRequest, BodyEmbeddingResponse
from app.services.body_embedding_service import extract_body_embedding
from app.services.storage_service import StorageService, get_storage_service

router = APIRouter(prefix="/ai", tags=["AI - Users"])

error_responses = {
    400: {"model": ErrorResponse},
    404: {"model": ErrorResponse},
    500: {"model": ErrorResponse},
}


@router.post(
    "/body-embedding",
    response_model=BodyEmbeddingResponse,
    responses=error_responses,
    summary="Create a user body embedding from an uploaded body image",
)
def create_body_embedding(
    request: BodyEmbeddingRequest,
    storage: StorageService = Depends(get_storage_service),
) -> BodyEmbeddingResponse:
    return extract_body_embedding(request, storage)
