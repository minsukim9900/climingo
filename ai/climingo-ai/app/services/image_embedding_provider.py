from __future__ import annotations

from io import BytesIO
from typing import Protocol

from PIL import Image, ImageOps, UnidentifiedImageError

from app.core.config import get_settings
from app.core.exceptions import AiServiceException
from app.services.storage_service import MediaObject


class ImageEmbeddingProvider(Protocol):
    dimensions: int

    def embed(self, media: MediaObject, content: bytes) -> list[float]:
        pass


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
        # low_cpu_mem_usage=False = transformers 4.57+ 의 meta-tensor lazy init 우회.
        # default(True) 사용 시 background task 에서 weights swap race 로 meta 잔존 가능.
        cls._model = AutoModel.from_pretrained(
            "facebook/dinov2-base",
            low_cpu_mem_usage=False,
        ).eval()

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
    if settings.embedding_backend == "dinov2":
        return Dinov2ImageEmbeddingProvider(
            expected_dimensions=settings.embedding_dimensions
        )

    raise AiServiceException(
        status_code=500,
        code="EMBEDDING_BACKEND_NOT_CONFIGURED",
        message=f"Unsupported embedding backend: {settings.embedding_backend}.",
    )
