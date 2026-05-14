"""Hold detection (jwlarocque YOLO) + image embedding for matching."""

from __future__ import annotations

import threading

import cv2
import numpy as np
import torch
import torch.nn.functional as F
from PIL import Image


_YOLO = None
_EMBEDDER = None
EMBEDDING_DIM = 2048

# ultralytics AutoBackend.setup_model 이 weight 를 in-place mutate (fuse 등).
# transformers from_pretrained 는 thread-safe X (HF issue #41782).
# 둘 다 동시 lazy init 시 partial-state model 이 race victim 들에 보임.
_YOLO_LOCK = threading.Lock()
_EMBEDDER_LOCK = threading.Lock()


def _load_yolo():
    global _YOLO
    if _YOLO is not None:
        return _YOLO
    with _YOLO_LOCK:
        if _YOLO is not None:
            return _YOLO
        from huggingface_hub import hf_hub_download, list_repo_files
        from ultralytics import YOLO
        files = list_repo_files("jwlarocque/yolov8n-freeclimbs-detect-2")
        pt_name = next((f for f in files if f.endswith(".pt")), None)
        if pt_name is None:
            raise RuntimeError("no .pt found in jwlarocque repo")
        weights = hf_hub_download("jwlarocque/yolov8n-freeclimbs-detect-2", filename=pt_name)
        model = YOLO(weights)
        # 첫 predict 가 ultralytics AutoBackend.setup_model 을 trigger (weight.to + fuse 등 in-place mutate).
        # warmup 으로 setup 한 번 끝내야 thread-safe 한 후속 predict 가능.
        model.predict(source=np.zeros((640, 640, 3), dtype=np.uint8), device="cpu", verbose=False)
        _YOLO = model
        return _YOLO


def _load_embedder():
    global _EMBEDDER
    if _EMBEDDER is not None:
        return _EMBEDDER
    with _EMBEDDER_LOCK:
        if _EMBEDDER is not None:
            return _EMBEDDER
        from transformers import AutoImageProcessor, AutoModel
        proc = AutoImageProcessor.from_pretrained("microsoft/resnet-50")
        model = AutoModel.from_pretrained("microsoft/resnet-50").eval()
        _EMBEDDER = (proc, model)
        return _EMBEDDER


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
    """Crop each hold bbox + image embedding (L2-normalized, EMBEDDING_DIM-dim).

    Returns (N, EMBEDDING_DIM) array. Empty input returns empty array.
    """
    if not holds:
        return np.zeros((0, EMBEDDING_DIM), dtype=np.float32)

    proc, model = _load_embedder()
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

    embs = []
    BATCH = 16
    for i in range(0, len(crops_pil), BATCH):
        batch = crops_pil[i:i + BATCH]
        inputs = proc(images=batch, return_tensors="pt")
        outputs = model(**inputs)
        feats = outputs.pooler_output.squeeze(-1).squeeze(-1)
        feats = F.normalize(feats, dim=-1)
        embs.append(feats.cpu().numpy().astype(np.float32))
    return np.vstack(embs)
