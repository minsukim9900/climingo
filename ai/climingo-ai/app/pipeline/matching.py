"""Top hold matching + match window detection.

Strategy v1 (legacy, kept for backward compat):
  combined score = w_sim * ResNet50_cosine + w_color * HSV_green_ratio
  → 데이터 오염: top hold 색이 녹색이 아니면 즉시 깨짐.

Strategy v2 (find_top_hold_v2):
  Sticker anchor 를 hard gate 로:
    1) 이번 frame 에서 검출된 정답 sticker 좌표 주변 N hold 만 후보로 좁힘
       (radius_px + top_k by distance)
    2) 후보 안에서 visual / spatial / color / hand rank 합산 → top1
    3) margin (top1 vs top2 rank 차) < threshold → AMBIGUOUS, sticker 없으면 NO_CANDIDATE/fallback
  Spatial prior 는 additive feature 가 아니라 후보를 줄이는 gate.
  Color similarity 는 HSV histogram intersection (등록 시 저장한 색 분포 기준).

For each frame, check if both wrists ∈ top hold bbox (with margin)
Continuous "both in" frames → match window. Verdict: ≥ 3s → SUCCESS.
"""

from __future__ import annotations

from pathlib import Path

import cv2
import numpy as np

from .holds import detect_holds, embed_holds
from .stickers import HSV_COLOR_RANGES
from .utils import ProblemEntry, cosine, imread_unicode


def _bbox_color_ratio(image_bgr: np.ndarray, bbox: list[float], color: str) -> float:
    h, w = image_bgr.shape[:2]
    x1, y1, x2, y2 = [int(v) for v in bbox]
    x1 = max(0, x1); y1 = max(0, y1); x2 = min(w, x2); y2 = min(h, y2)
    if x2 - x1 < 4 or y2 - y1 < 4:
        return 0.0
    sub = image_bgr[y1:y2, x1:x2]
    hsv = cv2.cvtColor(sub, cv2.COLOR_BGR2HSV)
    mask = np.zeros(sub.shape[:2], dtype=np.uint8)
    for lo, hi in HSV_COLOR_RANGES.get(color, []):
        mask |= cv2.inRange(hsv, lo, hi)
    return float(np.mean(mask > 0))


# =====================================================================
# v2 helpers — sticker-anchor hard gate
# =====================================================================

def _bbox_center(bbox: list[float]) -> tuple[float, float]:
    x1, y1, x2, y2 = bbox
    return ((x1 + x2) * 0.5, (y1 + y2) * 0.5)


def dist_to(bbox: list[float], xy: tuple[float, float]) -> float:
    """Euclidean distance from bbox center to xy."""
    cx, cy = _bbox_center(bbox)
    return float(np.hypot(cx - xy[0], cy - xy[1]))


def _bbox_area(bbox: list[float]) -> float:
    x1, y1, x2, y2 = bbox
    return max(0.0, x2 - x1) * max(0.0, y2 - y1)


def _bbox_iou(a: list[float], b: list[float]) -> float:
    ax1, ay1, ax2, ay2 = a
    bx1, by1, bx2, by2 = b
    ix1 = max(ax1, bx1); iy1 = max(ay1, by1)
    ix2 = min(ax2, bx2); iy2 = min(ay2, by2)
    iw = max(0.0, ix2 - ix1); ih = max(0.0, iy2 - iy1)
    inter = iw * ih
    union = _bbox_area(a) + _bbox_area(b) - inter
    if union <= 0:
        return 0.0
    return float(inter / union)


def filter_holds_near_xy(
    holds: list[dict],
    xy: tuple[float, float],
    *,
    radius_px: float = 200.0,
    top_k: int = 5,
    sticker_bbox: list[float] | None = None,
    exclude_iou: float = 0.5,
    min_side: float = 16.0,
) -> list[dict]:
    """Keep holds whose bbox center is within radius_px of xy. Sort by distance, top_k.

    If sticker_bbox is given, exclude any hold with IoU >= exclude_iou (the sticker itself).
    Drops degenerate (very small) bboxes too.
    """
    out = []
    for h in holds:
        bx = h["bbox"]
        if (bx[2] - bx[0]) < min_side or (bx[3] - bx[1]) < min_side:
            continue
        if sticker_bbox is not None and _bbox_iou(bx, sticker_bbox) >= exclude_iou:
            continue
        d = dist_to(bx, xy)
        if d > radius_px:
            continue
        out.append({**h, "_dist_to_anchor": d})
    out.sort(key=lambda r: r["_dist_to_anchor"])
    return out[:top_k]


def _calc_hist_hsv(crop_bgr: np.ndarray, *, bins: int = 32) -> dict:
    """HSV per-channel histogram, normalized (sum=1 each)."""
    hsv = cv2.cvtColor(crop_bgr, cv2.COLOR_BGR2HSV)
    h_hist = cv2.calcHist([hsv], [0], None, [bins], [0, 180]).flatten()
    s_hist = cv2.calcHist([hsv], [1], None, [bins], [0, 256]).flatten()
    v_hist = cv2.calcHist([hsv], [2], None, [bins], [0, 256]).flatten()
    for hh in (h_hist, s_hist, v_hist):
        s = hh.sum()
        if s > 0:
            hh /= s
    return {
        "h_bins": [float(x) for x in h_hist],
        "s_bins": [float(x) for x in s_hist],
        "v_bins": [float(x) for x in v_hist],
    }


def _hist_intersect_arr(a: np.ndarray, b: np.ndarray) -> float:
    return float(np.minimum(a, b).sum())


def hist_intersection(crop_bgr: np.ndarray, registered_hist: dict | None) -> float:
    """HSV histogram intersection between candidate crop and registered top hold.

    Returns score in [0, 3] (sum of 3 channels each in [0,1]). Higher = more similar.
    Returns 0.0 if registered_hist is missing.
    """
    if registered_hist is None or crop_bgr.size == 0:
        return 0.0
    cand = _calc_hist_hsv(crop_bgr)
    score = 0.0
    for k in ("h_bins", "s_bins", "v_bins"):
        a = np.asarray(cand[k], dtype=np.float32)
        b = np.asarray(registered_hist.get(k, [0.0] * len(a)), dtype=np.float32)
        if a.shape != b.shape:
            continue
        score += _hist_intersect_arr(a, b)
    return float(score)


def _rankdata_min(values: np.ndarray) -> np.ndarray:
    """scipy.stats.rankdata(method='min') equivalent without scipy dep.

    1 = best (smallest value). Ties get the same rank; next rank skips.
    """
    n = len(values)
    if n == 0:
        return np.zeros(0, dtype=np.float32)
    order = np.argsort(values, kind="stable")
    ranks = np.empty(n, dtype=np.float32)
    i = 0
    while i < n:
        j = i
        # advance j over ties
        while j + 1 < n and values[order[j + 1]] == values[order[i]]:
            j += 1
        for k in range(i, j + 1):
            ranks[order[k]] = i + 1  # 'min' method
        i = j + 1
    return ranks


def find_top_hold_candidates_v3(
    image_bgr: np.ndarray,
    detected_stickers_in_frame: list[dict],
    problem_db_for_wall: list,
    *,
    radius_px: float = 200.0,
    top_k_per_sticker: int = 3,
    holds_cache: list[dict] | None = None,
    min_side: float = 16.0,
    exclude_iou: float = 0.5,
    apex_y: float | None = None,
    apex_y_slack_px: float = 350.0,
    frame_h: int | None = None,
) -> dict:
    """Multi-candidate top hold finder.

    For each detected sticker in this frame, enumerate top_k holds within radius.
    Take union (dedup: same hold shared across stickers → keep nearest sticker mapping).
    Tag candidates with `matched_problem_id` if (color, number) matches a registered
    problem on this wall (None otherwise).

    Multi-candidate strategy: find ALL candidate top holds across ALL stickers, not
    one problem first. Stage 6 picks the actually-grabbed candidate; Stage 7 decides
    the final problem from that candidate.

    Args:
        image_bgr: BGR frame for hold detection (unless holds_cache supplied).
        detected_stickers_in_frame: classify_stickers_per_frame output.
        problem_db_for_wall: list of ProblemEntry on this wall.
        radius_px: max distance from sticker center to hold center.
        top_k_per_sticker: max holds kept per sticker.
        holds_cache: optional pre-computed detect_holds output (skip re-detection).
        min_side: drop tiny (<min_side px) holds.
        exclude_iou: drop holds with IoU≥this vs any sticker bbox (sticker self-overlap).
        apex_y / apex_y_slack_px / frame_h: optional Y filter for stickers — only stickers
            within (apex_y + apex_y_slack_px) considered (filter low-on-wall sticker
            artifacts when climber is mid-wall). If apex_y is None or climber on mat
            (apex_y > frame_h*0.7), skip filter.

    Returns:
        {
            "candidates": [
                {
                    "bbox": [x0,y0,x1,y1],
                    "hold_idx": int,                       # hold index in detect_holds
                    "near_sticker_idx": int,               # idx in detected_stickers
                    "near_sticker_color": str,
                    "near_sticker_number": int | None,
                    "near_sticker_xy": [cx, cy],
                    "near_sticker_bbox": [...],
                    "dist_to_sticker_px": float,
                    "matched_problem_id": str | None,
                },
                ...
            ],
            "n_holds_total": int,
            "n_candidates": int,
            "n_stickers_considered": int,
            "rejected_no_sticker_match": int,   # candidates with matched_problem_id=None
        }
    """
    # Build (color, number) -> problem_id map from registered problems on this wall.
    sticker_to_problem: dict[tuple[str, int], str] = {}
    for p in problem_db_for_wall:
        try:
            key = (p.color, int(p.number))
            sticker_to_problem[key] = p.problem_id
        except Exception:
            continue

    # Detect holds (or use cache).
    if holds_cache is not None:
        holds = holds_cache
    else:
        holds = detect_holds(image_bgr)

    if not holds:
        return {
            "candidates": [],
            "n_holds_total": 0,
            "n_candidates": 0,
            "n_stickers_considered": 0,
            "rejected_no_sticker_match": 0,
        }

    # Optional apex filter for stickers (skip stickers very low on wall when
    # climber clearly mid-wall): same logic as anchor selection.
    eligible_stickers = list(detected_stickers_in_frame)
    if (apex_y is not None and frame_h is not None
            and apex_y < frame_h * 0.7):
        eligible_stickers = [
            s for s in eligible_stickers
            if s.get("cy") is not None and s["cy"] <= apex_y + apex_y_slack_px
        ]

    # Enumerate (sticker, hold) pairs within radius.
    # hold_idx → (best_dist, best_sticker_idx) for dedup
    best_for_hold: dict[int, tuple[float, int]] = {}
    for s_idx, st in enumerate(eligible_stickers):
        if st.get("cx") is None or st.get("cy") is None:
            continue
        sx = float(st["cx"])
        sy = float(st["cy"])
        sticker_bbox = st.get("bbox")
        # filter holds near this sticker
        for h_idx, h in enumerate(holds):
            bx = h["bbox"]
            if (bx[2] - bx[0]) < min_side or (bx[3] - bx[1]) < min_side:
                continue
            if sticker_bbox is not None and _bbox_iou(bx, sticker_bbox) >= exclude_iou:
                continue
            d = dist_to(bx, (sx, sy))
            if d > radius_px:
                continue
            # rank by distance to sticker
            cur = best_for_hold.get(h_idx)
            if cur is None or d < cur[0]:
                best_for_hold[h_idx] = (d, s_idx)

    # Apply per-sticker top_k cap: for each sticker, keep at most top_k_per_sticker
    # closest holds.
    sticker_holds: dict[int, list[tuple[int, float]]] = {}
    for h_idx, (d, s_idx) in best_for_hold.items():
        sticker_holds.setdefault(s_idx, []).append((h_idx, d))
    kept_pairs: list[tuple[int, int, float]] = []  # (hold_idx, sticker_idx, dist)
    for s_idx, lst in sticker_holds.items():
        lst.sort(key=lambda x: x[1])
        for h_idx, d in lst[:top_k_per_sticker]:
            kept_pairs.append((h_idx, s_idx, d))

    # Build candidate records
    candidates: list[dict] = []
    rejected_no_match = 0
    for h_idx, s_idx, d in kept_pairs:
        st = eligible_stickers[s_idx]
        col = st.get("color")
        num = st.get("number")
        problem_id: str | None = None
        if col is not None and num is not None:
            try:
                problem_id = sticker_to_problem.get((col, int(num)))
            except Exception:
                problem_id = None
        if problem_id is None:
            rejected_no_match += 1
        candidates.append({
            "bbox": list(holds[h_idx]["bbox"]),
            "hold_idx": int(h_idx),
            "near_sticker_idx": int(s_idx),
            "near_sticker_color": col,
            "near_sticker_number": int(num) if num is not None else None,
            "near_sticker_xy": [float(st.get("cx", 0)), float(st.get("cy", 0))],
            "near_sticker_bbox": st.get("bbox"),
            "dist_to_sticker_px": float(d),
            "matched_problem_id": problem_id,
        })

    # Sort: prioritize matched_problem_id != None, then by dist_to_sticker.
    candidates.sort(
        key=lambda c: (0 if c["matched_problem_id"] is not None else 1,
                       c["dist_to_sticker_px"])
    )

    return {
        "candidates": candidates,
        "n_holds_total": len(holds),
        "n_candidates": len(candidates),
        "n_stickers_considered": len(eligible_stickers),
        "rejected_no_sticker_match": rejected_no_match,
    }


def find_top_hold_v2(
    image_bgr: np.ndarray,
    problem: ProblemEntry,
    sticker_xy_in_frame: tuple[float, float] | None,
    hand_xy_optional: tuple[float, float] | None = None,
    *,
    radius_px: float = 200.0,
    top_k: int = 5,
    fallback_top_k: int = 10,
    sticker_bbox: list[float] | None = None,
    margin_threshold: float = 1.0,
) -> dict:
    """Sticker-anchor hard-gate top hold finder.

    [DEPRECATED — use find_top_hold_candidates_v3 for multi-candidate matching.
    Retained for backward compatibility / v2 legacy mode.]

    Args:
        image_bgr: frame in BGR.
        problem: ProblemEntry (v2 — uses registered_color_hist if present).
        sticker_xy_in_frame: (cx, cy) of the *target* sticker in this frame.
            If None, fall back to top-K holds by detection conf (no visual gate).
        hand_xy_optional: (x, y) average of left+right wrists. Used as light ranking signal.
        radius_px: hard gate radius around sticker.
        top_k: max candidates inside the gate.
        fallback_top_k: how many to keep in fallback (no sticker).
        sticker_bbox: bbox of the target sticker (to exclude self-overlap).
        margin_threshold: rank-gap below this → AMBIGUOUS.

    Returns:
        {
            'bbox': [x0,y0,x1,y1] | None,
            'status': 'CONFIRMED' | 'AMBIGUOUS' | 'NO_CANDIDATE',
            'top1_score': float | None,   # total_rank of winner (lower=better)
            'top2_score': float | None,
            'margin': float | None,
            'candidates': list[dict],     # debug detail per candidate
            'gate': 'sticker' | 'fallback_conf',
        }
    """
    holds = detect_holds(image_bgr)
    if not holds:
        return {
            "bbox": None, "status": "NO_CANDIDATE",
            "top1_score": None, "top2_score": None, "margin": None,
            "candidates": [], "gate": "none",
        }

    # === Hard gate: sticker neighborhood ===
    if sticker_xy_in_frame is not None:
        candidates = filter_holds_near_xy(
            holds, sticker_xy_in_frame,
            radius_px=radius_px, top_k=top_k,
            sticker_bbox=sticker_bbox,
        )
        gate = "sticker"
    else:
        # Fallback: top by detection conf; visual ranking still applies
        candidates = sorted(holds, key=lambda h: -h.get("conf", 0.0))[:fallback_top_k]
        gate = "fallback_conf"

    if not candidates:
        return {
            "bbox": None, "status": "NO_CANDIDATE",
            "top1_score": None, "top2_score": None, "margin": None,
            "candidates": [], "gate": gate,
        }

    # === Visual cosine via ResNet50 (rank, not absolute) ===
    embs = embed_holds(image_bgr, candidates)  # (N, 2048)
    if embs.shape[0] == 0:
        return {
            "bbox": None, "status": "NO_CANDIDATE",
            "top1_score": None, "top2_score": None, "margin": None,
            "candidates": [], "gate": gate,
        }
    visual_sims = embs @ problem.top_hold_embedding.astype(np.float32)
    visual_ranks = _rankdata_min(-visual_sims)  # higher sim = lower rank-number

    # === Spatial rank vs sticker (gate already applied; this just orders within) ===
    if sticker_xy_in_frame is not None:
        spatial_dists = np.array(
            [dist_to(c["bbox"], sticker_xy_in_frame) for c in candidates], dtype=np.float32
        )
        spatial_ranks = _rankdata_min(spatial_dists)
    else:
        spatial_ranks = np.zeros(len(candidates), dtype=np.float32)

    # === Color rank: HSV hist intersection vs registered top hold crop ===
    h_img, w_img = image_bgr.shape[:2]
    color_sims = np.zeros(len(candidates), dtype=np.float32)
    for i, c in enumerate(candidates):
        x1, y1, x2, y2 = [int(v) for v in c["bbox"]]
        x1 = max(0, x1); y1 = max(0, y1); x2 = min(w_img, x2); y2 = min(h_img, y2)
        if x2 - x1 < 4 or y2 - y1 < 4:
            color_sims[i] = 0.0
            continue
        crop = image_bgr[y1:y2, x1:x2]
        color_sims[i] = hist_intersection(crop, problem.registered_color_hist)
    color_ranks = _rankdata_min(-color_sims)

    # === Hand rank (optional) ===
    if hand_xy_optional is not None:
        hand_dists = np.array(
            [dist_to(c["bbox"], hand_xy_optional) for c in candidates], dtype=np.float32
        )
        hand_ranks = _rankdata_min(hand_dists)
    else:
        hand_ranks = np.zeros(len(candidates), dtype=np.float32)

    # === Aggregate (lower = better) ===
    total_ranks = visual_ranks + spatial_ranks + color_ranks + 0.5 * hand_ranks

    sorted_idx = np.argsort(total_ranks, kind="stable")
    top1 = int(sorted_idx[0])
    top2 = int(sorted_idx[1]) if len(sorted_idx) > 1 else None
    if top2 is not None:
        margin = float(total_ranks[top2] - total_ranks[top1])
    else:
        margin = float("inf")

    status = "CONFIRMED" if margin >= margin_threshold else "AMBIGUOUS"

    cand_records = []
    for i, c in enumerate(candidates):
        cand_records.append({
            "bbox": c["bbox"],
            "conf": float(c.get("conf", 0.0)),
            "dist_to_sticker": float(spatial_dists[i]) if sticker_xy_in_frame is not None else None,
            "dist_to_hand": float(hand_dists[i]) if hand_xy_optional is not None else None,
            "visual_sim": float(visual_sims[i]),
            "color_sim": float(color_sims[i]),
            "visual_rank": int(visual_ranks[i]),
            "spatial_rank": int(spatial_ranks[i]) if sticker_xy_in_frame is not None else None,
            "color_rank": int(color_ranks[i]),
            "hand_rank": int(hand_ranks[i]) if hand_xy_optional is not None else None,
            "total_rank": float(total_ranks[i]),
        })

    return {
        "bbox": candidates[top1]["bbox"],
        "status": status,
        "top1_score": float(total_ranks[top1]),
        "top2_score": float(total_ranks[top2]) if top2 is not None else None,
        "margin": margin,
        "candidates": cand_records,
        "gate": gate,
        "n_holds_in_frame": len(holds),
    }


def find_top_hold_in_frame(
    image_bgr: np.ndarray,
    problem: ProblemEntry,
    *,
    color_weight: float = 0.5,
    sim_weight: float = 0.5,
    color_threshold: float = 0.10,
) -> dict | None:
    """Return {bbox, sim, color_ratio, score, hold_id} or None if no candidate."""
    holds = detect_holds(image_bgr)
    if not holds:
        return None
    embs = embed_holds(image_bgr, holds)  # (N, 2048)
    if embs.shape[0] == 0:
        return None
    sims = embs @ problem.top_hold_embedding  # (N,)
    color_ratios = np.array(
        [_bbox_color_ratio(image_bgr, h["bbox"], problem.top_hold_color_hint) for h in holds],
        dtype=np.float32,
    )

    # Combined score; require some color hint to filter false positives
    eligible = color_ratios >= color_threshold
    if not eligible.any():
        # fallback: best-sim regardless of color
        best_idx = int(np.argmax(sims))
    else:
        scores = np.where(
            eligible,
            sim_weight * sims + color_weight * color_ratios,
            -np.inf,
        )
        best_idx = int(np.argmax(scores))

    return {
        "hold_id": int(holds[best_idx]["id"]),
        "bbox": holds[best_idx]["bbox"],
        "sim": float(sims[best_idx]),
        "color_ratio": float(color_ratios[best_idx]),
        "n_holds_in_frame": len(holds),
    }


def find_top_holds(frame_paths: list[Path], problem: ProblemEntry, *, every_n: int = 1) -> dict:
    """Run top-hold finding on every Nth frame. Returns {frame_id: result}."""
    out = {}
    for i, fp in enumerate(frame_paths):
        if i % every_n != 0:
            continue
        frame_id = int(fp.stem.split("_")[-1])
        img = imread_unicode(fp)
        r = find_top_hold_in_frame(img, problem)
        out[frame_id] = {"frame_path": str(fp), **(r or {"bbox": None, "sim": None, "color_ratio": None})}
    return out


def _point_in_bbox(pt: list[float] | None, bbox: list[float], margin: float = 25.0) -> bool:
    if pt is None or bbox is None:
        return False
    x, y = pt[0], pt[1]
    x1, y1, x2, y2 = bbox
    return (x1 - margin) <= x <= (x2 + margin) and (y1 - margin) <= y <= (y2 + margin)


def detect_match_window(
    hand_per_frame: dict[int, dict],
    top_hold_per_frame: dict[int, dict],
    *,
    fps: float,
    min_dwell_sec: float = 3.0,
    margin_px: float = 30.0,
) -> dict:
    """Find continuous frames where both wrists ∈ top_hold bbox; longest window = match.

    Returns:
        {
          "status": "SUCCESS" / "FAIL",
          "match_window_frame_ids": [start, end] or None,
          "match_window_sec": [start_sec, end_sec] or None,
          "dwell_sec": float,
          "min_dwell_required_sec": float,
          "per_frame_in": [{frame_id, both_in, left_in, right_in}],
          "body_apex_inside_window": bool,
        }
    """
    sorted_ids = sorted(hand_per_frame.keys())
    flags: list[tuple[int, bool, bool, bool]] = []
    for fid in sorted_ids:
        hr = hand_per_frame[fid]
        bbox = top_hold_per_frame.get(fid, {}).get("bbox")
        left_in = _point_in_bbox(hr.get("left_wrist"), bbox, margin_px) if bbox else False
        right_in = _point_in_bbox(hr.get("right_wrist"), bbox, margin_px) if bbox else False
        flags.append((fid, left_in and right_in, left_in, right_in))

    # Find longest continuous "both in" run
    best_start = -1
    best_end = -1
    best_len = 0
    cur_start = -1
    cur_len = 0
    for fid, both, _l, _r in flags:
        if both:
            if cur_len == 0:
                cur_start = fid
            cur_len += 1
            if cur_len > best_len:
                best_len = cur_len
                best_start = cur_start
                best_end = fid
        else:
            cur_len = 0
            cur_start = -1

    # Convert frame count → seconds; we're sampling at `fps` per the input
    dwell_sec = best_len / fps if best_len > 0 else 0.0

    # Sanity: body apex inside the window (climber 가 window 동안 최고점 부근에 있어야)
    apex_inside = False
    if best_len > 0:
        ys_in_win = [hand_per_frame[fid]["body_apex_y"] for fid in sorted_ids
                     if best_start <= fid <= best_end and hand_per_frame[fid]["body_apex_y"] is not None]
        ys_all = [hand_per_frame[fid]["body_apex_y"] for fid in sorted_ids
                  if hand_per_frame[fid]["body_apex_y"] is not None]
        if ys_in_win and ys_all:
            min_in = min(ys_in_win)
            min_all = min(ys_all)
            apex_inside = (min_in - min_all) <= 50.0  # apex within window ±50px of overall apex

    success = dwell_sec >= min_dwell_sec
    return {
        "status": "SUCCESS" if success else "FAIL",
        "match_window_frame_ids": [best_start, best_end] if best_len > 0 else None,
        "match_window_sec": [best_start / fps, best_end / fps] if best_len > 0 else None,
        "dwell_sec": float(dwell_sec),
        "dwell_frames": int(best_len),
        "min_dwell_required_sec": float(min_dwell_sec),
        "body_apex_inside_window": bool(apex_inside),
        "per_frame_in": [{"frame_id": fid, "both_in": b, "left_in": l, "right_in": r}
                         for (fid, b, l, r) in flags],
    }
