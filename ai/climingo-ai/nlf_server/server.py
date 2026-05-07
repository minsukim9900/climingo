"""Small NLF inference server for Colab or a GPU host.

Contract consumed by climingo-ai:

- POST /embed-bytes multipart form field `image`
- POST /embed-url JSON body {"image_url": "..."}
- Response {"ok": true, "vector": [7 floats]} or {"ok": false, "error": "..."}

The output vector is intentionally pose-free. NLF estimates 3D joints, but this
server stores only Euclidean body segment length ratios.
"""

from __future__ import annotations

import math
import os
from pathlib import Path
from typing import Any

import numpy as np
import requests
import torch
import torchvision
from fastapi import FastAPI, File, UploadFile
from pydantic import BaseModel, Field


DEFAULT_MODEL_URL = "https://bit.ly/nlf_l_pt"
DEFAULT_MODEL_PATH = "models/nlf_l_multi.torchscript"

FEATURE_NAMES = [
    "shoulder_w_norm",
    "hip_w_norm",
    "torso_norm",
    "upper_arm_norm",
    "forearm_norm",
    "thigh_norm",
    "shin_norm",
]

app = FastAPI(title="Climingo NLF Server", version="0.1.0")
_MODEL: Any | None = None
_DEVICE = "cuda" if torch.cuda.is_available() else "cpu"


class EmbedUrlRequest(BaseModel):
    image_url: str = Field(..., min_length=1)


def _model_path() -> Path:
    return Path(os.getenv("NLF_MODEL_PATH", DEFAULT_MODEL_PATH))


def _download_model(path: Path) -> None:
    model_url = os.getenv("NLF_MODEL_URL", DEFAULT_MODEL_URL)
    path.parent.mkdir(parents=True, exist_ok=True)
    response = requests.get(model_url, timeout=300)
    response.raise_for_status()
    path.write_bytes(response.content)


def _load_model() -> Any:
    global _MODEL
    if _MODEL is not None:
        return _MODEL

    path = _model_path()
    if not path.exists():
        _download_model(path)

    _MODEL = torch.jit.load(str(path)).to(_DEVICE).eval()
    return _MODEL


def _segment_length(joints: np.ndarray, a: int, b: int) -> float:
    return float(np.linalg.norm(joints[a] - joints[b]))


def _bilateral_average(
    joints: np.ndarray,
    left: tuple[int, int],
    right: tuple[int, int],
) -> float:
    return (_segment_length(joints, *left) + _segment_length(joints, *right)) / 2


def rigid_proportions(joints: np.ndarray) -> list[float]:
    """Return 7 body ratio features without pose, angle, or frame features."""
    shoulder_w = _segment_length(joints, 16, 17)
    hip_w = _segment_length(joints, 1, 2)
    torso = _segment_length(joints, 0, 12)
    upper_arm = _bilateral_average(joints, (16, 18), (17, 19))
    forearm = _bilateral_average(joints, (18, 20), (19, 21))
    thigh = _bilateral_average(joints, (1, 4), (2, 5))
    shin = _bilateral_average(joints, (4, 7), (5, 8))

    body_chain = torso + thigh + shin
    if body_chain <= 0:
        raise ValueError("NLF joints produced a non-positive body scale.")

    vector = [
        float(shoulder_w / body_chain),
        float(hip_w / body_chain),
        float(torso / body_chain),
        float(upper_arm / body_chain),
        float(forearm / body_chain),
        float(thigh / body_chain),
        float(shin / body_chain),
    ]
    if len(vector) != 7 or not all(math.isfinite(v) for v in vector):
        raise ValueError(f"invalid body vector: {vector!r}")
    return vector


def _decode_image(raw: bytes) -> torch.Tensor:
    raw_t = torch.frombuffer(bytearray(raw), dtype=torch.uint8)
    image = torchvision.io.decode_image(
        raw_t,
        mode=torchvision.io.ImageReadMode.RGB,
    )
    return image.to(_DEVICE)


def _main_person_index(pred: dict[str, Any]) -> int | None:
    boxes = pred["boxes"][0]
    if boxes.shape[0] == 0:
        return None
    areas = (boxes[:, 2] - boxes[:, 0]) * (boxes[:, 3] - boxes[:, 1])
    return int(areas.argmax())


def embed_image_bytes(raw: bytes) -> list[float]:
    model = _load_model()
    image = _decode_image(raw)
    with torch.inference_mode(), torch.device(_DEVICE):
        pred = model.detect_smpl_batched(image.unsqueeze(0))

    idx = _main_person_index(pred)
    if idx is None:
        raise ValueError("no person detected")

    joints3d = pred["joints3d"][0][idx].detach().cpu().numpy()
    return rigid_proportions(joints3d)


def _ok(vector: list[float]) -> dict[str, Any]:
    return {
        "ok": True,
        "vector": vector,
        "feature_names": FEATURE_NAMES,
        "device": _DEVICE,
    }


def _fail(exc: Exception) -> dict[str, Any]:
    return {"ok": False, "error": str(exc), "device": _DEVICE}


@app.get("/health")
def health() -> dict[str, Any]:
    path = _model_path()
    return {
        "ok": True,
        "device": _DEVICE,
        "cuda_available": torch.cuda.is_available(),
        "model_loaded": _MODEL is not None,
        "model_path": str(path),
        "model_exists": path.exists(),
    }


@app.post("/warmup")
def warmup() -> dict[str, Any]:
    try:
        _load_model()
        return {"ok": True, "device": _DEVICE, "model_path": str(_model_path())}
    except Exception as exc:
        return _fail(exc)


@app.post("/embed-bytes")
async def embed_bytes(image: UploadFile = File(...)) -> dict[str, Any]:
    try:
        return _ok(embed_image_bytes(await image.read()))
    except Exception as exc:
        return _fail(exc)


@app.post("/embed-url")
def embed_url(request: EmbedUrlRequest) -> dict[str, Any]:
    try:
        response = requests.get(request.image_url, timeout=60)
        response.raise_for_status()
        return _ok(embed_image_bytes(response.content))
    except Exception as exc:
        return _fail(exc)
