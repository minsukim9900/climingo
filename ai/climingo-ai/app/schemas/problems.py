from pydantic import BaseModel, ConfigDict, Field


class ProblemTopImageInput(BaseModel):
    problemTopEmbeddingId: int = Field(..., ge=1)
    objectKey: str = Field(..., min_length=1)


class ProblemEmbeddingRequest(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "problemTopImages": [
                        {
                            "problemTopEmbeddingId": 1,
                            "objectKey": "images/board/1/uuid.png",
                        },
                        {
                            "problemTopEmbeddingId": 2,
                            "objectKey": "images/board/1/uuid2.png",
                        },
                    ]
                }
            ]
        }
    )

    problemTopImages: list[ProblemTopImageInput] = Field(..., min_length=1)
