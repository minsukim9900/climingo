"""Hand tracking — YOLO-Pose (ultralytics, COCO 17 keypoints).

이전 RTMPose Wholebody 에서 swap. wrist 만 사용 (idx 9 left, 10 right) 라 wholebody 불필요.
YOLO-Pose 가 ~2x 빠름 + 양손 동시 검출 비율 비슷.
"""

from __future__ import annotations

from pathlib import Path

import cv2
import numpy as np

from .utils import imread_unicode

LEFT_WRIST_IDX = 9
RIGHT_WRIST_IDX = 10
KP_THRESHOLD = 0.3

_YOLO_POSE = None


def _load_pose_model():
    """YOLO-Pose 모델 lazy load."""
    global _YOLO_POSE
    if _YOLO_POSE is not None:
        return _YOLO_POSE
    from ultralytics import YOLO
    _YOLO_POSE = YOLO("yolov8x-pose.pt")
    return _YOLO_POSE


def track_hands_in_frame(image_bgr: np.ndarray) -> dict:
    """Single frame → {left_wrist, right_wrist, body_apex_y, person_bbox}.

    Returns:
        {
          "n_persons": int,
          "left_wrist": [x, y, score] or None,
          "right_wrist": [x, y, score] or None,
          "body_apex_y": float or None,
          "person_bbox": [x1, y1, x2, y2] or None,   # confident keypoint 의 외접 bbox
          "raw_kpts": (17, 2) or None,
          "raw_scores": (17,) or None,
        }
    """
    model = _load_pose_model()
    res = model.predict(source=image_bgr, conf=0.25, verbose=False)[0]
    if res.keypoints is None or res.keypoints.xy.shape[0] == 0:
        return {"n_persons": 0, "left_wrist": None, "right_wrist": None,
                "body_apex_y": None, "person_bbox": None,
                "raw_kpts": None, "raw_scores": None}

    xy = res.keypoints.xy.cpu().numpy()
    conf = res.keypoints.conf.cpu().numpy() if res.keypoints.conf is not None else np.ones(xy.shape[:2])

    cnt_per_person = (conf > KP_THRESHOLD).sum(axis=1)
    best_idx = int(cnt_per_person.argmax())
    kpts = xy[best_idx]
    scs = conf[best_idx]

    out: dict = {"n_persons": int(xy.shape[0]), "left_wrist": None, "right_wrist": None,
                 "person_bbox": None, "raw_kpts": kpts, "raw_scores": scs}

    if scs[LEFT_WRIST_IDX] >= KP_THRESHOLD:
        out["left_wrist"] = [float(kpts[LEFT_WRIST_IDX, 0]),
                             float(kpts[LEFT_WRIST_IDX, 1]),
                             float(scs[LEFT_WRIST_IDX])]
    if scs[RIGHT_WRIST_IDX] >= KP_THRESHOLD:
        out["right_wrist"] = [float(kpts[RIGHT_WRIST_IDX, 0]),
                              float(kpts[RIGHT_WRIST_IDX, 1]),
                              float(scs[RIGHT_WRIST_IDX])]

    confident = scs >= KP_THRESHOLD
    if confident.any():
        out["body_apex_y"] = float(kpts[confident, 1].min())
        pts = kpts[confident]
        out["person_bbox"] = [
            float(pts[:, 0].min()), float(pts[:, 1].min()),
            float(pts[:, 0].max()), float(pts[:, 1].max()),
        ]
    else:
        out["body_apex_y"] = None

    return out


def track_hands(frame_paths: list[Path]) -> dict:
    """Run pose detection on all frames. Returns {frame_id: per-frame result}."""
    out: dict[int, dict] = {}
    counts = {"any": 0, "both": 0}
    for fp in frame_paths:
        frame_id = int(fp.stem.split("_")[-1])
        img = imread_unicode(fp)
        r = track_hands_in_frame(img)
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
