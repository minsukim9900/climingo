from datetime import datetime
from zoneinfo import ZoneInfo

from fastapi import APIRouter, BackgroundTasks, Depends, Path

from app.schemas.common import ErrorResponse
from app.schemas.user_problems import (
    ClassificationAck,
    ClassificationStatus,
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
    "/{user_problem_id}/classify",
    response_model=VideoClassificationResponse,
    responses=error_responses,
    status_code=200,
    summary="Classify an uploaded user problem video (async)",
)
def classify_user_problem(
    request: VideoClassificationRequest,
    background_tasks: BackgroundTasks,
    user_problem_id: int = Path(..., ge=1),
    storage: StorageService = Depends(get_storage_service),
) -> VideoClassificationResponse:
    """영상 자동 분류 비동기 트리거.

    즉시 200 OK + ack envelope 반환, background 에서 영상 분석 후
    user_problem 레코드 직접 UPDATE.
    """
    # 동기 검증: storage 에서 head_object 만 — 키 없으면 404 MEDIA_OBJECT_NOT_FOUND.
    # ffprobe duration 검증은 영상 다운로드 비용 큼 → background 로 위임.
    storage.load_object(request.videoS3Key)

    background_tasks.add_task(
        classify_user_problem_video, user_problem_id, request.videoS3Key
    )

    return VideoClassificationResponse(
        data=ClassificationAck(
            userProblemId=user_problem_id,
            status=ClassificationStatus.IN_PROGRESS,
            acceptedAt=datetime.now(ZoneInfo("Asia/Seoul")),
        )
    )
