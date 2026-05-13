from __future__ import annotations

from hashlib import sha256
from io import BytesIO
from math import sqrt
from typing import Protocol

from PIL import Image, ImageOps, UnidentifiedImageError

from app.core.config import get_settings
from app.core.exceptions import AiServiceException
from app.services.storage_service import MediaObject


class ImageEmbeddingProvider(Protocol):
    dimensions: int

    def embed(self, media: MediaObject, content: bytes) -> list[float]:
        pass


class GridImageEmbeddingProvider:
    """Small local image embedding provider with a stable 768-dim output.

    It is intentionally dependency-light for the first wall-search milestone:
    resize image to 16x16 RGB, flatten the 256 pixels into 768 channels, then
    L2-normalize. A CLIP/remote provider can later implement the same protocol.
    """

    dimensions = 768

    def __init__(self, *, expected_dimensions: int) -> None:
        if expected_dimensions != self.dimensions:
            raise AiServiceException(
                status_code=500,
                code="EMBEDDING_DIMENSION_MISMATCH",
                message="Grid image embedding provider requires EMBEDDING_DIMENSIONS=768.",
            )

    def embed(self, media: MediaObject, content: bytes) -> list[float]:
        try:
            image = Image.open(BytesIO(content))
            image = ImageOps.exif_transpose(image).convert("RGB")
        except UnidentifiedImageError as exc:
            if ":synthetic" in media.source:
                return self._synthetic_embedding(media)
            raise AiServiceException(
                status_code=422,
                code="IMAGE_DECODE_FAILED",
                message="Media object is not a readable image.",
            ) from exc

        image = image.resize((16, 16), Image.Resampling.BICUBIC)
        values: list[float] = []
        for red, green, blue in image.getdata():
            values.extend((red / 255, green / 255, blue / 255))

        return self._normalize(values)

    def _synthetic_embedding(self, media: MediaObject) -> list[float]:
        digest = sha256(
            b"synthetic-image"
            + media.object_key.encode("utf-8")
            + media.sample
        ).digest()
        values = [digest[index % len(digest)] / 255 for index in range(self.dimensions)]
        return self._normalize(values)

    @staticmethod
    def _normalize(values: list[float]) -> list[float]:
        norm = sqrt(sum(value * value for value in values))
        if norm == 0:
            return values
        return [round(value / norm, 8) for value in values]


class Dinov2ImageEmbeddingProvider:
    """DINOv2-base CLS token (768-dim, L2-normalized).

    First call loads weights (~330MB). Cached as class attr afterwards.
    """

    dimensions = 768
    _processor = None
    _model = None

    def __init__(self, *, expected_dimensions: int) -> None:
        if expected_dimensions != self.dimensions:
            raise AiServiceException(
                status_code=500,
                code="EMBEDDING_DIMENSION_MISMATCH",
                message="DINOv2 image embedding provider requires EMBEDDING_DIMENSIONS=768.",
            )

    @classmethod
    def _load(cls) -> None:
        if cls._model is not None:
            return
        from transformers import AutoImageProcessor, AutoModel
        cls._processor = AutoImageProcessor.from_pretrained("facebook/dinov2-base")
        cls._model = AutoModel.from_pretrained("facebook/dinov2-base").eval()

    def embed(self, media: MediaObject, content: bytes) -> list[float]:
        import torch
        import torch.nn.functional as F

        try:
            image = Image.open(BytesIO(content))
            image = ImageOps.exif_transpose(image).convert("RGB")
        except UnidentifiedImageError as exc:
            raise AiServiceException(
                status_code=422,
                code="IMAGE_DECODE_FAILED",
                message="Media object is not a readable image.",
            ) from exc

        self._load()
        with torch.inference_mode():
            inputs = self._processor(images=image, return_tensors="pt")
            outputs = self._model(**inputs)
            cls = outputs.last_hidden_state[:, 0, :]
            cls = F.normalize(cls, dim=-1)
        return cls.cpu().numpy().reshape(-1).tolist()


def get_image_embedding_provider() -> ImageEmbeddingProvider:
    settings = get_settings()
    if settings.embedding_backend == "grid":
        return GridImageEmbeddingProvider(
            expected_dimensions=settings.embedding_dimensions
        )
    if settings.embedding_backend == "dinov2":
        return Dinov2ImageEmbeddingProvider(
            expected_dimensions=settings.embedding_dimensions
        )

    raise AiServiceException(
        status_code=500,
        code="EMBEDDING_BACKEND_NOT_CONFIGURED",
        message=f"Unsupported embedding backend: {settings.embedding_backend}.",
    )
