"""Contact state machine + Video-level status classifier.

Replaces the old "양손이 top hold bbox 안" boolean with:
  - per-frame: CONTACT / PROBABLE_CONTACT / AMBIGUOUS / FALSE
  - video-level: SUCCESS_VERIFIED / INSUFFICIENT_AFTER_TOP / FAIL_NO_TOP / AMBIGUOUS

Rationale (외부 비평 반영):
  * wrist 가 top hold bbox 밖에 있어도 손가락이 hold 에 닿을 수 있음
    → wrist↔hold_center 거리 + velocity decrease + body apex 를 종합 판정
  * 단순 dwell ≥ 1.5s = SUCCESS 는 위험. demo 영상이 매치 후 잘렸으면
    INSUFFICIENT_AFTER_TOP 로 분류해 production 에서 manual review.
"""

from __future__ import annotations

from enum import Enum
from typing import Any


class ContactState(str, Enum):
    CONTACT = "CONTACT"
    PROBABLE_CONTACT = "PROBABLE_CONTACT"
    AMBIGUOUS = "AMBIGUOUS"
    FALSE = "FALSE"


class VideoStatus(str, Enum):
    SUCCESS_VERIFIED = "SUCCESS_VERIFIED"
    INSUFFICIENT_AFTER_TOP = "INSUFFICIENT_AFTER_TOP"
    FAIL_NO_TOP = "FAIL_NO_TOP"
    AMBIGUOUS = "AMBIGUOUS"


# ============================================================
# Defaults
# ============================================================

DEFAULT_CONTACT_CONFIG: dict[str, Any] = {
    # distance threshold: clamp(D_BBOX_FACTOR * bbox_long_side, D_MIN_PX, D_MAX_PX)
    # bbox-edge distance (0 = wrist inside bbox); allows ~1x bbox short-side for hand
    # reaching from below + camera/bbox jitter.
    "D_MIN_PX": 60.0,
    "D_BBOX_FACTOR": 1.0,
    "D_MAX_PX": 120.0,
    # wrist velocity threshold (px/frame at sample_fps).
    # At 2fps, 60 px/frame ≈ 120 px/s — climber holding-still still wobbles a bit.
    "V_THRESHOLD": 60.0,
    # pose confidence threshold
    "SCORE_THRESHOLD": 0.30,
    # body apex must be in upper part of frame (climber actually high on wall)
    "APEX_UPPER_FRAC": 0.60,
    # anatomy: left wrist X 가 right wrist X 보다 너무 오른쪽에 있으면 reject
    "LEFT_RIGHT_MARGIN": 40.0,
    # apex-to-wrist sanity: wrist 가 apex 보다 이만큼 더 아래면 climbing pose 아님
    "APEX_TOL_PX": 200.0,
}

DEFAULT_VIDEO_CONFIG: dict[str, Any] = {
    "MIN_DWELL_SEC": 3.0,             # 표준 3초 (1.5초 데모 튜닝 폐기)
    "GAP_TOLERANCE_FRAMES": 2,        # AMBIGUOUS bridge 허용 (2fps 에서 1초)
    "AMBIGUOUS_FRAC_THRESHOLD": 0.5,  # frame 의 절반 이상 occlusion 이면 AMBIGUOUS
}


# ============================================================
# Helpers
# ============================================================

def _wrist_xy(wrist: list | tuple | None) -> tuple[float, float] | None:
    """Convert raw [x, y, score] tuple to (x, y), returning None if absent."""
    if wrist is None:
        return None
    return (float(wrist[0]), float(wrist[1]))


def _wrist_score(wrist: list | tuple | None) -> float:
    if wrist is None or len(wrist) < 3:
        return 0.0
    return float(wrist[2])


def _bbox_center(bbox: list[float] | None) -> tuple[float, float] | None:
    if bbox is None:
        return None
    x1, y1, x2, y2 = bbox
    return ((x1 + x2) / 2.0, (y1 + y2) / 2.0)


def _bbox_short_side(bbox: list[float] | None) -> float | None:
    if bbox is None:
        return None
    x1, y1, x2, y2 = bbox
    return float(min(x2 - x1, y2 - y1))


def _bbox_long_side(bbox: list[float] | None) -> float | None:
    if bbox is None:
        return None
    x1, y1, x2, y2 = bbox
    return float(max(x2 - x1, y2 - y1))


def _dist_to_bbox(pt: tuple[float, float] | None,
                  bbox: list[float] | None) -> float | None:
    """Closest-point distance from `pt` to bbox rectangle.

    0 if pt inside bbox, else perpendicular distance to nearest edge/corner.
    Better than center-distance for handhold matching (wrist often hangs below hold).
    """
    if pt is None or bbox is None:
        return None
    x1, y1, x2, y2 = bbox
    dx = max(x1 - pt[0], 0.0, pt[0] - x2)
    dy = max(y1 - pt[1], 0.0, pt[1] - y2)
    return (dx * dx + dy * dy) ** 0.5


def _euclid(a: tuple[float, float] | None, b: tuple[float, float] | None) -> float | None:
    if a is None or b is None:
        return None
    return ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) ** 0.5


def _velocity(curr: tuple[float, float] | None,
              prev: tuple[float, float] | None) -> float | None:
    """px/frame, None if either missing."""
    if curr is None or prev is None:
        return None
    return _euclid(curr, prev)


# ============================================================
# Anatomy / pose sanity
# ============================================================

def anatomy_check(left_xy: tuple[float, float] | None,
                  right_xy: tuple[float, float] | None,
                  margin: float) -> tuple[bool, str | None]:
    """Left wrist X must be < Right wrist X + margin (typical climbing facing wall).

    If one is None, returns (True, None) — anatomy not assessable, not a reject.
    """
    if left_xy is None or right_xy is None:
        return True, None
    if left_xy[0] > right_xy[0] + margin:
        return False, f"anatomy: L_x {left_xy[0]:.0f} > R_x {right_xy[0]:.0f}+{margin:.0f}"
    return True, None


def pose_sanity_check(left_xy: tuple[float, float] | None,
                      right_xy: tuple[float, float] | None,
                      apex_y: float | None,
                      apex_tol: float) -> tuple[bool, str | None]:
    """Wrist y ≤ apex_y + apex_tol  → climbing pose.

    If wrist below (y > apex+tol), wrist is dangling — not a top match.
    Returns (ok, reason_if_failed).
    """
    if apex_y is None:
        return True, None
    for label, w in (("L", left_xy), ("R", right_xy)):
        if w is None:
            continue
        if w[1] > apex_y + apex_tol:
            return False, f"{label}_y {w[1]:.0f} > apex+tol {apex_y + apex_tol:.0f}"
    return True, None


# ============================================================
# Core: per-frame contact classifier
# ============================================================

def classify_contact_state(
    left_wrist_xy: tuple[float, float] | None,
    right_wrist_xy: tuple[float, float] | None,
    left_score: float,
    right_score: float,
    top_hold_bbox: list[float] | None,
    body_apex_y: float | None,
    frame_height: int,
    *,
    prev_left_wrist_xy: tuple[float, float] | None = None,
    prev_right_wrist_xy: tuple[float, float] | None = None,
    config: dict | None = None,
) -> dict:
    """Per-frame contact state with reason."""
    cfg = {**DEFAULT_CONTACT_CONFIG, **(config or {})}
    score_thr = cfg["SCORE_THRESHOLD"]
    v_thr = cfg["V_THRESHOLD"]
    d_min = cfg["D_MIN_PX"]
    d_max = cfg.get("D_MAX_PX", 80.0)
    d_factor = cfg["D_BBOX_FACTOR"]
    apex_frac = cfg["APEX_UPPER_FRAC"]
    lr_margin = cfg["LEFT_RIGHT_MARGIN"]
    apex_tol = cfg["APEX_TOL_PX"]

    # ----- compute distance threshold from bbox -----
    # bbox-edge metric (0 = inside bbox); allow ~ short_side for hand reaching from below.
    long_side = _bbox_long_side(top_hold_bbox)
    if long_side is None:
        d_thr = d_min
    else:
        d_thr = max(d_min, min(d_max, d_factor * long_side))

    # ----- compute distances + velocities -----
    # Use bbox-edge distance, not center-distance: 0 if wrist inside bbox.
    l_dist = _dist_to_bbox(left_wrist_xy, top_hold_bbox)
    r_dist = _dist_to_bbox(right_wrist_xy, top_hold_bbox)
    l_vel = _velocity(left_wrist_xy, prev_left_wrist_xy)
    r_vel = _velocity(right_wrist_xy, prev_right_wrist_xy)

    # ----- AMBIGUOUS conditions -----
    no_bbox = top_hold_bbox is None
    l_visible = left_wrist_xy is not None and left_score >= score_thr
    r_visible = right_wrist_xy is not None and right_score >= score_thr
    if no_bbox or (not l_visible and not r_visible):
        reason = "no top hold bbox" if no_bbox else "both wrists missing/low-score"
        return {
            "state": ContactState.AMBIGUOUS.value,
            "reason": reason,
            "left_dist_to_top": l_dist,
            "right_dist_to_top": r_dist,
            "left_velocity": l_vel,
            "right_velocity": r_vel,
            "d_threshold": d_thr,
        }

    # ----- anatomy + pose sanity (only when both visible) -----
    if l_visible and r_visible:
        ok_anat, anat_reason = anatomy_check(left_wrist_xy, right_wrist_xy, lr_margin)
        if not ok_anat:
            return {
                "state": ContactState.FALSE.value,
                "reason": anat_reason,
                "left_dist_to_top": l_dist,
                "right_dist_to_top": r_dist,
                "left_velocity": l_vel,
                "right_velocity": r_vel,
                "d_threshold": d_thr,
            }
    ok_pose, pose_reason = pose_sanity_check(left_wrist_xy, right_wrist_xy, body_apex_y, apex_tol)
    if not ok_pose:
        return {
            "state": ContactState.FALSE.value,
            "reason": pose_reason,
            "left_dist_to_top": l_dist,
            "right_dist_to_top": r_dist,
            "left_velocity": l_vel,
            "right_velocity": r_vel,
            "d_threshold": d_thr,
        }

    # ----- body apex in upper part of frame (climber high on wall) -----
    apex_ok = (body_apex_y is None) or (body_apex_y / max(1, frame_height) <= apex_frac)
    # body_apex_y is the *smallest y* (top of climber). small/0 = high on wall.
    # ratio ≤ APEX_UPPER_FRAC means top of body is in upper N% of frame.

    # ----- Each side near top hold? -----
    # near_strong: dist < d_thr AND velocity acceptable → CONTACT
    # near_moving: dist < d_thr but velocity ≥ v_thr → PROBABLE_CONTACT (in transit to match)
    def side_status(dist: float | None, vel: float | None, visible: bool) -> str:
        # 'strong' | 'moving' | 'far' | 'occluded'
        if not visible or dist is None:
            return "occluded"
        if dist >= d_thr:
            return "far"
        if vel is not None and vel >= v_thr:
            return "moving"
        return "strong"

    l_status = side_status(l_dist, l_vel, l_visible)
    r_status = side_status(r_dist, r_vel, r_visible)

    # ----- CONTACT: both strong + apex high -----
    if l_status == "strong" and r_status == "strong" and apex_ok:
        return {
            "state": ContactState.CONTACT.value,
            "reason": f"both wrists near top (L={l_dist:.0f}px, R={r_dist:.0f}px, d_thr={d_thr:.0f})",
            "left_dist_to_top": l_dist,
            "right_dist_to_top": r_dist,
            "left_velocity": l_vel,
            "right_velocity": r_vel,
            "d_threshold": d_thr,
        }

    # ----- PROBABLE_CONTACT: -----
    # (a) one strong + other occluded
    # (b) both near (incl moving) — climber settling into match
    # (c) one strong + one moving — match in progress
    near_pair = {l_status, r_status}
    case_a = (l_status == "strong" and r_status == "occluded") or \
             (r_status == "strong" and l_status == "occluded")
    case_b = near_pair.issubset({"strong", "moving"}) and \
             ("strong" in near_pair or near_pair == {"moving"})
    case_c = near_pair == {"strong", "moving"}
    if (case_a or case_b or case_c) and apex_ok:
        bits = []
        if l_dist is not None:
            bits.append(f"L={l_dist:.0f}")
        if r_dist is not None:
            bits.append(f"R={r_dist:.0f}")
        return {
            "state": ContactState.PROBABLE_CONTACT.value,
            "reason": f"near top ({', '.join(bits)}, d_thr={d_thr:.0f}, "
                      f"L={l_status}/R={r_status})",
            "left_dist_to_top": l_dist,
            "right_dist_to_top": r_dist,
            "left_velocity": l_vel,
            "right_velocity": r_vel,
            "d_threshold": d_thr,
        }

    # ----- FALSE: visible but far/fast/low apex -----
    fail_bits = []
    if l_visible and l_dist is not None:
        fail_bits.append(f"L_dist {l_dist:.0f}/{d_thr:.0f}")
    if r_visible and r_dist is not None:
        fail_bits.append(f"R_dist {r_dist:.0f}/{d_thr:.0f}")
    if l_vel is not None and l_vel >= v_thr and l_status != "moving":
        fail_bits.append(f"L_vel {l_vel:.0f}≥{v_thr:.0f}")
    if r_vel is not None and r_vel >= v_thr and r_status != "moving":
        fail_bits.append(f"R_vel {r_vel:.0f}≥{v_thr:.0f}")
    if not apex_ok and body_apex_y is not None:
        fail_bits.append(f"apex_frac {body_apex_y/max(1,frame_height):.2f}>{apex_frac}")
    return {
        "state": ContactState.FALSE.value,
        "reason": "; ".join(fail_bits) or "not near top",
        "left_dist_to_top": l_dist,
        "right_dist_to_top": r_dist,
        "left_velocity": l_vel,
        "right_velocity": r_vel,
        "d_threshold": d_thr,
    }


# ============================================================
# Video-level status
# ============================================================

def _find_longest_match_run(states: list[str], gap_tolerance: int) -> tuple[int, int, int]:
    """Find longest run of (CONTACT|PROBABLE_CONTACT) allowing AMBIGUOUS gaps ≤ tolerance.
    FALSE breaks the run.
    Returns (start_idx, end_idx, contact_count_in_run).  Returns (-1, -1, 0) if none.
    """
    n = len(states)
    best = (-1, -1, 0)
    i = 0
    while i < n:
        if states[i] not in (ContactState.CONTACT.value, ContactState.PROBABLE_CONTACT.value):
            i += 1
            continue
        run_start = i
        run_end = i
        cnt = 1
        amb_run = 0
        j = i + 1
        while j < n:
            s = states[j]
            if s in (ContactState.CONTACT.value, ContactState.PROBABLE_CONTACT.value):
                run_end = j
                cnt += 1
                amb_run = 0
            elif s == ContactState.AMBIGUOUS.value:
                amb_run += 1
                if amb_run > gap_tolerance:
                    break
            else:  # FALSE
                break
            j += 1
        if cnt > best[2]:
            best = (run_start, run_end, cnt)
        i = j if j > i else i + 1
    return best


def classify_video_status(
    per_frame_states: list[dict],   # ordered by frame_id; each dict has frame_id, state
    video_duration_sec: float,
    fps_preview: float = 2.0,
    config: dict | None = None,
) -> dict:
    """Aggregate per-frame contact states into a video-level status."""
    cfg = {**DEFAULT_VIDEO_CONFIG, **(config or {})}
    min_dwell = cfg["MIN_DWELL_SEC"]
    gap_tol = cfg["GAP_TOLERANCE_FRAMES"]
    amb_frac_thr = cfg["AMBIGUOUS_FRAC_THRESHOLD"]

    n = len(per_frame_states)
    states = [pf["state"] for pf in per_frame_states]
    frame_ids = [pf["frame_id"] for pf in per_frame_states]

    contact_count = sum(1 for s in states if s == ContactState.CONTACT.value)
    probable_count = sum(1 for s in states if s == ContactState.PROBABLE_CONTACT.value)
    ambiguous_count = sum(1 for s in states if s == ContactState.AMBIGUOUS.value)
    false_count = sum(1 for s in states if s == ContactState.FALSE.value)

    # ----- AMBIGUOUS (occlusion 심함) -----
    if n > 0 and (ambiguous_count / n) >= amb_frac_thr:
        return {
            "status_internal": VideoStatus.AMBIGUOUS.value,
            "status_external": "AMBIGUOUS",
            "dwell_sec": 0.0,
            "match_window": None,
            "contact_count": contact_count,
            "probable_count": probable_count,
            "ambiguous_count": ambiguous_count,
            "false_count": false_count,
            "reason": f"AMBIGUOUS frame {ambiguous_count}/{n} ({ambiguous_count/n:.0%}) ≥ {amb_frac_thr:.0%}, occlusion 심함",
        }

    # ----- find longest match run -----
    si, ei, run_cnt = _find_longest_match_run(states, gap_tol)
    if run_cnt == 0:
        return {
            "status_internal": VideoStatus.FAIL_NO_TOP.value,
            "status_external": "FAIL",
            "dwell_sec": 0.0,
            "match_window": None,
            "contact_count": contact_count,
            "probable_count": probable_count,
            "ambiguous_count": ambiguous_count,
            "false_count": false_count,
            "reason": "top hold contact 없음, climber 가 끝까지 reach X",
        }

    # window length in frames (incl bridged AMBIGUOUS gaps)
    win_len_frames = (ei - si) + 1
    dwell_sec = win_len_frames / fps_preview
    start_fid = frame_ids[si]
    end_fid = frame_ids[ei]

    # ----- SUCCESS_VERIFIED -----
    if dwell_sec >= min_dwell:
        return {
            "status_internal": VideoStatus.SUCCESS_VERIFIED.value,
            "status_external": "SUCCESS",
            "dwell_sec": float(dwell_sec),
            "match_window": [start_fid, end_fid],
            "contact_count": contact_count,
            "probable_count": probable_count,
            "ambiguous_count": ambiguous_count,
            "false_count": false_count,
            "reason": f"양손 매치 {dwell_sec:.1f}s (frame {start_fid}-{end_fid}, contact={run_cnt})",
        }

    # ----- INSUFFICIENT_AFTER_TOP: 마지막 frame 이 contact 상태로 끝남 -----
    last_state = states[-1] if states else None
    if last_state in (ContactState.CONTACT.value, ContactState.PROBABLE_CONTACT.value):
        return {
            "status_internal": VideoStatus.INSUFFICIENT_AFTER_TOP.value,
            "status_external": "AMBIGUOUS",
            "dwell_sec": float(dwell_sec),
            "match_window": [start_fid, end_fid],
            "contact_count": contact_count,
            "probable_count": probable_count,
            "ambiguous_count": ambiguous_count,
            "false_count": false_count,
            "reason": f"top hold contact 시작 후 {dwell_sec:.1f}s 만에 영상 종료 (dwell < {min_dwell}s)",
        }

    # ----- FAIL_NO_TOP: contact 시도 했지만 dwell 부족하고 영상은 그 후 계속됨 -----
    return {
        "status_internal": VideoStatus.FAIL_NO_TOP.value,
        "status_external": "FAIL",
        "dwell_sec": float(dwell_sec),
        "match_window": [start_fid, end_fid],
        "contact_count": contact_count,
        "probable_count": probable_count,
        "ambiguous_count": ambiguous_count,
        "false_count": false_count,
        "reason": f"양손 reach 시도 했지만 dwell {dwell_sec:.1f}s < {min_dwell}s, 매치 X",
    }


# ============================================================
# multi-candidate (per-frame contact + cross-frame cluster)
# ============================================================

def classify_contact_state_multi(
    left_wrist_xy: tuple[float, float] | None,
    right_wrist_xy: tuple[float, float] | None,
    left_score: float,
    right_score: float,
    candidates: list[dict],
    body_apex_y: float | None,
    frame_height: int,
    *,
    prev_left_wrist_xy: tuple[float, float] | None = None,
    prev_right_wrist_xy: tuple[float, float] | None = None,
    config: dict | None = None,
) -> dict:
    """Per-frame contact for multiple candidate top holds.

    For each candidate hold (from find_top_hold_candidates_v3), call
    classify_contact_state(...). Return the best candidate (by state priority,
    then by avg wrist distance).

    Args:
        candidates: list of {"bbox": [...], "near_sticker_*": ..., "matched_problem_id": ...}.

    Returns:
        {
            "matched_candidate_idx": int | None,    # None if no candidate
            "matched_state": "CONTACT" | "PROBABLE_CONTACT" | "AMBIGUOUS" | "FALSE",
            "per_candidate_states": [
                {"candidate_idx": 0, "state": "...", "left_dist": float, "right_dist": float,
                 "reason": str, "d_threshold": float},
                ...
            ],
            "any_contact": bool,
            "left_wrist_xy": [...] | None,
            "right_wrist_xy": [...] | None,
            "body_apex_y": float | None,
        }
    """
    if not candidates:
        # No candidates → AMBIGUOUS for this frame (no top hold to match).
        return {
            "matched_candidate_idx": None,
            "matched_state": ContactState.AMBIGUOUS.value,
            "per_candidate_states": [],
            "any_contact": False,
            "left_wrist_xy": list(left_wrist_xy) if left_wrist_xy is not None else None,
            "right_wrist_xy": list(right_wrist_xy) if right_wrist_xy is not None else None,
            "body_apex_y": body_apex_y,
            "reason": "no candidates this frame",
        }

    state_priority = {
        ContactState.CONTACT.value: 0,
        ContactState.PROBABLE_CONTACT.value: 1,
        ContactState.AMBIGUOUS.value: 2,
        ContactState.FALSE.value: 3,
    }
    per_candidate: list[dict] = []
    for c_idx, cand in enumerate(candidates):
        cls = classify_contact_state(
            left_wrist_xy, right_wrist_xy, left_score, right_score,
            cand["bbox"], body_apex_y, frame_height,
            prev_left_wrist_xy=prev_left_wrist_xy,
            prev_right_wrist_xy=prev_right_wrist_xy,
            config=config,
        )
        per_candidate.append({
            "candidate_idx": c_idx,
            "state": cls["state"],
            "left_dist": cls.get("left_dist_to_top"),
            "right_dist": cls.get("right_dist_to_top"),
            "reason": cls.get("reason"),
            "d_threshold": cls.get("d_threshold"),
        })

    # Pick best: lowest priority value, then lowest avg wrist dist.
    def _rank_key(item: dict) -> tuple:
        prio = state_priority.get(item["state"], 99)
        l = item.get("left_dist")
        r = item.get("right_dist")
        dists = [d for d in (l, r) if d is not None]
        avg_d = sum(dists) / len(dists) if dists else float("inf")
        return (prio, avg_d)

    best = min(per_candidate, key=_rank_key)
    matched_idx = best["candidate_idx"]
    matched_state = best["state"]

    # any_contact = at least one candidate is CONTACT or PROBABLE_CONTACT.
    any_contact = any(
        x["state"] in (ContactState.CONTACT.value, ContactState.PROBABLE_CONTACT.value)
        for x in per_candidate
    )
    return {
        "matched_candidate_idx": int(matched_idx),
        "matched_state": matched_state,
        "per_candidate_states": per_candidate,
        "any_contact": bool(any_contact),
        "left_wrist_xy": list(left_wrist_xy) if left_wrist_xy is not None else None,
        "right_wrist_xy": list(right_wrist_xy) if right_wrist_xy is not None else None,
        "body_apex_y": body_apex_y,
    }


def _bbox_iou_simple(a: list[float], b: list[float]) -> float:
    """IoU helper for bbox clustering."""
    ax1, ay1, ax2, ay2 = a
    bx1, by1, bx2, by2 = b
    ix1 = max(ax1, bx1); iy1 = max(ay1, by1)
    ix2 = min(ax2, bx2); iy2 = min(ay2, by2)
    iw = max(0.0, ix2 - ix1); ih = max(0.0, iy2 - iy1)
    inter = iw * ih
    a_area = max(0.0, ax2 - ax1) * max(0.0, ay2 - ay1)
    b_area = max(0.0, bx2 - bx1) * max(0.0, by2 - by1)
    union = a_area + b_area - inter
    if union <= 0:
        return 0.0
    return float(inter / union)


def cluster_candidates_across_frames(
    per_frame_candidates: list[list[dict]],
    *,
    iou_threshold: float = 0.5,
) -> list[dict]:
    """Greedy bbox clustering across frames.

    Args:
        per_frame_candidates: list (per frame) of candidate-list (each a dict with bbox).

    Returns:
        list of clusters, each:
          {
            "cluster_id": int,
            "n_frames_seen": int,
            "avg_bbox": [x0,y0,x1,y1],            # mean across instances
            "last_bbox": [...],
            "near_sticker_color": str | None,     # most common
            "near_sticker_number": int | None,    # most common
            "matched_problem_id": str | None,     # most common (non-None)
            "instances": [
                {"frame_local_idx": int, "frame_in_frame_cand_idx": int, "bbox": [...]},
                ...
            ],
          }
        And a parallel mapping (returned via 2nd value): per_frame_to_cluster
            list[list[int]] same shape as per_frame_candidates → cluster_id.
    """
    clusters: list[dict] = []
    per_frame_to_cluster: list[list[int]] = []
    for frame_local_idx, cands in enumerate(per_frame_candidates):
        per_frame_local: list[int] = []
        for c_idx, cand in enumerate(cands):
            bbox = cand.get("bbox")
            if bbox is None:
                per_frame_local.append(-1)
                continue
            # find best matching cluster
            best_cid = -1
            best_iou = 0.0
            for cluster in clusters:
                iou = _bbox_iou_simple(bbox, cluster["last_bbox"])
                if iou > best_iou:
                    best_iou = iou
                    best_cid = cluster["cluster_id"]
            if best_iou >= iou_threshold and best_cid >= 0:
                # Add to existing cluster
                cl = clusters[best_cid]
                cl["instances"].append({
                    "frame_local_idx": frame_local_idx,
                    "in_frame_cand_idx": c_idx,
                    "bbox": list(bbox),
                    "near_sticker_color": cand.get("near_sticker_color"),
                    "near_sticker_number": cand.get("near_sticker_number"),
                    "matched_problem_id": cand.get("matched_problem_id"),
                    "near_sticker_xy": cand.get("near_sticker_xy"),
                    "dist_to_sticker_px": cand.get("dist_to_sticker_px"),
                })
                cl["last_bbox"] = list(bbox)
                cl["n_frames_seen"] = len({inst["frame_local_idx"] for inst in cl["instances"]})
                per_frame_local.append(best_cid)
            else:
                # New cluster
                cid = len(clusters)
                clusters.append({
                    "cluster_id": cid,
                    "last_bbox": list(bbox),
                    "n_frames_seen": 1,
                    "instances": [{
                        "frame_local_idx": frame_local_idx,
                        "in_frame_cand_idx": c_idx,
                        "bbox": list(bbox),
                        "near_sticker_color": cand.get("near_sticker_color"),
                        "near_sticker_number": cand.get("near_sticker_number"),
                        "matched_problem_id": cand.get("matched_problem_id"),
                        "near_sticker_xy": cand.get("near_sticker_xy"),
                        "dist_to_sticker_px": cand.get("dist_to_sticker_px"),
                    }],
                })
                per_frame_local.append(cid)
        per_frame_to_cluster.append(per_frame_local)

    # Compute avg_bbox + most-common metadata per cluster.
    for cl in clusters:
        bxs = [inst["bbox"] for inst in cl["instances"]]
        n = len(bxs)
        if n > 0:
            avg = [sum(b[i] for b in bxs) / n for i in range(4)]
            cl["avg_bbox"] = avg
        # most common color/number/problem_id (ignore None for problem_id).
        from collections import Counter
        col_cnt = Counter(inst["near_sticker_color"] for inst in cl["instances"]
                          if inst.get("near_sticker_color") is not None)
        num_cnt = Counter(inst["near_sticker_number"] for inst in cl["instances"]
                          if inst.get("near_sticker_number") is not None)
        pid_cnt = Counter(inst["matched_problem_id"] for inst in cl["instances"]
                          if inst.get("matched_problem_id") is not None)
        cl["near_sticker_color"] = col_cnt.most_common(1)[0][0] if col_cnt else None
        cl["near_sticker_number"] = (num_cnt.most_common(1)[0][0] if num_cnt else None)
        cl["matched_problem_id"] = pid_cnt.most_common(1)[0][0] if pid_cnt else None

    return [{**c} for c in clusters], per_frame_to_cluster  # type: ignore[return-value]


def classify_video_status_multi(
    per_frame_multi_states: list[dict],
    video_duration_sec: float,
    fps_preview: float = 2.0,
    config: dict | None = None,
) -> dict:
    """Multi-candidate video status: per-cluster longest-dwell, pick longest.

    Args:
        per_frame_multi_states: ordered list (by frame_id), each:
            {
                "frame_id": int,
                "matched_candidate_idx": int | None,
                "matched_state": str,
                "per_candidate_states": [{"candidate_idx": i, "state": "..."}, ...],
                "candidates_at_frame": [...]  # the candidates list (find_top_hold_candidates_v3)
            }

    Returns:
        {
          "status_external": "SUCCESS" | "FAIL" | "AMBIGUOUS",
          "status_internal": "SUCCESS_VERIFIED" | "FAIL_NO_TOP" | "INSUFFICIENT_AFTER_TOP" | "AMBIGUOUS",
          "matched_hold": {
              "cluster_id": int, "bbox": [...], "near_sticker_color": str,
              "near_sticker_number": int, "matched_problem_id": str | None,
              "dwell_sec": float, "match_window": [start_fid, end_fid],
              "n_contact": int, "n_probable": int,
          } | None,
          "all_candidate_dwells": [
              {"cluster_id": int, "near_sticker_color": str, "near_sticker_number": int,
               "matched_problem_id": str | None, "max_dwell_sec": float,
               "match_window": [...], "n_contact": int, "n_probable": int},
              ...
          ],
          "reason": str,
          "counts": {"contact_count": int, "probable_count": int,
                     "ambiguous_count": int, "false_count": int},
        }
    """
    cfg = {**DEFAULT_VIDEO_CONFIG, **(config or {})}
    # Override DEFAULT_VIDEO_CONFIG MIN_DWELL_SEC=3.0 → 2.0 unless caller specifies.
    if config is None or "MIN_DWELL_SEC" not in config:
        cfg["MIN_DWELL_SEC"] = 2.0
    min_dwell = cfg["MIN_DWELL_SEC"]
    gap_tol = cfg["GAP_TOLERANCE_FRAMES"]

    n = len(per_frame_multi_states)
    if n == 0:
        return {
            "status_external": "FAIL",
            "status_internal": VideoStatus.FAIL_NO_TOP.value,
            "matched_hold": None,
            "all_candidate_dwells": [],
            "reason": "no frames",
            "counts": {"contact_count": 0, "probable_count": 0,
                       "ambiguous_count": 0, "false_count": 0},
        }

    frame_ids = [pf["frame_id"] for pf in per_frame_multi_states]

    # Step 1: cluster candidates across frames by bbox IoU.
    per_frame_candidates_lists = [
        pf.get("candidates_at_frame", []) for pf in per_frame_multi_states
    ]
    clusters, per_frame_to_cluster = cluster_candidates_across_frames(
        per_frame_candidates_lists, iou_threshold=0.5,
    )

    # Step 2: per-cluster, build a frame-aligned state sequence.
    # state[fid_idx] = state at this frame for THIS cluster.
    # Logic: if frame's matched_candidate_idx maps to this cluster → use matched_state.
    #        else → look at per_candidate_states for the candidate IN this cluster (if any).
    #        if no candidate in this cluster this frame → AMBIGUOUS (occlusion/no detection).
    cluster_runs: list[dict] = []
    for cl in clusters:
        cl_id = cl["cluster_id"]
        # Build per-frame states for THIS cluster.
        states: list[str] = []
        for f_idx, pf in enumerate(per_frame_multi_states):
            cand_to_cluster = per_frame_to_cluster[f_idx]
            # Find which in-frame cand_idx (if any) belongs to this cluster.
            local_indices_in_cluster = [i for i, cid in enumerate(cand_to_cluster) if cid == cl_id]
            if not local_indices_in_cluster:
                states.append(ContactState.AMBIGUOUS.value)
                continue
            # If matched_candidate_idx is one of them → use matched_state.
            matched_idx = pf.get("matched_candidate_idx")
            if matched_idx is not None and matched_idx in local_indices_in_cluster:
                states.append(pf.get("matched_state", ContactState.AMBIGUOUS.value))
                continue
            # Else: take the BEST state across in-cluster candidates from per_candidate_states.
            per_c = pf.get("per_candidate_states", [])
            best = ContactState.FALSE.value
            best_prio = 99
            prio_map = {
                ContactState.CONTACT.value: 0,
                ContactState.PROBABLE_CONTACT.value: 1,
                ContactState.AMBIGUOUS.value: 2,
                ContactState.FALSE.value: 3,
            }
            for li in local_indices_in_cluster:
                for pcs in per_c:
                    if pcs.get("candidate_idx") == li:
                        st = pcs.get("state", ContactState.FALSE.value)
                        p = prio_map.get(st, 99)
                        if p < best_prio:
                            best_prio = p
                            best = st
                        break
            states.append(best)

        # longest run
        si, ei, run_cnt = _find_longest_match_run(states, gap_tol)
        if run_cnt == 0:
            cluster_runs.append({
                "cluster_id": cl_id,
                "max_dwell_sec": 0.0,
                "match_window": None,
                "n_contact": 0,
                "n_probable": 0,
                "n_frames_visible": cl.get("n_frames_seen", 0),
                "near_sticker_color": cl.get("near_sticker_color"),
                "near_sticker_number": cl.get("near_sticker_number"),
                "matched_problem_id": cl.get("matched_problem_id"),
                "avg_bbox": cl.get("avg_bbox"),
                "last_bbox": cl.get("last_bbox"),
                "states": states,
            })
            continue
        # span includes bridged AMBIGUOUS gaps
        win_len_frames = (ei - si) + 1
        dwell_sec = win_len_frames / fps_preview
        n_contact = sum(1 for s in states[si:ei + 1] if s == ContactState.CONTACT.value)
        n_probable = sum(1 for s in states[si:ei + 1] if s == ContactState.PROBABLE_CONTACT.value)
        cluster_runs.append({
            "cluster_id": cl_id,
            "max_dwell_sec": float(dwell_sec),
            "match_window": [int(frame_ids[si]), int(frame_ids[ei])],
            "n_contact": int(n_contact),
            "n_probable": int(n_probable),
            "n_frames_visible": cl.get("n_frames_seen", 0),
            "near_sticker_color": cl.get("near_sticker_color"),
            "near_sticker_number": cl.get("near_sticker_number"),
            "matched_problem_id": cl.get("matched_problem_id"),
            "avg_bbox": cl.get("avg_bbox"),
            "last_bbox": cl.get("last_bbox"),
            "states": states,
        })

    # Step 3: pick best cluster.
    cluster_runs.sort(key=lambda r: -r["max_dwell_sec"])
    best = cluster_runs[0] if cluster_runs else None

    # Aggregate counts (across the BEST cluster).
    if best is not None and "states" in best:
        states = best["states"]
        contact_count = sum(1 for s in states if s == ContactState.CONTACT.value)
        probable_count = sum(1 for s in states if s == ContactState.PROBABLE_CONTACT.value)
        ambiguous_count = sum(1 for s in states if s == ContactState.AMBIGUOUS.value)
        false_count = sum(1 for s in states if s == ContactState.FALSE.value)
    else:
        contact_count = probable_count = ambiguous_count = false_count = 0

    # Build "all_candidate_dwells" without inner state list (compact).
    all_dwells = [
        {k: v for k, v in r.items() if k != "states"}
        for r in cluster_runs
    ]

    # Decide status.
    if best is None or best["max_dwell_sec"] < min_dwell:
        # No cluster reached dwell.
        # FAIL_NO_TOP (any contact attempt) or AMBIGUOUS or INSUFFICIENT.
        if best is None or (best["n_contact"] == 0 and best["n_probable"] == 0):
            return {
                "status_external": "FAIL",
                "status_internal": VideoStatus.FAIL_NO_TOP.value,
                "matched_hold": None,
                "all_candidate_dwells": all_dwells,
                "reason": "no candidate reached top hold",
                "counts": {"contact_count": contact_count, "probable_count": probable_count,
                           "ambiguous_count": ambiguous_count, "false_count": false_count},
            }
        # Some contact attempts but dwell short.
        # Check last frame state in best cluster — if last is CONTACT/PROBABLE → INSUFFICIENT.
        last_state = best["states"][-1] if best.get("states") else None
        if last_state in (ContactState.CONTACT.value, ContactState.PROBABLE_CONTACT.value):
            return {
                "status_external": "AMBIGUOUS",
                "status_internal": VideoStatus.INSUFFICIENT_AFTER_TOP.value,
                "matched_hold": {
                    "cluster_id": best["cluster_id"],
                    "bbox": best["avg_bbox"] or best["last_bbox"],
                    "near_sticker_color": best["near_sticker_color"],
                    "near_sticker_number": best["near_sticker_number"],
                    "matched_problem_id": best["matched_problem_id"],
                    "dwell_sec": best["max_dwell_sec"],
                    "match_window": best["match_window"],
                    "n_contact": best["n_contact"],
                    "n_probable": best["n_probable"],
                },
                "all_candidate_dwells": all_dwells,
                "reason": (f"top hold contact 시작 후 {best['max_dwell_sec']:.1f}s 만에 영상 종료 "
                           f"(dwell < {min_dwell}s)"),
                "counts": {"contact_count": contact_count, "probable_count": probable_count,
                           "ambiguous_count": ambiguous_count, "false_count": false_count},
            }
        return {
            "status_external": "FAIL",
            "status_internal": VideoStatus.FAIL_NO_TOP.value,
            "matched_hold": None,
            "all_candidate_dwells": all_dwells,
            "reason": (f"양손 reach 시도 했지만 best dwell {best['max_dwell_sec']:.1f}s "
                       f"< {min_dwell}s"),
            "counts": {"contact_count": contact_count, "probable_count": probable_count,
                       "ambiguous_count": ambiguous_count, "false_count": false_count},
        }

    # SUCCESS
    return {
        "status_external": "SUCCESS",
        "status_internal": VideoStatus.SUCCESS_VERIFIED.value,
        "matched_hold": {
            "cluster_id": best["cluster_id"],
            "bbox": best["avg_bbox"] or best["last_bbox"],
            "near_sticker_color": best["near_sticker_color"],
            "near_sticker_number": best["near_sticker_number"],
            "matched_problem_id": best["matched_problem_id"],
            "dwell_sec": best["max_dwell_sec"],
            "match_window": best["match_window"],
            "n_contact": best["n_contact"],
            "n_probable": best["n_probable"],
        },
        "all_candidate_dwells": all_dwells,
        "reason": (f"양손 매치 {best['max_dwell_sec']:.1f}s "
                   f"on cluster {best['cluster_id']} "
                   f"(sticker={best['near_sticker_color']}:{best['near_sticker_number']}, "
                   f"problem={best['matched_problem_id']})"),
        "counts": {"contact_count": contact_count, "probable_count": probable_count,
                   "ambiguous_count": ambiguous_count, "false_count": false_count},
    }


# ============================================================
# Convenience: run on a result.json dict
# ============================================================

def run_pipeline_on_result(result: dict,
                           contact_config: dict | None = None,
                           video_config: dict | None = None) -> dict:
    """Apply contact classification to all frames in result.json structure.

    Reads:
      result['hand_tracking']['per_frame'][frame_id_str]
      result['top_hold']['expanded'][frame_id_str]
      result['video_meta']['height']
      result['video_meta']['duration_sec']
      result['sample_fps']

    Returns dict with per_frame_states + video_status.
    """
    hand_pf = result.get("hand_tracking", {}).get("per_frame", {})
    th_exp = result.get("top_hold", {}).get("expanded", {}) or {}
    frame_h = int(result.get("video_meta", {}).get("height", 1920))
    duration = float(result.get("video_meta", {}).get("duration_sec", 0.0))
    fps_preview = float(result.get("sample_fps", 2.0))

    sorted_ids = sorted(int(k) for k in hand_pf.keys())
    per_frame_out: list[dict] = []
    prev_l: tuple[float, float] | None = None
    prev_r: tuple[float, float] | None = None

    for fid in sorted_ids:
        hr = hand_pf[str(fid)]
        bbox_entry = th_exp.get(str(fid)) or {}
        bbox = bbox_entry.get("bbox")

        L = hr.get("left_wrist")
        R = hr.get("right_wrist")
        L_xy = _wrist_xy(L)
        R_xy = _wrist_xy(R)
        L_score = _wrist_score(L)
        R_score = _wrist_score(R)
        apex_y = hr.get("body_apex_y")

        cls = classify_contact_state(
            L_xy, R_xy, L_score, R_score, bbox, apex_y, frame_h,
            prev_left_wrist_xy=prev_l,
            prev_right_wrist_xy=prev_r,
            config=contact_config,
        )
        cls["frame_id"] = fid
        cls["bbox"] = bbox
        cls["apex_y"] = apex_y
        per_frame_out.append(cls)

        prev_l = L_xy if L_xy is not None else prev_l
        prev_r = R_xy if R_xy is not None else prev_r

    video_status = classify_video_status(
        per_frame_out, duration, fps_preview=fps_preview, config=video_config,
    )
    return {
        "per_frame_states": per_frame_out,
        "video_status": video_status,
        "fps_preview": fps_preview,
        "video_duration_sec": duration,
    }
