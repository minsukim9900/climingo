"""Sticker detection + classification (HSV color + PaddleOCR + multi-frame voting).

HSV gates: blue H 100-128 / S≥120 / V≥100; purple H 130-158 / S≥110 / V≥80;
red V≥100. Inner brightness ≥170 (sticker 의 흰색 텍스트만 통과). Ring saturation
gate (가장자리 채도 높음, 안쪽 채도 낮음 — hold 색면 차단). OCR expected_number
gate 와 단어 sanity (1글자 숫자 + 'TOP'/'START' stub 만 통과).
"""

from __future__ import annotations

import re
from collections import Counter
from pathlib import Path

import cv2
import numpy as np


# HSV color classifier (Stage 7 climbing 짐 컨벤션)
# Sticker detection 은 "도넛 모양 + 안쪽 흰색" 으로 hold 색 거름 → HSV 자체는 약간만 좁힘.
# 너무 좁히면 진짜 sticker 도 missing → 과거 배제 검출 하기 위해 ring/inner gate 사용.
HSV_COLOR_RANGES = {
    # red sticker: 채도/명도 약간 상향.
    "red":    [(np.array([0, 140, 90]),    np.array([12, 255, 255])),
               (np.array([168, 140, 90]),  np.array([180, 255, 255]))],
    # blue sticker: 95-130 → 100-130 (자홍색 보더 거름), S/V 약간 상향.
    "blue":   [(np.array([100, 110, 90]),  np.array([130, 255, 255]))],
    # purple sticker: 130-158 (160~165 의 자홍계열 거름) — 기존 130-165 보다 약간 좁음.
    "purple": [(np.array([130, 100, 70]),  np.array([158, 255, 220]))],
    # 아래는 hold 색용 — sticker detector 와 무관.
    "green":  [(np.array([28, 80, 50]),    np.array([80, 255, 220]))],
    "yellow": [(np.array([18, 130, 130]),  np.array([35, 255, 255]))],
    "orange": [(np.array([8, 130, 130]),   np.array([20, 255, 255]))],
}

# OCR 결과 정규화: 글씨 "TOP" / "START" 외에 짧은 1-2글자 stub 만 sticker 답게 봄.
# "TOA" 처럼 hold 표면 무늬 noise 도 길이/형식이 비슷해서 통과할 수 있으나
# 숫자 보장 (rec_texts 가 숫자 1개 이상) + expected_number 가 hard gate.
_ALLOWED_OCR_HINTS = re.compile(r"^(TOP|START|TO[A-Z]?|ST[A-Z]?|[0-9]{1,2})$", re.IGNORECASE)


_PADDLE = None


def _load_paddleocr():
    global _PADDLE
    if _PADDLE is not None:
        return _PADDLE
    from paddleocr import PaddleOCR
    for kw in (
        {"lang": "en", "enable_mkldnn": False},
        {"lang": "en"},
    ):
        try:
            _PADDLE = PaddleOCR(**kw)
            return _PADDLE
        except (TypeError, ValueError):
            continue
    raise RuntimeError("PaddleOCR init failed")


def detect_color_circles(
    image_bgr: np.ndarray,
    color: str,
    *,
    max_circles: int = 5,
    inner_brightness_min: int = 150,
    ring_saturation_min: int = 90,
    inner_saturation_max: int = 130,
) -> list[dict]:
    """HSV mask → Hough circle → sticker candidate bboxes.

    Sticker 모양: 색 ring (외곽) + 흰색 inner (글씨 배경). Hold 표면은 균일 색.
    - inner brightness > 170 (TOP/START/숫자 흰색 영역).
    - ring saturation > 110 (외곽 색면 진한 채도).
    - inner saturation < 90 (안쪽이 거의 흰색이어야).
    Hold 의 단색 표면은 inner_saturation > 90 → 거름.

    Returns up to `max_circles` candidates per (image, color), sorted by inner brightness.
    """
    h, w = image_bgr.shape[:2]
    hsv = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2HSV)

    ranges = HSV_COLOR_RANGES.get(color, [])
    mask = np.zeros((h, w), dtype=np.uint8)
    for lo, hi in ranges:
        mask |= cv2.inRange(hsv, lo, hi)

    blurred = cv2.GaussianBlur(mask, (5, 5), 1)
    circles = cv2.HoughCircles(
        blurred, cv2.HOUGH_GRADIENT, dp=1, minDist=15,
        param1=50, param2=10, minRadius=4, maxRadius=24,
    )
    if circles is None:
        return []

    candidates: list[tuple[float, dict]] = []
    gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY)
    for cx, cy, r in circles[0]:
        cx_i, cy_i, r_i = int(cx), int(cy), int(r)
        if not (0 <= cy_i < h and 0 <= cx_i < w):
            continue
        # --- inner brightness gate: 안쪽 흰색 글씨 영역 ---
        inner_r = max(2, r_i // 2)
        y0 = max(0, cy_i - inner_r); y1p = min(h, cy_i + inner_r)
        x0 = max(0, cx_i - inner_r); x1p = min(w, cx_i + inner_r)
        if y1p - y0 <= 0 or x1p - x0 <= 0:
            continue
        patch_gray = gray[y0:y1p, x0:x1p]
        patch_hsv = hsv[y0:y1p, x0:x1p]
        if patch_gray.size == 0:
            continue
        max_b = float(patch_gray.max())
        if max_b < inner_brightness_min:
            continue
        # 안쪽 평균 채도 — 흰색이면 낮음 (sticker), 색이면 높음 (hold)
        inner_sat = float(np.mean(patch_hsv[..., 1]))
        if inner_sat > inner_saturation_max:
            continue
        # --- ring saturation gate: 외곽 ring 의 평균 채도 높음 ---
        # ring = 도넛 영역 (inner_r..outer_r)
        outer_r = int(r_i * 0.95)
        ring_inner_r = max(inner_r + 1, int(r_i * 0.55))
        ry0 = max(0, cy_i - outer_r); ry1 = min(h, cy_i + outer_r)
        rx0 = max(0, cx_i - outer_r); rx1 = min(w, cx_i + outer_r)
        if ry1 - ry0 <= 0 or rx1 - rx0 <= 0:
            continue
        sub_hsv = hsv[ry0:ry1, rx0:rx1]
        # 도넛 mask: 중심 거리 ∈ [ring_inner_r, outer_r]
        yy, xx = np.ogrid[0:sub_hsv.shape[0], 0:sub_hsv.shape[1]]
        ccy = cy_i - ry0; ccx = cx_i - rx0
        dist2 = (yy - ccy) ** 2 + (xx - ccx) ** 2
        ring_mask = (dist2 >= ring_inner_r * ring_inner_r) & (dist2 <= outer_r * outer_r)
        if not ring_mask.any():
            continue
        ring_sat = float(np.mean(sub_hsv[..., 1][ring_mask]))
        if ring_sat < ring_saturation_min:
            continue
        # ----- pass: bbox 산출 -----
        pad = max(int(r_i * 2.5), 30)
        bx1 = max(0, cx_i - pad); by1 = max(0, cy_i - pad)
        bx2 = min(w, cx_i + pad); by2 = min(h, cy_i + pad)
        candidates.append((max_b, {
            "cx": cx_i, "cy": cy_i, "radius": r_i,
            "bbox": [bx1, by1, bx2, by2],
            "inner_brightness": max_b,
            "inner_sat": inner_sat,
            "ring_sat": ring_sat,
        }))

    # Keep top-K by inner brightness
    candidates.sort(key=lambda x: -x[0])
    return [c[1] for c in candidates[:max_circles]]


def _ensure_min_side(img: np.ndarray, min_side: int = 320) -> np.ndarray:
    h, w = img.shape[:2]
    short = min(h, w)
    if short >= min_side or short == 0:
        return img
    fx = min_side / short
    return cv2.resize(img, (int(w * fx), int(h * fx)), interpolation=cv2.INTER_CUBIC)


def ocr_sticker(image_bgr_crop: np.ndarray) -> dict:
    """PaddleOCR on crop → {raw, number} (number-only since "TOP"/"START" 폰트 unreadable)."""
    paddle = _load_paddleocr()
    img = _ensure_min_side(image_bgr_crop, 320)
    try:
        res = paddle.predict(img)
    except Exception:
        try:
            res = paddle.ocr(img)
        except Exception:
            return {"raw": [], "number": None}

    texts: list[str] = []

    def walk(o):
        if isinstance(o, dict):
            if "rec_texts" in o:
                texts.extend([str(x) for x in o["rec_texts"]])
                return
            for v in o.values():
                walk(v)
        elif isinstance(o, (list, tuple)):
            if (
                len(o) == 2
                and isinstance(o[0], (list, tuple))
                and isinstance(o[1], (list, tuple))
                and len(o[1]) == 2
                and isinstance(o[1][0], str)
            ):
                texts.append(o[1][0])
                return
            for v in o:
                walk(v)

    walk(res)

    nums = []
    for t in texts:
        for m in re.findall(r"\d+", t.upper()):
            try:
                n = int(m)
                if 0 <= n <= 99:
                    nums.append(n)
            except ValueError:
                pass

    return {
        "raw": texts,
        "number": nums[0] if nums else None,
    }


def _ocr_text_is_sticker_like(texts: list[str]) -> bool:
    """OCR raw 텍스트들이 sticker 답게 짧은가? (TOP/START/숫자/짧은 stub).

    Hold 표면 무늬 (e.g. ['WARAA'], ['TOA','5']) 도 sticker 모양 이상 검출이
    가끔 통과하는데, '5' 한 글자는 sticker 같지만 'TOA' 처럼 길이 3+ 의 stub 가
    같이 있으면 hold 일 가능성. 모든 텍스트가 _ALLOWED_OCR_HINTS 에 맞아야 sticker 답다.
    """
    if not texts:
        return True  # 텍스트 0개는 number 추출 못하므로 어차피 num=None
    for t in texts:
        if not t.strip():
            continue
        if not _ALLOWED_OCR_HINTS.match(t.strip()):
            return False
    return True


def classify_stickers_per_frame(
    image_bgr: np.ndarray,
    colors: list[str] | None = None,
    *,
    expected_numbers: dict[str, int] | None = None,
    require_ocr_match: bool = False,
) -> list[dict]:
    """Detect + OCR all stickers in a single frame.

    Args:
        image_bgr: frame in BGR.
        colors: which sticker colors to scan (default: all in HSV_COLOR_RANGES).
        expected_numbers: optional {color: expected_number} from registered problems.
            If provided, candidates whose OCR number disagrees with expected get
            number=None (color-only match retained for fallback).
        require_ocr_match: if True, drop candidates that fail expected_numbers match
            entirely (hard reject; otherwise soft-mask number=None).

    Returns [{color, cx, cy, radius, bbox, number, raw_ocr, inner_brightness, ring_sat,
              ocr_sticker_like}].
    """
    colors = colors or list(HSV_COLOR_RANGES.keys())
    out = []
    for color in colors:
        circles = detect_color_circles(image_bgr, color)
        for c in circles:
            x1, y1, x2, y2 = c["bbox"]
            crop = image_bgr[y1:y2, x1:x2].copy()
            if crop.size == 0:
                continue
            r = ocr_sticker(crop)
            sticker_like = _ocr_text_is_sticker_like(r["raw"])
            num = r["number"]
            # OCR raw 가 hold-noise 모양이면 num 무효화
            if num is not None and not sticker_like:
                num = None
            # Expected number gate
            if expected_numbers is not None and color in expected_numbers and num is not None:
                if int(num) != int(expected_numbers[color]):
                    if require_ocr_match:
                        continue  # hard reject
                    num = None  # soft mask
            entry = {
                "color": color,
                "cx": c["cx"], "cy": c["cy"], "radius": c["radius"],
                "bbox": c["bbox"],
                "number": num,
                "raw_ocr": r["raw"],
                "inner_brightness": c.get("inner_brightness"),
                "inner_sat": c.get("inner_sat"),
                "ring_sat": c.get("ring_sat"),
                "ocr_sticker_like": sticker_like,
            }
            out.append(entry)
    return out


def vote_problem_id(frame_results: list[list[dict]]) -> dict:
    """Aggregate per-frame sticker results → vote on (color, number) sets visible.

    Returns:
        {
          "candidates": {"color:number": vote_count, ...},
          "best": [color, number] with most votes (list, JSON-safe),
        }
    """
    pool: list[str] = []
    per_frame_counts: list[list[str]] = []
    for frame_stickers in frame_results:
        seen_in_frame: set[str] = set()
        for s in frame_stickers:
            if s["number"] is None:
                continue
            key = f"{s['color']}:{int(s['number'])}"
            seen_in_frame.add(key)
        per_frame_counts.append(sorted(seen_in_frame))
        pool.extend(seen_in_frame)

    counter = Counter(pool)
    best_key = counter.most_common(1)[0] if counter else None
    best_pair = None
    if best_key is not None:
        c_str, n_str = best_key[0].split(":")
        best_pair = [c_str, int(n_str)]

    return {
        "candidates": dict(counter),
        "best": best_pair,
        "best_votes": best_key[1] if best_key else 0,
        "per_frame": per_frame_counts,
        "n_frames": len(frame_results),
    }
