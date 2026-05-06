"""Local NLF body embedding inference (NLF_BACKEND=local).

The service uses NLF to estimate 3D body joints, then stores a 7-dimensional
anthropometric ratio vector. The vector intentionally uses segment lengths only;
joint angles, pose direction, and frame position must not be encoded.
"""

from __future__ import annotations

import math
from pathlib import Path
from typing import List, Tuple

from app.core.config import get_settings
from app.core.exceptions import NlfErrorCode, nlf_error

try:
    import numpy as np  # type: ignore[import-not-found]
    import torch  # type: ignore[import-not-found]
    import torchvision  # type: ignore[import-not-found]

    _TORCH_AVAILABLE = True
except ImportError:
    np = None  # type: ignore[assignment]
    torch = None  # type: ignore[assignment]
    torchvision = None  # type: ignore[assignment]
    _TORCH_AVAILABLE = False


FEATURE_NAMES = [
    "shoulder_w_norm",
    "hip_w_norm",
    "torso_norm",
    "upper_arm_norm",
    "forearm_norm",
    "thigh_norm",
    "shin_norm",
]


_MODEL = None


def _load_model():
    global _MODEL
    if _MODEL is not None:
        return _MODEL
    if not _TORCH_AVAILABLE:
        raise nlf_error(
            NlfErrorCode.INFERENCE_UNAVAILABLE,
            "torch is not installed. Set NLF_BACKEND=remote or rebuild the image with torch+torchvision.",
        )

    settings = get_settings()
    model_path = Path(settings.nlf_model_path)
    if not model_path.exists():
        raise nlf_error(
            NlfErrorCode.INFERENCE_UNAVAILABLE,
            f"NLF model file not found: {model_path}",
        )

    _MODEL = torch.jit.load(str(model_path)).to(settings.nlf_device)
    return _MODEL


def _segment_length(j, a: int, b: int) -> float:
    return float(np.linalg.norm(j[a] - j[b]))


def _bilateral_average(j, left: tuple[int, int], right: tuple[int, int]) -> float:
    return (_segment_length(j, *left) + _segment_length(j, *right)) / 2


def rigid_proportions(j) -> List[float]:
    """Return 7 pose-free body ratio features from NLF 3D joints.

    Features are based on Euclidean segment lengths, not axis deltas or joint
    angles. The normalization scale is the estimated body chain length, so the
    vector describes proportions rather than absolute height.
    """
    shoulder_w = _segment_length(j, 16, 17)
    hip_w = _segment_length(j, 1, 2)
    torso = _segment_length(j, 0, 12)
    upper_arm = _bilateral_average(j, (16, 18), (17, 19))
    forearm = _bilateral_average(j, (18, 20), (19, 21))
    thigh = _bilateral_average(j, (1, 4), (2, 5))
    shin = _bilateral_average(j, (4, 7), (5, 8))

    body_chain = torso + thigh + shin
    if body_chain <= 0:
        raise nlf_error(
            NlfErrorCode.INFERENCE_BAD_RESPONSE,
            "NLF joints produced a non-positive body scale.",
        )

    return [
        float(shoulder_w / body_chain),
        float(hip_w / body_chain),
        float(torso / body_chain),
        float(upper_arm / body_chain),
        float(forearm / body_chain),
        float(thigh / body_chain),
        float(shin / body_chain),
    ]


def _decode(raw: bytes):
    """Decode image bytes into an RGB tensor on the configured device."""
    settings = get_settings()
    raw_t = torch.frombuffer(bytearray(raw), dtype=torch.uint8)
    return torchvision.io.decode_image(
        raw_t, mode=torchvision.io.ImageReadMode.RGB
    ).to(settings.nlf_device)


def _run(raw: bytes) -> Tuple[object, dict]:
    """Run NLF and return the decoded tensor plus model prediction dict."""
    model = _load_model()
    settings = get_settings()
    img = _decode(raw)
    with torch.inference_mode(), torch.device(settings.nlf_device):
        pred = model.detect_smpl_batched(img.unsqueeze(0))
    return img, pred


def _main_idx(pred: dict) -> int | None:
    """Select the largest detected person bounding box."""
    boxes = pred["boxes"][0]
    if boxes.shape[0] == 0:
        return None
    areas = (boxes[:, 2] - boxes[:, 0]) * (boxes[:, 3] - boxes[:, 1])
    return int(areas.argmax())


def run_local(image_path: Path) -> List[float]:
    """Extract the 7-dimensional pose-free body ratio vector from an image."""
    if not _TORCH_AVAILABLE:
        raise nlf_error(
            NlfErrorCode.INFERENCE_UNAVAILABLE,
            "torch not installed; NLF local backend unavailable. Use NLF_BACKEND=remote.",
        )

    raw = Path(image_path).read_bytes()
    _, pred = _run(raw)
    idx = _main_idx(pred)
    if idx is None:
        raise nlf_error(
            NlfErrorCode.BODY_NOT_DETECTED,
            "No person detected in image (NLF main bbox empty).",
        )

    j3d = pred["joints3d"][0][idx].detach().cpu().numpy()
    vec = rigid_proportions(j3d)
    if len(vec) != 7 or not all(math.isfinite(v) for v in vec):
        raise nlf_error(
            NlfErrorCode.INFERENCE_BAD_RESPONSE,
            f"rigid_proportions returned invalid vector: {vec}",
        )
    return vec
