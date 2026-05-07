"""Body embedding extraction.

The stored vector must describe body proportions, not the pose in the source
photo. NLF estimates 3D joints; `nlf_inference.rigid_proportions()` converts
those joints into 7 anthropometric segment-length ratios.
"""

from __future__ import annotations

import math
from typing import List, Sequence

from app.core.config import get_settings
from app.core.exceptions import NlfErrorCode, nlf_error
from app.schemas.users import BodyEmbeddingRequest, BodyEmbeddingResponse
from app.services import db_service, nlf_inference, nlf_remote_client
from app.services.storage_service import StorageService


def _assert_vector(vec: Sequence[float]) -> None:
    if len(vec) != 7 or not all(math.isfinite(v) for v in vec):
        raise nlf_error(
            NlfErrorCode.INFERENCE_BAD_RESPONSE,
            f"NLF vector must be 7 finite floats, got: {list(vec)!r}",
        )


async def _extract_remote(
    object_key: str,
    storage: StorageService,
) -> List[float]:
    settings = get_settings()

    if settings.nlf_remote_input == "bytes":
        _, image_bytes = storage.load_object_bytes(object_key)
        return await nlf_remote_client.call_remote_bytes(image_bytes)

    presigned_url = storage.generate_presigned_get_url(
        object_key,
        expires_seconds=settings.presigned_url_expire_seconds,
    )
    return await nlf_remote_client.call_remote_url(presigned_url)


async def extract_body_embedding(
    request: BodyEmbeddingRequest,
    storage: StorageService,
) -> BodyEmbeddingResponse:
    settings = get_settings()

    if settings.nlf_backend == "remote":
        # URL mode keeps image bytes inside S3/Colab. FastAPI only verifies the
        # key exists, then sends a short-lived presigned GET URL to NLF.
        storage.ensure_object_exists(request.objectKey)
        vector = await _extract_remote(request.objectKey, storage)
    else:
        tempfile_path = storage.download_to_tempfile(request.objectKey)
        try:
            vector = nlf_inference.run_local(tempfile_path)
        finally:
            tempfile_path.unlink(missing_ok=True)

    _assert_vector(vector)

    db_service.update_user_body_embedding(
        user_id=request.userId,
        vector=vector,
        object_key=request.objectKey,
    )

    return BodyEmbeddingResponse()
