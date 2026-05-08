"""Media object loading for AI jobs.

Spring owns presigned URL generation and upload completion. The AI service only
receives object keys from Spring, then reads the already-uploaded media.
"""

from __future__ import annotations

import os
import shutil
import tempfile
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from botocore.exceptions import (
    BotoCoreError,
    ClientError,
    NoCredentialsError,
    PartialCredentialsError,
)

from app.core.config import Settings, get_settings
from app.core.exceptions import AiServiceException
from app.infrastructure.s3_client import get_s3_client


@dataclass(frozen=True)
class MediaObject:
    object_key: str
    source: str
    size_bytes: int
    content_type: str | None
    sample: bytes


class StorageService:
    def __init__(self, *, settings: Settings, s3_client: Any | None = None) -> None:
        self._settings = settings
        self._s3_client = s3_client
        self._local_root = Path(settings.media_local_root).resolve()

    def load_object(self, object_key: str) -> MediaObject:
        normalized_key = self._normalize_object_key(object_key)

        if self._settings.storage_backend == "local":
            return self._load_local_object(normalized_key)

        return self._load_s3_object(normalized_key)

    def download_to_path(self, object_key: str, dest_path: Path) -> None:
        """전체 객체를 dest_path 로 다운로드. 영상 / 큰 사진 처리."""
        normalized_key = self._normalize_object_key(object_key)
        dest_path = Path(dest_path)
        dest_path.parent.mkdir(parents=True, exist_ok=True)

        if self._settings.storage_backend == "local":
            src = (self._local_root / normalized_key).resolve()
            try:
                src.relative_to(self._local_root)
            except ValueError as exc:
                raise AiServiceException(
                    status_code=400,
                    code="OBJECT_KEY_INVALID",
                    message="objectKey points outside MEDIA_LOCAL_ROOT.",
                ) from exc
            if not src.exists():
                raise AiServiceException(
                    status_code=404,
                    code="MEDIA_OBJECT_NOT_FOUND",
                    message="Media object was not found for the given objectKey.",
                )
            shutil.copyfile(src, dest_path)
            return

        if not self._settings.s3_bucket:
            raise AiServiceException(
                status_code=500,
                code="STORAGE_NOT_CONFIGURED",
                message="S3_BUCKET must be set when STORAGE_BACKEND=s3.",
            )
        if self._s3_client is None:
            raise AiServiceException(
                status_code=500,
                code="STORAGE_NOT_CONFIGURED",
                message="S3 client is not configured.",
            )
        try:
            self._s3_client.download_file(
                self._settings.s3_bucket, normalized_key, str(dest_path)
            )
        except ClientError as exc:
            if self._is_not_found(exc):
                raise AiServiceException(
                    status_code=404,
                    code="MEDIA_OBJECT_NOT_FOUND",
                    message="Media object was not found for the given objectKey.",
                ) from exc
            raise AiServiceException(
                status_code=500,
                code="STORAGE_READ_FAILED",
                message=f"Failed to download media object: {self._client_error_message(exc)}",
            ) from exc

    def load_object_bytes(self, object_key: str) -> tuple[MediaObject, bytes]:
        normalized_key = self._normalize_object_key(object_key)

        if self._settings.storage_backend == "local":
            return self._load_local_object_bytes(normalized_key)

        return self._load_s3_object_bytes(normalized_key)

    def ensure_object_exists(self, object_key: str) -> MediaObject:
        normalized_key = self._normalize_object_key(object_key)

        if self._settings.storage_backend == "local":
            return self._load_local_object(normalized_key)

        return self._head_s3_object(normalized_key)

    def _normalize_object_key(self, object_key: str) -> str:
        normalized_key = object_key.replace("\\", "/").strip()

        if not normalized_key:
            raise AiServiceException(
                status_code=400,
                code="OBJECT_KEY_EMPTY",
                message="objectKey must not be empty.",
            )
        if (
            normalized_key.startswith("/")
            or "://" in normalized_key
            or ":" in normalized_key
            or "\x00" in normalized_key
        ):
            raise AiServiceException(
                status_code=400,
                code="OBJECT_KEY_INVALID",
                message="objectKey must be a storage key, not a URL or absolute path.",
            )

        parts = normalized_key.split("/")
        if any(part in {"", ".", ".."} for part in parts):
            raise AiServiceException(
                status_code=400,
                code="OBJECT_KEY_INVALID",
                message="objectKey contains an unsafe path segment.",
            )

        return normalized_key

    def _load_local_object(self, object_key: str) -> MediaObject:
        object_path = (self._local_root / object_key).resolve()
        try:
            object_path.relative_to(self._local_root)
        except ValueError as exc:
            raise AiServiceException(
                status_code=400,
                code="OBJECT_KEY_INVALID",
                message="objectKey points outside MEDIA_LOCAL_ROOT.",
            ) from exc

        if not object_path.exists():
            return self._missing_or_synthetic_object(object_key, source="local")
        if not object_path.is_file():
            raise AiServiceException(
                status_code=400,
                code="MEDIA_OBJECT_NOT_FILE",
                message="objectKey points to a directory, not a media file.",
            )

        size_bytes = object_path.stat().st_size
        sample_size = max(self._settings.media_sample_bytes, 0)
        with object_path.open("rb") as object_file:
            sample = object_file.read(sample_size)

        return MediaObject(
            object_key=object_key,
            source="local",
            size_bytes=size_bytes,
            content_type=None,
            sample=sample,
        )

    def _load_local_object_bytes(self, object_key: str) -> tuple[MediaObject, bytes]:
        object_path = (self._local_root / object_key).resolve()
        try:
            object_path.relative_to(self._local_root)
        except ValueError as exc:
            raise AiServiceException(
                status_code=400,
                code="OBJECT_KEY_INVALID",
                message="objectKey points outside MEDIA_LOCAL_ROOT.",
            ) from exc

        if not object_path.exists():
            media = self._missing_or_synthetic_object(object_key, source="local")
            return media, media.sample
        if not object_path.is_file():
            raise AiServiceException(
                status_code=400,
                code="MEDIA_OBJECT_NOT_FILE",
                message="objectKey points to a directory, not a media file.",
            )

        size_bytes = object_path.stat().st_size
        if size_bytes > self._settings.image_embedding_max_bytes:
            raise AiServiceException(
                status_code=413,
                code="MEDIA_OBJECT_TOO_LARGE",
                message="Media object is too large to embed.",
            )

        content = object_path.read_bytes()
        sample = content[: max(self._settings.media_sample_bytes, 0)]

        return (
            MediaObject(
                object_key=object_key,
                source="local",
                size_bytes=size_bytes,
                content_type=None,
                sample=sample,
            ),
            content,
        )

    def _load_s3_object(self, object_key: str) -> MediaObject:
        self._require_s3()

        try:
            head = self._s3_client.head_object(
                Bucket=self._settings.s3_bucket,
                Key=object_key,
            )
            size_bytes = int(head.get("ContentLength", 0))
            sample = b""
            sample_size = max(self._settings.media_sample_bytes, 0)

            if size_bytes > 0 and sample_size > 0:
                end_byte = min(size_bytes, sample_size) - 1
                response = self._s3_client.get_object(
                    Bucket=self._settings.s3_bucket,
                    Key=object_key,
                    Range=f"bytes=0-{end_byte}",
                )
                body = response["Body"]
                try:
                    sample = body.read()
                finally:
                    body.close()

            return MediaObject(
                object_key=object_key,
                source="s3",
                size_bytes=size_bytes,
                content_type=head.get("ContentType"),
                sample=sample,
            )
        except ClientError as exc:
            if self._is_not_found(exc):
                return self._missing_or_synthetic_object(object_key, source="s3")
            raise AiServiceException(
                status_code=500,
                code="STORAGE_READ_FAILED",
                message=f"Failed to read media object: {self._client_error_message(exc)}",
            ) from exc
        except BotoCoreError as exc:
            raise self._boto_error("Failed to read media object", exc) from exc

    def _head_s3_object(self, object_key: str) -> MediaObject:
        self._require_s3()

        try:
            head = self._s3_client.head_object(
                Bucket=self._settings.s3_bucket,
                Key=object_key,
            )
            return MediaObject(
                object_key=object_key,
                source="s3",
                size_bytes=int(head.get("ContentLength", 0)),
                content_type=head.get("ContentType"),
                sample=b"",
            )
        except ClientError as exc:
            if self._is_not_found(exc):
                return self._missing_or_synthetic_object(object_key, source="s3")
            raise AiServiceException(
                status_code=500,
                code="STORAGE_READ_FAILED",
                message=f"Failed to read media object: {self._client_error_message(exc)}",
            ) from exc
        except BotoCoreError as exc:
            raise self._boto_error("Failed to read media object", exc) from exc

    def _load_s3_object_bytes(self, object_key: str) -> tuple[MediaObject, bytes]:
        self._require_s3()

        try:
            head = self._s3_client.head_object(
                Bucket=self._settings.s3_bucket,
                Key=object_key,
            )
            size_bytes = int(head.get("ContentLength", 0))
            if size_bytes > self._settings.image_embedding_max_bytes:
                raise AiServiceException(
                    status_code=413,
                    code="MEDIA_OBJECT_TOO_LARGE",
                    message="Media object is too large to embed.",
                )

            response = self._s3_client.get_object(
                Bucket=self._settings.s3_bucket,
                Key=object_key,
            )
            body = response["Body"]
            try:
                content = body.read()
            finally:
                body.close()

            sample = content[: max(self._settings.media_sample_bytes, 0)]
            return (
                MediaObject(
                    object_key=object_key,
                    source="s3",
                    size_bytes=size_bytes,
                    content_type=head.get("ContentType"),
                    sample=sample,
                ),
                content,
            )
        except ClientError as exc:
            if self._is_not_found(exc):
                media = self._missing_or_synthetic_object(object_key, source="s3")
                return media, media.sample
            raise AiServiceException(
                status_code=500,
                code="STORAGE_READ_FAILED",
                message=f"Failed to read media object: {self._client_error_message(exc)}",
            ) from exc
        except BotoCoreError as exc:
            raise self._boto_error("Failed to read media object", exc) from exc

    def _missing_or_synthetic_object(self, object_key: str, *, source: str) -> MediaObject:
        if self._settings.media_allow_missing_objects:
            sample = f"missing:{source}:{object_key}".encode("utf-8")
            return MediaObject(
                object_key=object_key,
                source=f"{source}:synthetic",
                size_bytes=len(sample),
                content_type=None,
                sample=sample,
            )

        raise AiServiceException(
            status_code=404,
            code="MEDIA_OBJECT_NOT_FOUND",
            message="Media object was not found for the given objectKey.",
        )

    @staticmethod
    def _is_not_found(exc: ClientError) -> bool:
        error_code = str(exc.response.get("Error", {}).get("Code", ""))
        status_code = exc.response.get("ResponseMetadata", {}).get("HTTPStatusCode")
        return status_code == 404 or error_code in {"404", "NoSuchKey", "NotFound"}

    @staticmethod
    def _client_error_message(exc: ClientError) -> str:
        return str(exc.response.get("Error", {}).get("Message", exc))

    def download_to_tempfile(self, object_key: str) -> Path:
        """Full media bytes 를 임시 파일로 다운로드 (local NLF inference 용).

        호출자는 처리 후 path.unlink(missing_ok=True) 로 즉시 폐기 책임.
        명세 ai body-embedding 'line 8' — 사진은 처리 후 즉시 폐기.
        """
        normalized_key = self._normalize_object_key(object_key)

        Path(self._settings.media_temp_dir).mkdir(parents=True, exist_ok=True)
        fd, tmp_path_str = tempfile.mkstemp(
            prefix="nlf_body_", dir=self._settings.media_temp_dir
        )
        os.close(fd)
        tmp_path = Path(tmp_path_str)

        try:
            if self._settings.storage_backend == "local":
                self._download_local_to_path(normalized_key, tmp_path)
            else:
                self._download_s3_to_path(normalized_key, tmp_path)
        except Exception:
            tmp_path.unlink(missing_ok=True)
            raise

        return tmp_path

    def _download_local_to_path(self, object_key: str, dest: Path) -> None:
        object_path = (self._local_root / object_key).resolve()
        try:
            object_path.relative_to(self._local_root)
        except ValueError as exc:
            raise AiServiceException(
                status_code=400,
                code="OBJECT_KEY_INVALID",
                message="objectKey points outside MEDIA_LOCAL_ROOT.",
            ) from exc
        if not object_path.exists() or not object_path.is_file():
            raise AiServiceException(
                status_code=404,
                code="MEDIA_OBJECT_NOT_FOUND",
                message="Media object was not found for the given objectKey.",
            )
        shutil.copyfile(object_path, dest)

    def _download_s3_to_path(self, object_key: str, dest: Path) -> None:
        self._require_s3()
        try:
            self._s3_client.download_file(
                Bucket=self._settings.s3_bucket,
                Key=object_key,
                Filename=str(dest),
            )
        except ClientError as exc:
            if self._is_not_found(exc):
                raise AiServiceException(
                    status_code=404,
                    code="MEDIA_OBJECT_NOT_FOUND",
                    message="Media object was not found for the given objectKey.",
                ) from exc
            raise AiServiceException(
                status_code=500,
                code="STORAGE_READ_FAILED",
                message=f"Failed to download media object: {self._client_error_message(exc)}",
            ) from exc
        except BotoCoreError as exc:
            raise self._boto_error("Failed to download media object", exc) from exc

    def generate_presigned_get_url(
        self,
        object_key: str,
        expires_seconds: int | None = None,
    ) -> str:
        """Outbound NLF inference 위임용 GET presigned URL 발급.

        Spring 이 client 업로드용 PUT presigned URL 을 소유하고, FastAPI 는
        외부 GPU (Colab cloudflared tunnel) 로 inference 위임 시 별도의
        GET presigned URL 을 발급해 (S3 cred 노출 X) outbound 호출에 사용함.
        """
        if self._settings.storage_backend == "local":
            raise AiServiceException(
                status_code=500,
                code="STORAGE_NOT_CONFIGURED",
                message="generate_presigned_get_url requires STORAGE_BACKEND=s3.",
            )
        self._require_s3()

        normalized_key = self._normalize_object_key(object_key)
        expires = expires_seconds or self._settings.presigned_url_expire_seconds

        try:
            return self._s3_client.generate_presigned_url(
                ClientMethod="get_object",
                Params={"Bucket": self._settings.s3_bucket, "Key": normalized_key},
                ExpiresIn=expires,
            )
        except ClientError as exc:
            raise AiServiceException(
                status_code=500,
                code="STORAGE_READ_FAILED",
                message=f"Failed to generate presigned URL: {self._client_error_message(exc)}",
            ) from exc
        except BotoCoreError as exc:
            raise self._boto_error("Failed to generate presigned URL", exc) from exc

    def _require_s3(self) -> None:
        if not self._settings.s3_bucket:
            raise AiServiceException(
                status_code=500,
                code="STORAGE_NOT_CONFIGURED",
                message="S3_BUCKET must be set when STORAGE_BACKEND=s3.",
            )
        if self._s3_client is None:
            raise AiServiceException(
                status_code=500,
                code="STORAGE_NOT_CONFIGURED",
                message="S3 client is not configured.",
            )

    @staticmethod
    def _boto_error(action: str, exc: BotoCoreError) -> AiServiceException:
        code = "STORAGE_READ_FAILED"
        if isinstance(exc, (NoCredentialsError, PartialCredentialsError)):
            code = "STORAGE_NOT_CONFIGURED"

        return AiServiceException(
            status_code=500,
            code=code,
            message=f"{action}: {exc}",
        )


def get_storage_service() -> StorageService:
    settings = get_settings()

    if settings.storage_backend == "local":
        return StorageService(settings=settings)

    try:
        s3_client = get_s3_client()
    except Exception as exc:
        raise AiServiceException(
            status_code=500,
            code="STORAGE_NOT_CONFIGURED",
            message=f"Failed to configure S3 client: {exc}",
        ) from exc

    return StorageService(settings=settings, s3_client=s3_client)
