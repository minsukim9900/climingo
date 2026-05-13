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
