from fastapi import APIRouter, Depends

from app.schemas.common import ErrorResponse, OkResponse
from app.schemas.problems import ProblemEmbeddingRequest
from app.services.problem_embedding_service import update_problem_embeddings
from app.services.storage_service import StorageService, get_storage_service

router = APIRouter(prefix="/ai/problems", tags=["AI - Problems"])

error_responses = {
    400: {"model": ErrorResponse},
    404: {"model": ErrorResponse},
    500: {"model": ErrorResponse},
}


@router.post(
    "/embeddings",
    response_model=OkResponse,
    responses=error_responses,
    status_code=200,
    summary="Update problem top-hold multi-view embeddings",
)
def update_embeddings(
    request: ProblemEmbeddingRequest,
    storage: StorageService = Depends(get_storage_service),
) -> OkResponse:
    update_problem_embeddings(request.problemTopImages, storage)
    return OkResponse()
