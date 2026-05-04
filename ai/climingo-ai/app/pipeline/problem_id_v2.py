"""
Problem ID disambiguation v2 — distance-weighted proximity vote + INSUFFICIENT 강화.

기존 `_select_target_problem_v2` (orchestrator.py) 의 hand-proximity vote 는 1등 sticker 만
1 표 → 거리 정보 무시 + 모든 frame 동등 가중치. 결과: video2 (정면 FAIL, 매치 X) 에서
손이 oscillate → random vote → purple:8 우승 (오답 — 정답 blue:5).

이 모듈은:
1. distance-weighted vote: weight = max(0.1, 1 - dist / max_dist)
2. 모든 sticker 후보 vote (1등만 X) — 거리에 따라 분산 가중
3. match phase only filter (contact_states 가 제공되면 CONTACT/PROBABLE frame 만 사용)
4. INSUFFICIENT 분기: 매치 X 영상 (CONTACT 0) 에서 problem_id confidence "low" 표시
"""
from __future__ import annotations

import math
from collections import defaultdict


def hand_proximity_vote_weighted(
    sticker_per_frame: list[list[dict]],
    sticker_frame_ids: list[int],
    hand_per_frame: dict[int, dict],
    by_pair: dict[tuple[str, int], object],
    *,
    max_dist_px: float = 400.0,
    apex_min: float | None = None,
    apex_slack_px: float = 200.0,
    contact_states_per_fid: dict[int, str] | None = None,
    use_match_phase_only: bool = True,
) -> dict:
    """Distance-weighted proximity vote.

    Returns {
        "votes_weighted": {"blue:5": 3.2, "purple:8": 1.4, ...},
        "votes_count": {"blue:5": 5, "purple:8": 3, ...},  # raw count for comparison
        "n_voting_frames": int,
        "n_match_phase_frames": int,                          # CONTACT/PROBABLE 만
        "per_frame_choices": list[dict],
        "best_weighted": [color, number] | None,
        "best_count": [color, number] | None,
        "match_phase_used": bool,
        "warning": str | None,                                # INSUFFICIENT 등
    }
    """
    weighted: dict[str, float] = defaultdict(float)
    counted: dict[str, int] = defaultdict(int)
    per_frame_choices: list[dict] = []
    n_match_phase = 0

    # match phase frames (CONTACT|PROBABLE_CONTACT)
    match_phase_fids: set[int] = set()
    if contact_states_per_fid is not None:
        match_phase_fids = {
            fid for fid, st in contact_states_per_fid.items()
            if st in {"CONTACT", "PROBABLE_CONTACT"}
        }
    has_match_phase = len(match_phase_fids) > 0

    for stickers, fid in zip(sticker_per_frame, sticker_frame_ids):
        # match phase filter
        in_match_phase = fid in match_phase_fids
        if use_match_phase_only and has_match_phase and not in_match_phase:
            per_frame_choices.append({"frame_id": fid, "skip": "not_match_phase"})
            continue
        if in_match_phase:
            n_match_phase += 1
        hr = hand_per_frame.get(fid)
        if hr is None:
            per_frame_choices.append({"frame_id": fid, "skip": "no_hand"})
            continue
        L = hr.get("left_wrist")
        R = hr.get("right_wrist")
        pts = []
        if L is not None:
            pts.append((float(L[0]), float(L[1])))
        if R is not None:
            pts.append((float(R[0]), float(R[1])))
        if not pts:
            per_frame_choices.append({"frame_id": fid, "skip": "no_hand_visible"})
            continue
        hand_xy = (sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts))

        # filter by upper area + registered problems
        eligible = []
        for s in stickers:
            if s.get("number") is None:
                continue
            key_pair = (s["color"], int(s["number"]))
            if key_pair not in by_pair:
                continue
            if apex_min is not None and s.get("cy") is not None:
                if s["cy"] > apex_min + apex_slack_px:
                    continue
            d = math.hypot(s["cx"] - hand_xy[0], s["cy"] - hand_xy[1])
            if d > max_dist_px:
                continue
            eligible.append({**s, "dist_px": d, "key": f"{s['color']}:{int(s['number'])}"})

        if not eligible:
            per_frame_choices.append({"frame_id": fid, "skip": "no_eligible_sticker"})
            continue

        # weight EACH eligible (not just nearest) by inverse distance
        choice_breakdown = []
        for s in eligible:
            w = max(0.1, 1.0 - s["dist_px"] / max_dist_px)
            weighted[s["key"]] += w
            counted[s["key"]] += 1  # nearest-only count for compat
            choice_breakdown.append({"key": s["key"], "dist": round(s["dist_px"], 1), "w": round(w, 3)})

        # nearest for legacy
        nearest = min(eligible, key=lambda x: x["dist_px"])
        per_frame_choices.append({
            "frame_id": fid,
            "in_match_phase": in_match_phase,
            "hand_xy": [round(hand_xy[0]), round(hand_xy[1])],
            "nearest": nearest["key"],
            "n_eligible": len(eligible),
            "weighted_breakdown": choice_breakdown,
        })

    # winner
    best_w_key, best_w_val = (None, -1.0)
    if weighted:
        best_w_key, best_w_val = max(weighted.items(), key=lambda x: x[1])
    best_c_key, best_c_val = (None, 0)
    if counted:
        best_c_key, best_c_val = max(counted.items(), key=lambda x: x[1])

    def split(k: str | None):
        if k is None:
            return None
        c, n = k.split(":")
        return [c, int(n)]

    # warning
    n_voting = sum(1 for c in per_frame_choices if "skip" not in c)
    warning = None
    if n_voting == 0:
        warning = "INSUFFICIENT_PROXIMITY: no frames with eligible sticker near hand"
    elif use_match_phase_only and has_match_phase and n_match_phase == 0:
        warning = "MATCH_PHASE_FILTER_EMPTY: no CONTACT/PROBABLE frames"
    elif not has_match_phase:
        warning = "NO_MATCH_PHASE: contact_states all FALSE/AMBIGUOUS — problem_id confidence low"

    return {
        "votes_weighted": {k: round(v, 3) for k, v in weighted.items()},
        "votes_count": dict(counted),
        "n_voting_frames": n_voting,
        "n_match_phase_frames": n_match_phase,
        "per_frame_choices": per_frame_choices,
        "best_weighted": split(best_w_key),
        "best_count": split(best_c_key),
        "match_phase_used": use_match_phase_only and has_match_phase,
        "warning": warning,
    }


def select_target_problem_v3(
    sticker_per_frame: list[list[dict]],
    sticker_frame_ids: list[int],
    hand_per_frame: dict[int, dict],
    candidates: list,
    *,
    contact_states_per_fid: dict[int, str] | None = None,
    max_dist_px: float = 400.0,
):
    """Drop-in replacement for `_select_target_problem_v2` with weighted proximity.

    Returns (target_problem | None, record dict)
    """
    from collections import Counter

    record: dict = {
        "method": None, "simple_vote": None, "proximity_vote_v3": None,
    }
    if not candidates:
        record["method"] = "no_candidates"
        return None, record

    by_pair = {(p.color, int(p.number)): p for p in candidates}

    # simple vote (compat)
    counter = Counter()
    for stickers in sticker_per_frame:
        seen_keys = set()
        for s in stickers:
            if s.get("number") is None:
                continue
            seen_keys.add(f"{s['color']}:{int(s['number'])}")
        for k in seen_keys:
            counter[k] += 1
    record["simple_vote"] = {
        "candidates": dict(counter),
        "best": (counter.most_common(1)[0][0].split(":") if counter else None),
    }
    if record["simple_vote"]["best"]:
        c, n = record["simple_vote"]["best"]
        record["simple_vote"]["best"] = [c, int(n)]
        record["simple_vote"]["best_votes"] = counter.most_common(1)[0][1]

    # short-circuit single problem
    if len(candidates) == 1:
        record["method"] = "single_problem_on_wall"
        return candidates[0], record

    # apex_min
    apex_ys = [hr.get("body_apex_y") for hr in hand_per_frame.values()
               if hr.get("body_apex_y") is not None]
    apex_min = min(apex_ys) if apex_ys else None

    # weighted proximity vote
    pv = hand_proximity_vote_weighted(
        sticker_per_frame, sticker_frame_ids, hand_per_frame, by_pair,
        max_dist_px=max_dist_px, apex_min=apex_min,
        contact_states_per_fid=contact_states_per_fid,
        use_match_phase_only=True,
    )
    record["proximity_vote_v3"] = pv

    # 자가 비판 결과: match_phase 가 있을 때만 proximity 신뢰. 없으면 (CONTACT 0)
    # 손이 oscillate → random vote. 이런 경우 simple_vote 가 더 robust
    # (sticker_v2 의 OCR 일치 필터로 false positive 적어서).
    use_proximity = (
        pv.get("best_weighted") is not None
        and pv.get("match_phase_used", False)
        and pv.get("n_match_phase_frames", 0) >= 2
    )

    if use_proximity:
        c, n = pv["best_weighted"]
        p = by_pair.get((c, int(n)))
        if p is not None:
            record["method"] = "hand_proximity_weighted"
            record["confidence"] = "high"
            return p, record

    # fallback: simple vote (NO_MATCH_PHASE 인 경우 — video2 같은 매치 X 영상)
    if record["simple_vote"].get("best"):
        c, n = record["simple_vote"]["best"]
        p = by_pair.get((c, int(n)))
        if p is not None:
            record["method"] = (
                "simple_vote_fallback_no_match_phase"
                if not pv.get("match_phase_used")
                else "simple_vote_fallback"
            )
            record["confidence"] = "low" if not pv.get("match_phase_used") else "medium"
            return p, record

    record["method"] = "failed_all"
    record["confidence"] = "none"
    return None, record


if __name__ == "__main__":
    # smoke test with synthetic data
    import json
    from collections import namedtuple

    Problem = namedtuple("Problem", ["problem_id", "color", "number"])
    cands = [
        Problem("top_5_blue_upper", "blue", 5),
        Problem("top_8_purple_mid", "purple", 8),
    ]
    sticker_per_frame = [
        [{"color": "blue", "number": 5, "cx": 480, "cy": 530, "score": 0.9},
         {"color": "purple", "number": 8, "cx": 660, "cy": 460, "score": 0.85}],
        [{"color": "blue", "number": 5, "cx": 480, "cy": 530, "score": 0.9},
         {"color": "purple", "number": 8, "cx": 660, "cy": 460, "score": 0.85}],
    ]
    sticker_frame_ids = [10, 20]
    hand_per_frame = {
        10: {"left_wrist": [490, 540], "right_wrist": [495, 545], "body_apex_y": 550},
        20: {"left_wrist": [490, 540], "right_wrist": [495, 545], "body_apex_y": 550},
    }
    contact = {10: "CONTACT", 20: "CONTACT"}

    p, rec = select_target_problem_v3(
        sticker_per_frame, sticker_frame_ids, hand_per_frame, cands,
        contact_states_per_fid=contact,
    )
    print("selected:", p.problem_id if p else None)
    print(json.dumps(rec, indent=2, ensure_ascii=False))
