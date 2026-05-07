from fastapi import APIRouter, BackgroundTasks

from app.schemas.common import ErrorResponse, OkResponse
from app.schemas.user_problems import VideoClassificationRequest
from app.services.video_classification_service import classify_user_problem_video

router = APIRouter(prefix="/ai/user-problems", tags=["AI - User Problems"])

error_responses = {
    400: {"model": ErrorResponse},
    404: {"model": ErrorResponse},
    422: {"model": ErrorResponse},
    500: {"model": ErrorResponse},
}


@router.post(
    "/classify",
    response_model=OkResponse,
    responses=error_responses,
    status_code=200,
    summary="Classify an uploaded user problem video (async)",
)
def classify_user_problem(
    request: VideoClassificationRequest,
    background_tasks: BackgroundTasks,
) -> OkResponse:
    """영상 자동 분류 비동기 트리거. 즉시 200 OK 반환, background 처리."""
    background_tasks.add_task(
        classify_user_problem_video, request.userProblemId, request.objectKey
    )
    return OkResponse()
