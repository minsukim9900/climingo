from fastapi import APIRouter, Depends

from app.schemas.common import ErrorResponse
from app.schemas.problems import ProblemEmbeddingRequest, ProblemEmbeddingResponse
from app.services.problem_embedding_service import create_problem_embeddings
from app.services.storage_service import StorageService, get_storage_service

router = APIRouter(prefix="/ai/problems", tags=["AI - Problems"])

error_responses = {
    400: {"model": ErrorResponse},
    404: {"model": ErrorResponse},
    500: {"model": ErrorResponse},
}


@router.post(
    "/embeddings",
    response_model=ProblemEmbeddingResponse,
    responses=error_responses,
    summary="Create problem top-hold embeddings",
)
def create_embeddings(
    request: ProblemEmbeddingRequest,
    storage: StorageService = Depends(get_storage_service),
) -> ProblemEmbeddingResponse:
    create_problem_embeddings(request.problemTopImages, storage)
    return ProblemEmbeddingResponse()
