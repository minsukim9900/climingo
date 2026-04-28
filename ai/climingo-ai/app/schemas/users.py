from pydantic import BaseModel


class BodyEmbeddingExtracted(BaseModel):
    estimated_height_cm: int
    arm_span_ratio: float


class BodyEmbeddingResponse(BaseModel):
    user_id: int
    embedding_dim: int
    extracted: BodyEmbeddingExtracted
