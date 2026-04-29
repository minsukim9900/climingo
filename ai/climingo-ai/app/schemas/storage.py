from __future__ import annotations

from pydantic import BaseModel, Field


class PresignedUploadRequest(BaseModel):
    user_id: str = Field(..., min_length=1, max_length=128)
    filename: str = Field(..., min_length=1, max_length=255)
    content_type: str = Field(..., min_length=1, max_length=128)


class PresignedUploadResponse(BaseModel):
    object_key: str
    upload_url: str
    expires_in_seconds: int


class DirectUploadResponse(BaseModel):
    object_key: str
    bucket: str
    etag: str | None = None
