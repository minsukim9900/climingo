"""Hand tracking — RTMPose Wholebody (rtmlib lightweight, ORT-CPU)."""

from __future__ import annotations

from pathlib import Path

import cv2
import numpy as np

from .utils import imread_unicode

# COCO-Wholebody 133 keypoints
LEFT_WRIST_IDX = 9
RIGHT_WRIST_IDX = 10
LEFT_HAND_RANGE = list(range(91, 112))   # 21 points
RIGHT_HAND_RANGE = list(range(112, 133))

KP_THRESHOLD = 0.3

_RTMPOSE = None


def _load_rtmpose():
    global _RTMPOSE
    if _RTMPOSE is not None:
        return _RTMPOSE
    from rtmlib import Wholebody
    _RTMPOSE = Wholebody(
        to_openpose=False,
        mode="lightweight",
        backend="onnxruntime",
        device="cpu",
    )
    return _RTMPOSE


def _hand_present(scores: np.ndarray, idx_range: list[int], wrist_idx: int) -> bool:
    """mean keypoint score >= threshold AND wrist score >= threshold * 0.7."""
    mean_s = float(np.mean(scores[idx_range]))
    wrist_s = float(scores[wrist_idx])
    return mean_s >= KP_THRESHOLD and wrist_s >= KP_THRESHOLD * 0.7


def track_hands_in_frame(image_bgr: np.ndarray) -> dict:
    """Single frame → {left_wrist, right_wrist, body_apex_y}.

    Returns:
        {
          "n_persons": int,
          "left_wrist": [x, y, score] or None,
          "right_wrist": [x, y, score] or None,
          "body_apex_y": float (min y among all keypoints, image coord, smaller = higher)
          "raw_kpts": (133, 2) array — first person only
          "raw_scores": (133,) array
        }
    """
    wb = _load_rtmpose()
    keypoints, scores = wb(image_bgr)
    h, w = image_bgr.shape[:2]
    if keypoints.size == 0 or keypoints.shape[0] == 0:
        return {"n_persons": 0, "left_wrist": None, "right_wrist": None, "body_apex_y": None,
                "raw_kpts": None, "raw_scores": None}

    # pick best-scored person (most keypoints above threshold)
    best_idx = 0
    best_count = 0
    for p_idx in range(keypoints.shape[0]):
        cnt = int(np.sum(scores[p_idx] >= KP_THRESHOLD))
        if cnt > best_count:
            best_count = cnt
            best_idx = p_idx

    kpts = keypoints[best_idx]
    scs = scores[best_idx]

    out: dict = {"n_persons": int(keypoints.shape[0]), "left_wrist": None, "right_wrist": None,
                 "raw_kpts": kpts, "raw_scores": scs}

    if _hand_present(scs, LEFT_HAND_RANGE, LEFT_WRIST_IDX):
        out["left_wrist"] = [float(kpts[LEFT_WRIST_IDX, 0]),
                             float(kpts[LEFT_WRIST_IDX, 1]),
                             float(scs[LEFT_WRIST_IDX])]
    if _hand_present(scs, RIGHT_HAND_RANGE, RIGHT_WRIST_IDX):
        out["right_wrist"] = [float(kpts[RIGHT_WRIST_IDX, 0]),
                              float(kpts[RIGHT_WRIST_IDX, 1]),
                              float(scs[RIGHT_WRIST_IDX])]

    # body apex = min y among confident keypoints (smaller y = higher in image)
    confident = scs >= KP_THRESHOLD
    if confident.any():
        out["body_apex_y"] = float(kpts[confident, 1].min())
    else:
        out["body_apex_y"] = None

    return out


def track_hands(frame_paths: list[Path]) -> dict:
    """Run RTMPose on all frames. Returns {frame_id: per-frame result}."""
    out: dict[int, dict] = {}
    counts = {"any": 0, "both": 0}
    for fp in frame_paths:
        frame_id = int(fp.stem.split("_")[-1])
        img = imread_unicode(fp)
        r = track_hands_in_frame(img)
        # strip raw arrays (too big for JSON; keep only summary)
        json_safe = {
            "frame_path": str(fp),
            "frame_id": frame_id,
            "n_persons": r["n_persons"],
            "left_wrist": r["left_wrist"],
            "right_wrist": r["right_wrist"],
            "body_apex_y": r["body_apex_y"],
        }
        out[frame_id] = json_safe
        if r["left_wrist"] is not None or r["right_wrist"] is not None:
            counts["any"] += 1
        if r["left_wrist"] is not None and r["right_wrist"] is not None:
            counts["both"] += 1
    n = len(frame_paths)
    return {
        "per_frame": out,
        "summary": {
            "n_frames": n,
            "any_hand_rate": counts["any"] / max(1, n),
            "both_hand_rate": counts["both"] / max(1, n),
        },
    }
