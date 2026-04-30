from enum import StrEnum

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.common import OkResponse


class ClassificationStatus(StrEnum):
    SUCCESS = "SUCCESS"
    FAIL = "FAIL"
    IN_PROGRESS = "IN_PROGRESS"


class VideoClassificationRequest(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "userProblemId": 1,
                    "objectKey": "videos/23/2026/04/22/a-uuid.mp4",
                }
            ]
        }
    )

    userProblemId: int = Field(..., ge=1)
    objectKey: str = Field(..., min_length=1)


class VideoClassificationResponse(OkResponse):
    problemId: int | None = None
    status: ClassificationStatus
