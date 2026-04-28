from enum import StrEnum

from pydantic import BaseModel


class ClassificationStatus(StrEnum):
    SUCCESS = "SUCCESS"
    FAIL = "FAIL"


class VideoClassificationRequest(BaseModel):
    videoS3Key: str


class VideoClassificationResult(BaseModel):
    wallId: int
    problemId: int
    status: ClassificationStatus
    matchFrameIndex: int | None
    matchTimestampSec: float | None


class VideoClassificationResponse(BaseModel):
    userProblemId: int
    result: VideoClassificationResult
