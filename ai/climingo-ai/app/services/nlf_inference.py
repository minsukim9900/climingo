"""Local NLF body embedding inference (NLF_BACKEND=local).

NLF (Sárándi & Pons-Moll, NeurIPS 2024) TorchScript 모델로
단일 image → 7-dim Y-span 정규화 vector (pose/height invariant) 추출.

torch 는 GPU 컨테이너 빌드 시에만 설치. CPU-only image 에선 import 자체는
성공하지만 run_local() 호출 시 INFERENCE_UNAVAILABLE.
"""

from __future__ import annotations

import math
from pathlib import Path
from typing import List, Tuple

from app.core.config import get_settings
from app.core.exceptions import NlfErrorCode, nlf_error

try:
    import torch  # type: ignore[import-not-found]
    import torchvision  # type: ignore[import-not-found]
    import numpy as np  # type: ignore[import-not-found]
    _TORCH_AVAILABLE = True
except ImportError:
    torch = None  # type: ignore[assignment]
    torchvision = None  # type: ignore[assignment]
    np = None  # type: ignore[assignment]
    _TORCH_AVAILABLE = False


FEATURE_NAMES = [
    "shoulder_w_norm", "hip_w_norm", "torso_norm",
    "upper_arm_norm", "forearm_norm", "thigh_norm", "shin_norm",
]


_MODEL = None  # 모듈 레벨 cache (첫 호출 시 lazy load — cold start 분산)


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


def rigid_proportions(j) -> List[float]:
    """joints3d → 7-dim Y-span 정규화 비율 (pose-invariant + height-invariant).

    각 차원: shoulder_w / hip_w / torso / upper_arm / forearm / thigh / shin
    (모두 전신 Y-span 으로 나눈 ratio — H factor cancels).

    float() wrap 필수 — numpy.float32 는 FastAPI jsonable_encoder 직렬화 불가.
    """
    Y = float(j[:, 1].max() - j[:, 1].min())
    return [
        float(abs(j[16, 0] - j[17, 0]) / Y),                                              # shoulder_w
        float(abs(j[1, 0] - j[2, 0]) / Y),                                                # hip_w
        float(abs(j[12, 1] - j[0, 1]) / Y),                                               # torso
        float((np.linalg.norm(j[16] - j[18]) + np.linalg.norm(j[17] - j[19])) / 2 / Y),   # upper_arm
        float((np.linalg.norm(j[18] - j[20]) + np.linalg.norm(j[19] - j[21])) / 2 / Y),   # forearm
        float((np.linalg.norm(j[1] - j[4]) + np.linalg.norm(j[2] - j[5])) / 2 / Y),       # thigh
        float((np.linalg.norm(j[4] - j[7]) + np.linalg.norm(j[5] - j[8])) / 2 / Y),       # shin
    ]


def _decode(raw: bytes):
    """이미지 bytes → CUDA tensor (RGB, uint8).

    bytearray(raw) 로 writable buffer 보장 (torch.frombuffer immutable bytes 우회).
    """
    settings = get_settings()
    raw_t = torch.frombuffer(bytearray(raw), dtype=torch.uint8)
    return torchvision.io.decode_image(
        raw_t, mode=torchvision.io.ImageReadMode.RGB
    ).to(settings.nlf_device)


def _run(raw: bytes) -> Tuple[object, dict]:
    """이미지 bytes → (decoded tensor, model prediction dict)."""
    model = _load_model()
    settings = get_settings()
    img = _decode(raw)
    with torch.inference_mode(), torch.device(settings.nlf_device):
        pred = model.detect_smpl_batched(img.unsqueeze(0))
    return img, pred


def _main_idx(pred: dict) -> int | None:
    """가장 큰 bbox = 메인 피사체 index. 없으면 None.

    셀카 배경에 작은 보조 검출 회피.
    """
    boxes = pred["boxes"][0]
    if boxes.shape[0] == 0:
        return None
    areas = (boxes[:, 2] - boxes[:, 0]) * (boxes[:, 3] - boxes[:, 1])
    return int(areas.argmax())


def run_local(image_path: Path) -> List[float]:
    """이미지 파일 → 7-dim Y-span 정규화 vector.

    호출자는 image_path 처리 후 unlink 책임 (즉시 폐기).
    """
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
