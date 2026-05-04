from datetime import datetime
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
                {"videoS3Key": "videos/23/2026/04/22/a-uuid.mp4"}
            ]
        }
    )

    videoS3Key: str = Field(..., min_length=1)


class ClassificationAck(BaseModel):
    userProblemId: int
    status: ClassificationStatus = ClassificationStatus.IN_PROGRESS
    acceptedAt: datetime


class VideoClassificationResponse(OkResponse):
    data: ClassificationAck
