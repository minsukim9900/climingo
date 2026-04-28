from app.core.exceptions import AiServiceException
from app.schemas.user_problems import ClassificationStatus, VideoClassificationResult


def classify_user_problem_video(
    user_problem_id: int, video_s3_key: str
) -> VideoClassificationResult:
    # TODO: Download video from S3, extract frames, run wall/problem matching AI pipeline.
    if not video_s3_key.strip():
        raise AiServiceException(
            status_code=400,
            code="VIDEO_S3_KEY_EMPTY",
            message="videoS3Key는 비어 있을 수 없습니다.",
        )
    if "not-found" in video_s3_key:
        raise AiServiceException(
            status_code=404,
            code="S3_KEY_NOT_FOUND",
            message="S3 키를 찾을 수 없습니다.",
        )
    if "short" in video_s3_key:
        raise AiServiceException(
            status_code=400,
            code="VIDEO_TOO_SHORT",
            message="영상 길이가 5초 미만입니다.",
        )
    if "no-person" in video_s3_key:
        raise AiServiceException(
            status_code=422,
            code="NO_PERSON_IN_VIDEO",
            message="영상에서 사람을 찾을 수 없습니다.",
        )
    if "processing-failed" in video_s3_key:
        raise AiServiceException(
            status_code=500,
            code="AI_PROCESSING_FAILED",
            message="AI 처리 중 오류가 발생했습니다.",
        )

    return VideoClassificationResult(
        wallId=1,
        problemId=11,
        status=ClassificationStatus.SUCCESS,
        matchFrameIndex=432,
        matchTimestampSec=14.4,
    )
