from pydantic import BaseModel, Field


class ProblemImageInput(BaseModel):
    s3Key: str
    topLocation: list[float] = Field(..., min_length=2, max_length=2)
    isPrimary: bool


class ProblemEmbeddingRequest(BaseModel):
    images: list[ProblemImageInput] = Field(..., min_length=1)


class ProblemEmbeddingItem(BaseModel):
    problemEmbeddingId: int
    s3Key: str
    isPrimary: bool


class ProblemEmbeddingResponse(BaseModel):
    problemId: int
    embeddings: list[ProblemEmbeddingItem]
