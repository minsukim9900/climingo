"""Storage service responsible for presigned S3 upload URL generation."""

from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path
from re import sub
from typing import Any
from uuid import uuid4

from botocore.exceptions import ClientError
from fastapi import UploadFile

from app.schemas.storage import DirectUploadResponse, PresignedUploadResponse


class StorageServiceError(Exception):
    """Raised when S3 presigned URL generation fails."""


class StorageService:
    def __init__(
        self,
        *,
        s3_client: Any,
        bucket: str,
        presigned_url_ttl_seconds: int = 900,
    ) -> None:
        self._s3_client = s3_client
        self._bucket = bucket
        self._presigned_url_ttl_seconds = presigned_url_ttl_seconds

    @staticmethod
    def _sanitize_user_id(user_id: str) -> str:
        safe_user_id = sub(r"[^A-Za-z0-9._-]", "-", user_id).strip("-._")
        return safe_user_id or "user"

    @staticmethod
    def _build_object_key(user_id: str, filename: str) -> str:
        extension = Path(filename).suffix.lower().lstrip(".") or "bin"
        safe_user_id = StorageService._sanitize_user_id(user_id)
        object_date = datetime.now(timezone.utc).strftime("%Y/%m/%d")
        return f"videos/{safe_user_id}/{object_date}/{uuid4().hex}.{extension}"

    def create_presigned_upload_url(
        self,
        user_id: str,
        filename: str,
        content_type: str,
    ) -> PresignedUploadResponse:
        if not user_id:
            raise ValueError("user_id is required.")
        if not filename:
            raise ValueError("filename is required.")
        if not content_type:
            raise ValueError("content_type is required.")

        object_key = self._build_object_key(user_id, filename)

        try:
            upload_url = self._s3_client.generate_presigned_url(
                ClientMethod="put_object",
                Params={
                    "Bucket": self._bucket,
                    "Key": object_key,
                    "ContentType": content_type,
                },
                ExpiresIn=self._presigned_url_ttl_seconds,
                HttpMethod="PUT",
            )
        except ClientError as exc:
            raise StorageServiceError(
                f"Failed to generate presigned URL: {exc.response.get('Error', {}).get('Message', str(exc))}"
            ) from exc

        return PresignedUploadResponse(
            object_key=object_key,
            upload_url=upload_url,
            expires_in_seconds=self._presigned_url_ttl_seconds,
        )

    async def upload_file(
        self,
        user_id: str,
        file: UploadFile,
    ) -> DirectUploadResponse:
        if not user_id:
            raise ValueError("user_id is required.")
        if not file.filename:
            raise ValueError("filename is required.")

        object_key = self._build_object_key(user_id, file.filename)

        try:
            self._s3_client.upload_fileobj(
                Fileobj=file.file,
                Bucket=self._bucket,
                Key=object_key,
                ExtraArgs={"ContentType": file.content_type or "application/octet-stream"},
            )
        except ClientError as exc:
            raise StorageServiceError(
                f"Failed to upload file: {exc.response.get('Error', {}).get('Message', str(exc))}"
            ) from exc
        finally:
            await file.close()

        return DirectUploadResponse(
            object_key=object_key,
            bucket=self._bucket,
        )
