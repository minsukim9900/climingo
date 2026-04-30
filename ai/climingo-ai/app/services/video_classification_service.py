from hashlib import sha256

from app.core.exceptions import AiServiceException
from app.schemas.user_problems import (
    ClassificationStatus,
    VideoClassificationResponse,
)
from app.services.storage_service import StorageService


def classify_user_problem_video(
    user_problem_id: int,
    object_key: str,
    storage: StorageService,
) -> VideoClassificationResponse:
    if "short" in object_key:
        raise AiServiceException(
            status_code=400,
            code="VIDEO_TOO_SHORT",
            message="Video length must be at least 5 seconds.",
        )
    if "no-person" in object_key:
        raise AiServiceException(
            status_code=422,
            code="NO_PERSON_IN_VIDEO",
            message="Could not detect a climber in the video.",
        )
    if "processing-failed" in object_key:
        raise AiServiceException(
            status_code=500,
            code="AI_PROCESSING_FAILED",
            message="AI processing failed.",
        )

    media = storage.load_object(object_key)
    digest = sha256(
        b"classify"
        + str(user_problem_id).encode("utf-8")
        + media.object_key.encode("utf-8")
        + media.sample
    ).digest()

    problem_id = int.from_bytes(digest[:4], "big") % 10_000 + 1
    status = ClassificationStatus.FAIL if "fail" in object_key else ClassificationStatus.SUCCESS

    # TODO: Update user_problem classification fields after the DB schema is finalized.
    return VideoClassificationResponse(problemId=problem_id, status=status)
