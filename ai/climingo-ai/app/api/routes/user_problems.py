from fastapi import APIRouter

from app.schemas.common import ErrorResponse
from app.schemas.user_problems import (
    VideoClassificationRequest,
    VideoClassificationResponse,
)
from app.services.video_classification_service import classify_user_problem_video

router = APIRouter(prefix="/ai/user-problems", tags=["User Problems"])

error_responses = {
    400: {"model": ErrorResponse},
    404: {"model": ErrorResponse},
    422: {"model": ErrorResponse},
    500: {"model": ErrorResponse},
}


@router.post(
    "/{userProblemId}/classify",
    response_model=VideoClassificationResponse,
    responses=error_responses,
)
async def classify_user_problem(
    userProblemId: int, request: VideoClassificationRequest
) -> VideoClassificationResponse:
    result = classify_user_problem_video(userProblemId, request.videoS3Key)
    return VideoClassificationResponse(userProblemId=userProblemId, result=result)
