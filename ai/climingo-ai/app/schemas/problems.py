from pydantic import BaseModel, ConfigDict, Field

from app.schemas.common import OkResponse


class ProblemTopImageInput(BaseModel):
    objectKey: str = Field(..., min_length=1)
    imageUrl: str = Field(..., min_length=1, max_length=500)


class ProblemEmbeddingRequest(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "images": [
                        {
                            "objectKey": "images/problems/11/front-uuid.jpg",
                            "imageUrl": "https://cdn.example.com/problems/11/front-uuid.jpg",
                        },
                        {
                            "objectKey": "images/problems/11/left-uuid.jpg",
                            "imageUrl": "https://cdn.example.com/problems/11/left-uuid.jpg",
                        },
                    ]
                }
            ]
        }
    )

    images: list[ProblemTopImageInput] = Field(..., min_length=1)


class ProblemTopEmbeddingResult(BaseModel):
    problemTopEmbeddingId: int
    objectKey: str


class ProblemEmbeddingData(BaseModel):
    problemId: int
    embeddings: list[ProblemTopEmbeddingResult]


class ProblemEmbeddingResponse(OkResponse):
    data: ProblemEmbeddingData
