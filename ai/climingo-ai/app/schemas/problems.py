from pydantic import BaseModel, ConfigDict, Field

from app.schemas.common import OkResponse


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
                            "problemTopEmbeddingId": 201,
                            "objectKey": "images/problems/1/201/front-uuid.png",
                        },
                        {
                            "problemTopEmbeddingId": 202,
                            "objectKey": "images/problems/1/202/left-uuid.png",
                        },
                    ]
                }
            ]
        }
    )

    problemTopImages: list[ProblemTopImageInput] = Field(..., min_length=1)


class ProblemEmbeddingResponse(OkResponse):
    pass
