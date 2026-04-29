from __future__ import annotations

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status

from app.core.config import get_settings
from app.infrastructure.s3_client import get_s3_client
from app.schemas.storage import DirectUploadResponse, PresignedUploadResponse
from app.services.storage_service import StorageService, StorageServiceError

router = APIRouter(tags=["Upload"])


def get_storage_service() -> StorageService:
    settings = get_settings()
    s3_client = get_s3_client()
    return StorageService(
        s3_client=s3_client,
        bucket=settings.s3_bucket,
        presigned_url_ttl_seconds=settings.s3_presigned_url_ttl_seconds,
    )


@router.get("/upload-url", response_model=PresignedUploadResponse)
def create_upload_url(
    user_id: str = Query(..., min_length=1, max_length=128, alias="user_id"),
    filename: str = Query(..., min_length=1, max_length=255),
    content_type: str = Query(..., min_length=1, max_length=128),
    service: StorageService = Depends(get_storage_service),
) -> PresignedUploadResponse:
    """
    Return a short-lived PUT presigned URL for directly uploading to S3-compatible storage.
    """
    try:
        return service.create_presigned_upload_url(
            user_id=user_id,
            filename=filename,
            content_type=content_type,
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))
    except StorageServiceError as exc:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc))


@router.post("/upload", response_model=DirectUploadResponse)
async def upload_file(
    user_id: str = Query(..., min_length=1, max_length=128),
    file: UploadFile = File(...),
    service: StorageService = Depends(get_storage_service),
) -> DirectUploadResponse:
    """
    Receive a file here and upload it to S3 from the backend.
    """
    try:
        return await service.upload_file(user_id=user_id, file=file)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))
    except StorageServiceError as exc:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc))
