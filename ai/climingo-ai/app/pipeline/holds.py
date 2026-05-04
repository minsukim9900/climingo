"""Hold detection (jwlarocque YOLO) + ResNet50 embedding for matching."""

from __future__ import annotations

from pathlib import Path

import cv2
import numpy as np
import torch
import torch.nn.functional as F
from PIL import Image

from .utils import imread_unicode

_YOLO = None
_RESNET = None
_RESNET_TF = None


def _load_yolo():
    global _YOLO
    if _YOLO is not None:
        return _YOLO
    from huggingface_hub import hf_hub_download, list_repo_files
    from ultralytics import YOLO
    files = list_repo_files("jwlarocque/yolov8n-freeclimbs-detect-2")
    pt_name = next((f for f in files if f.endswith(".pt")), None)
    if pt_name is None:
        raise RuntimeError("no .pt found in jwlarocque repo")
    weights = hf_hub_download("jwlarocque/yolov8n-freeclimbs-detect-2", filename=pt_name)
    _YOLO = YOLO(weights)
    return _YOLO


def _load_resnet():
    global _RESNET, _RESNET_TF
    if _RESNET is not None:
        return _RESNET, _RESNET_TF
    import timm
    from torchvision import transforms
    _RESNET = timm.create_model("resnet50", pretrained=True, num_classes=0).eval()
    _RESNET_TF = transforms.Compose([
        transforms.Resize(256, interpolation=transforms.InterpolationMode.BICUBIC),
        transforms.CenterCrop(224),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ])
    return _RESNET, _RESNET_TF


def detect_holds(image_bgr: np.ndarray, *, conf: float = 0.20, imgsz: int = 1280, max_det: int = 2000) -> list[dict]:
    """jwlarocque YOLOv8n → bbox list. Returns [{id, bbox=[x1,y1,x2,y2], conf}]."""
    model = _load_yolo()
    res = model.predict(source=image_bgr, conf=conf, imgsz=imgsz, max_det=max_det, device="cpu", verbose=False)[0]
    if res.boxes is None:
        return []
    xyxy = res.boxes.xyxy.cpu().numpy()
    confs = res.boxes.conf.cpu().numpy()
    return [
        {"id": i, "bbox": [float(v) for v in box.tolist()], "conf": float(c)}
        for i, (box, c) in enumerate(zip(xyxy, confs))
    ]


@torch.inference_mode()
def embed_holds(image_bgr: np.ndarray, holds: list[dict]) -> np.ndarray:
    """Crop each hold bbox + ResNet50 embed (L2-normalized, 2048-dim).

    Returns (N, 2048) array. Empty/invalid bboxes get a zero vector.
    """
    model, tf = _load_resnet()
    h, w = image_bgr.shape[:2]
    crops_pil: list[Image.Image] = []
    for rec in holds:
        x1, y1, x2, y2 = [int(v) for v in rec["bbox"]]
        x1 = max(0, x1); y1 = max(0, y1); x2 = min(w, x2); y2 = min(h, y2)
        if x2 - x1 < 4 or y2 - y1 < 4:
            crop = np.zeros((4, 4, 3), dtype=np.uint8)
        else:
            crop = image_bgr[y1:y2, x1:x2]
        rgb = cv2.cvtColor(crop, cv2.COLOR_BGR2RGB)
        crops_pil.append(Image.fromarray(rgb))

    if not crops_pil:
        return np.zeros((0, 2048), dtype=np.float32)

    batch = torch.stack([tf(p) for p in crops_pil])
    feats = model(batch)
    feats = F.normalize(feats, dim=-1)
    return feats.cpu().numpy().astype(np.float32)
