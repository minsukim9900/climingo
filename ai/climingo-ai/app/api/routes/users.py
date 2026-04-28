from fastapi import APIRouter, File, UploadFile

from app.schemas.users import BodyEmbeddingResponse
from app.services.body_embedding_service import extract_body_embedding

router = APIRouter(prefix="/ai", tags=["Users"])


@router.post("/{userId}/body-embedding", response_model=BodyEmbeddingResponse)
async def create_body_embedding(
    userId: int, image: UploadFile = File(...)
) -> BodyEmbeddingResponse:
    return await extract_body_embedding(userId, image)
