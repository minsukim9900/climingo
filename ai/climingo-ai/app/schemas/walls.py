from pydantic import BaseModel, Field


class WallEmbeddingRequest(BaseModel):
    s3Keys: list[str] = Field(..., min_length=1)


class WallEmbeddingItem(BaseModel):
    wallEmbeddingId: int
    s3Key: str


class WallEmbeddingResponse(BaseModel):
    wallId: int
    embeddings: list[WallEmbeddingItem]


class WallSearchMatch(BaseModel):
    wallId: int
    wallEmbeddingId: int
    score: float


class WallSearchResponse(BaseModel):
    matches: list[WallSearchMatch]
