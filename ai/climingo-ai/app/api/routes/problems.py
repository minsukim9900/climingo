from fastapi import APIRouter

from app.schemas.problems import ProblemEmbeddingRequest, ProblemEmbeddingResponse
from app.services.problem_embedding_service import create_problem_embeddings

router = APIRouter(prefix="/ai/problems", tags=["Problems"])


@router.post("/{problemId}/embeddings", response_model=ProblemEmbeddingResponse)
async def create_embeddings(
    problemId: int, request: ProblemEmbeddingRequest
) -> ProblemEmbeddingResponse:
    embeddings = create_problem_embeddings(problemId, request.images)
    return ProblemEmbeddingResponse(problemId=problemId, embeddings=embeddings)
