from fastapi import UploadFile

from app.schemas.users import BodyEmbeddingExtracted, BodyEmbeddingResponse


async def extract_body_embedding(user_id: int, image: UploadFile) -> BodyEmbeddingResponse:
    # TODO: Read multipart image, run body feature extraction, and persist/update embedding.
    await image.read()
    return BodyEmbeddingResponse(
        user_id=user_id,
        embedding_dim=10,
        extracted=BodyEmbeddingExtracted(
            estimated_height_cm=173,
            arm_span_ratio=1.02,
        ),
    )
