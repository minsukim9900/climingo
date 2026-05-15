"""SIFT homography inliers for wall identification cascade.

DINOv2 cosine top-K 후 정합 검증용. categorical bias 면역이라 cosine 만으로
거르지 못하는 부분 overlap (panning frame) 케이스를 잡는다.
"""
from __future__ import annotations

import cv2
import numpy as np


_SIFT = None
_MATCHER = None


def _sift() -> cv2.SIFT:
    global _SIFT
    if _SIFT is None:
        _SIFT = cv2.SIFT_create()
    return _SIFT


def _matcher() -> cv2.BFMatcher:
    global _MATCHER
    if _MATCHER is None:
        _MATCHER = cv2.BFMatcher(cv2.NORM_L2)
    return _MATCHER


def _decode_gray(content: bytes) -> np.ndarray | None:
    if not content:
        return None
    arr = np.frombuffer(content, dtype=np.uint8)
    bgr = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if bgr is None:
        return None
    return cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)


def sift_inliers(
    query_bytes: bytes,
    candidate_bytes: bytes,
    *,
    ratio: float = 0.75,
    ransac_threshold: float = 5.0,
    min_good: int = 10,
) -> int:
    """Return RANSAC inlier count between query and candidate. 0 on any failure."""
    q_gray = _decode_gray(query_bytes)
    c_gray = _decode_gray(candidate_bytes)
    if q_gray is None or c_gray is None:
        return 0
    sift = _sift()
    kp_q, des_q = sift.detectAndCompute(q_gray, None)
    kp_c, des_c = sift.detectAndCompute(c_gray, None)
    if des_q is None or des_c is None or len(des_q) < 4 or len(des_c) < 4:
        return 0
    pairs = _matcher().knnMatch(des_q, des_c, k=2)
    good = [
        m for pair in pairs
        if len(pair) == 2
        for m, n in [pair]
        if m.distance < ratio * n.distance
    ]
    if len(good) < min_good:
        return 0
    src = np.float32([kp_q[m.queryIdx].pt for m in good]).reshape(-1, 1, 2)
    dst = np.float32([kp_c[m.trainIdx].pt for m in good]).reshape(-1, 1, 2)
    _, mask = cv2.findHomography(src, dst, cv2.RANSAC, ransac_threshold)
    if mask is None:
        return 0
    return int(mask.sum())


def sift_match_with_homography(
    frame_bytes: bytes,
    wall_bytes: bytes,
    *,
    crop_bbox: tuple[int, int, int, int] | None = None,
    ratio: float = 0.7,
    min_good: int = 10,
    nfeatures: int = 5000,
) -> tuple[int, np.ndarray | None]:
    """Wall image ↔ video frame SIFT + LMEDS homography.

    orchestrator._estimate_homography_with_inliers 와 동일 알고리즘 (LMEDS, ratio 0.7,
    nfeatures 5000) — 그래야 옵션 7 (wall id 단계의 H 를 Stage 2 가 재사용) 시 결과 호환.

    Args:
        frame_bytes: video frame JPEG bytes
        wall_bytes:  wall image JPEG bytes (등록 사진)
        crop_bbox:   frame 의 (x1, y1, x2, y2) climber 영역. 있으면 그 영역만 SIFT 후
                     H 에 (x1, y1) translation 합성해서 full-frame 좌표계로 보정.

    Returns:
        (inliers, H)  — H 는 wall 좌표 → frame 좌표 (full-frame). 실패 시 (0, None).
    """
    frame_gray = _decode_gray(frame_bytes)
    wall_gray = _decode_gray(wall_bytes)
    if frame_gray is None or wall_gray is None:
        return 0, None

    offset_x, offset_y = 0, 0
    if crop_bbox is not None:
        x1, y1, x2, y2 = crop_bbox
        x1, y1 = max(0, int(x1)), max(0, int(y1))
        x2, y2 = min(frame_gray.shape[1], int(x2)), min(frame_gray.shape[0], int(y2))
        if x2 <= x1 or y2 <= y1:
            return 0, None
        offset_x, offset_y = x1, y1
        frame_gray = frame_gray[y1:y2, x1:x2]

    det = cv2.SIFT_create(nfeatures=nfeatures)
    matcher = cv2.BFMatcher(cv2.NORM_L2)
    wall_kp, wall_des = det.detectAndCompute(wall_gray, None)
    frame_kp, frame_des = det.detectAndCompute(frame_gray, None)
    if wall_des is None or frame_des is None or len(wall_kp) < 4 or len(frame_kp) < 4:
        return 0, None

    knn = matcher.knnMatch(wall_des, frame_des, k=2)
    good = [
        m for pair in knn
        if len(pair) == 2
        for m, n in [pair]
        if m.distance < ratio * n.distance
    ]
    if len(good) < min_good:
        return 0, None

    src = np.float32([wall_kp[m.queryIdx].pt for m in good]).reshape(-1, 1, 2)
    dst = np.float32([frame_kp[m.trainIdx].pt for m in good]).reshape(-1, 1, 2)
    H, mask = cv2.findHomography(src, dst, cv2.LMEDS)
    if H is None or mask is None:
        return 0, None
    inliers = int(mask.sum())
    if inliers == 0:
        return 0, None

    if crop_bbox is not None:
        translation = np.array(
            [[1.0, 0.0, float(offset_x)],
             [0.0, 1.0, float(offset_y)],
             [0.0, 0.0, 1.0]],
            dtype=np.float64,
        )
        H = translation @ H

    return inliers, H
