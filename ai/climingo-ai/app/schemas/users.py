from pydantic import BaseModel, ConfigDict, Field

from app.schemas.common import OkResponse


class BodyEmbeddingRequest(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "userId": 1,
                    "height": 170,
                    "reach": 170,
                    "weight": 70,
                    "objectKey": "images/body/1/27c3f87e-294d-4f00-b6b1-c4442b532295.png",
                }
            ]
        }
    )

    userId: int = Field(..., ge=1)
    height: int = Field(..., ge=50, le=250)
    reach: int = Field(..., ge=50, le=300)
    weight: int = Field(..., ge=20, le=250)
    objectKey: str = Field(..., min_length=1)


class BodyEmbeddingResponse(OkResponse):
    body_embedding: str = Field(
        ...,
        description="Debug pgvector-style body embedding. Persistence is handled by the AI pipeline adapter.",
    )
