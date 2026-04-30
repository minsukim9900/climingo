from fastapi import APIRouter, Depends

from app.schemas.common import ErrorResponse
from app.schemas.user_problems import (
    VideoClassificationRequest,
    VideoClassificationResponse,
)
from app.services.storage_service import StorageService, get_storage_service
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
    response_model=VideoClassificationResponse,
    responses=error_responses,
    summary="Classify an uploaded user problem video",
)
def classify_user_problem(
    request: VideoClassificationRequest,
    storage: StorageService = Depends(get_storage_service),
) -> VideoClassificationResponse:
    return classify_user_problem_video(
        request.userProblemId,
        request.objectKey,
        storage,
    )
