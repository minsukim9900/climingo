from fastapi import APIRouter, Depends, Path

from app.schemas.common import ErrorResponse
from app.schemas.problems import (
    ProblemEmbeddingData,
    ProblemEmbeddingRequest,
    ProblemEmbeddingResponse,
)
from app.services.problem_embedding_service import create_problem_embeddings
from app.services.storage_service import StorageService, get_storage_service

router = APIRouter(prefix="/ai/problems", tags=["AI - Problems"])

error_responses = {
    400: {"model": ErrorResponse},
    404: {"model": ErrorResponse},
    500: {"model": ErrorResponse},
}


@router.post(
    "/{problem_id}/embeddings",
    response_model=ProblemEmbeddingResponse,
    responses=error_responses,
    summary="Create problem top-hold multi-view embeddings",
)
def create_embeddings(
    request: ProblemEmbeddingRequest,
    problem_id: int = Path(..., ge=1),
    storage: StorageService = Depends(get_storage_service),
) -> ProblemEmbeddingResponse:
    results = create_problem_embeddings(problem_id, request.images, storage)
    return ProblemEmbeddingResponse(
        data=ProblemEmbeddingData(problemId=problem_id, embeddings=results)
    )
