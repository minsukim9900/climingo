"""End-to-end pipeline orchestration (v3 — problem 추론, wall 무관)."""

from __future__ import annotations

import time
from pathlib import Path

import numpy as np

from .contact import (
    DEFAULT_CONTACT_CONFIG,
    DEFAULT_VIDEO_CONFIG,
    classify_contact_state_multi,
    classify_video_status_multi,
)
from .hands import track_hands_in_frame
from .matching import find_top_hold_candidates_v3
from .stickers import classify_stickers_per_frame, vote_problem_id
from .utils import ProblemDB, ProblemEntry, dump_json, extract_frames, imread_unicode, video_meta


def run_pipeline_v3(
    video_path: Path,
    problem_db: ProblemDB,
    out_dir: Path,
    *,
    sample_fps: float = 2.0,
    sticker_detect_every_n: int = 1,
    top_hold_every_n: int = 1,
    hand_every_n: int = 1,
    radius_px: float = 200.0,
    top_k_per_sticker: int = 3,
    contact_config: dict | None = None,
    video_config: dict | None = None,
    skip_frames: bool = False,
) -> dict:
    """Multi-candidate E2E pipeline.

    Stages: 0 frame sampling → 2 sticker → 3 hand → 4 top-hold candidates
    → 5 contact multi → 6 video status (cluster+dwell) → 7 cosine top-1
    over `problem_db.problems.values()`.
    """
    t_total = time.perf_counter()
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    frames_dir = out_dir / "frames"

    log: list[str] = []

    def step(msg: str) -> None:
        elapsed = time.perf_counter() - t_total
        line = f"[{elapsed:6.1f}s] {msg}"
        print(line, flush=True)
        log.append(line)

    step(f"video: {video_path}")
    meta = video_meta(video_path)
    step(f"meta: {meta}")
    frame_h = int(meta["height"])

    if skip_frames and frames_dir.exists() and any(frames_dir.glob("frame_*.jpg")):
        step(f"Stage 0: SKIP (using cached frames in {frames_dir})")
        frame_paths = sorted(frames_dir.glob("frame_*.jpg"))
    else:
        step(f"Stage 0: extracting frames @ {sample_fps}fps → {frames_dir}")
        frame_paths = extract_frames(video_path, frames_dir, fps=sample_fps)
    step(f"  → {len(frame_paths)} frames")

    all_candidates: list[ProblemEntry] = list(problem_db.problems.values())
    step(f"  → {len(all_candidates)} problem candidates loaded")

    # Stage 2: sticker detect per-frame (carry-forward for skipped)
    step(f"Stage 2: Sticker detect per-frame (every {sticker_detect_every_n} frame)")
    STICKER_COLORS = ["blue", "red", "purple"]
    t0 = time.perf_counter()
    sticker_per_fid: dict[int, list[dict]] = {}
    last_stickers: list[dict] = []
    n_to_run = sum(1 for i in range(len(frame_paths)) if i % sticker_detect_every_n == 0)
    n_done = 0
    for i, fp in enumerate(frame_paths):
        fid = int(fp.stem.split("_")[-1])
        if i % sticker_detect_every_n != 0:
            sticker_per_fid[fid] = list(last_stickers)
            continue
        img = imread_unicode(fp)
        sts = classify_stickers_per_frame(img, colors=STICKER_COLORS)
        sticker_per_fid[fid] = sts
        last_stickers = sts
        n_done += 1
        if n_done % max(1, n_to_run // 10) == 0 or n_done == n_to_run:
            step(f"  ... sticker {n_done}/{n_to_run} frames")
    step(f"  → sticker frames detected: {n_done}, "
         f"{time.perf_counter() - t0:.1f}s")

    # Stage 3: hand tracking
    step(f"Stage 3: Hand tracking (RTMPose, every {hand_every_n} frame)")
    t0 = time.perf_counter()
    hand_per_fid: dict[int, dict] = {}
    counts_hand = {"any": 0, "both": 0, "n": 0}
    for i, fp in enumerate(frame_paths):
        if i % hand_every_n != 0:
            continue
        fid = int(fp.stem.split("_")[-1])
        img = imread_unicode(fp)
        r = track_hands_in_frame(img)
        json_safe = {
            "frame_path": str(fp),
            "frame_id": fid,
            "n_persons": r["n_persons"],
            "left_wrist": r["left_wrist"],
            "right_wrist": r["right_wrist"],
            "body_apex_y": r["body_apex_y"],
        }
        hand_per_fid[fid] = json_safe
        counts_hand["n"] += 1
        if r["left_wrist"] is not None or r["right_wrist"] is not None:
            counts_hand["any"] += 1
        if r["left_wrist"] is not None and r["right_wrist"] is not None:
            counts_hand["both"] += 1
    n_hand = max(1, counts_hand["n"])
    step(f"  → any={counts_hand['any']/n_hand:.0%}, both={counts_hand['both']/n_hand:.0%}, "
         f"{time.perf_counter() - t0:.1f}s")

    # Stage 4: top hold candidates v3 (sticker proximity)
    step(f"Stage 4: Top hold candidates v3 (every {top_hold_every_n} frame, "
         f"radius={radius_px}px, top_k_per_sticker={top_k_per_sticker})")
    t0 = time.perf_counter()
    candidates_per_fid: dict[int, list[dict]] = {}
    candidate_meta_per_fid: dict[int, dict] = {}
    last_candidates: list[dict] | None = None
    last_meta: dict | None = None
    n_th_to_run = sum(1 for i in range(len(frame_paths)) if i % top_hold_every_n == 0)
    n_th_done = 0
    for i, fp in enumerate(frame_paths):
        fid = int(fp.stem.split("_")[-1])
        if i % top_hold_every_n != 0:
            candidates_per_fid[fid] = last_candidates if last_candidates is not None else []
            candidate_meta_per_fid[fid] = (
                {**last_meta, "interpolated": True} if last_meta is not None
                else {"n_holds_total": 0, "n_candidates": 0, "interpolated": True}
            )
            continue
        try:
            img = imread_unicode(fp)
        except Exception:
            candidates_per_fid[fid] = []
            candidate_meta_per_fid[fid] = {"error": "imread_failed"}
            continue
        sts = sticker_per_fid.get(fid, [])
        apex_cur = hand_per_fid.get(fid, {}).get("body_apex_y")
        r = find_top_hold_candidates_v3(
            img,
            detected_stickers_in_frame=sts,
            problem_db_for_wall=all_candidates,
            radius_px=radius_px,
            top_k_per_sticker=top_k_per_sticker,
            apex_y=apex_cur,
            frame_h=frame_h,
        )
        candidates_per_fid[fid] = r["candidates"]
        candidate_meta_per_fid[fid] = {
            "n_holds_total": r["n_holds_total"],
            "n_candidates": r["n_candidates"],
            "n_stickers_considered": r["n_stickers_considered"],
            "rejected_no_sticker_match": r["rejected_no_sticker_match"],
        }
        last_candidates = r["candidates"]
        last_meta = candidate_meta_per_fid[fid]
        n_th_done += 1
        if n_th_done % max(1, n_th_to_run // 10) == 0 or n_th_done == n_th_to_run:
            step(f"  ... candidates {n_th_done}/{n_th_to_run} frames "
                 f"(last n_cand={r['n_candidates']})")
    n_with_cand = sum(1 for c in candidates_per_fid.values() if len(c) > 0)
    step(f"  → frames with candidates: {n_with_cand}/{len(frame_paths)}, "
         f"{time.perf_counter() - t0:.1f}s")

    # Stage 5: multi-candidate contact per frame
    step("Stage 5: classify_contact_state_multi per frame")
    t0 = time.perf_counter()
    cfg_contact = {**DEFAULT_CONTACT_CONFIG, **(contact_config or {})}
    sorted_fids = sorted(hand_per_fid.keys())
    per_frame_multi_states: list[dict] = []
    prev_l: tuple[float, float] | None = None
    prev_r: tuple[float, float] | None = None
    for fid in sorted_fids:
        hr = hand_per_fid[fid]
        cands = candidates_per_fid.get(fid, [])
        L = hr.get("left_wrist")
        R = hr.get("right_wrist")
        L_xy = (float(L[0]), float(L[1])) if L is not None else None
        R_xy = (float(R[0]), float(R[1])) if R is not None else None
        L_score = float(L[2]) if (L is not None and len(L) >= 3) else 0.0
        R_score = float(R[2]) if (R is not None and len(R) >= 3) else 0.0
        apex_y = hr.get("body_apex_y")
        cls = classify_contact_state_multi(
            L_xy, R_xy, L_score, R_score, cands, apex_y, frame_h,
            prev_left_wrist_xy=prev_l, prev_right_wrist_xy=prev_r,
            config=cfg_contact,
        )
        cls["frame_id"] = fid
        cls["candidates_at_frame"] = cands
        per_frame_multi_states.append(cls)
        if L_xy is not None:
            prev_l = L_xy
        if R_xy is not None:
            prev_r = R_xy
    step(f"  → {len(per_frame_multi_states)} frame multi-states, "
         f"{time.perf_counter() - t0:.1f}s")

    # Stage 6: video status multi (cluster + dwell)
    step("Stage 6: classify_video_status_multi (cluster bbox → longest dwell)")
    cfg_video = {**DEFAULT_VIDEO_CONFIG, "MIN_DWELL_SEC": 2.0, **(video_config or {})}
    vs = classify_video_status_multi(
        per_frame_multi_states, float(meta.get("duration_sec", 0.0)),
        fps_preview=sample_fps, config=cfg_video,
    )
    step(f"  → status_internal={vs['status_internal']}, "
         f"matched_hold={vs['matched_hold'] is not None}, "
         f"reason={vs['reason'][:80]}")

    # Stage 7: matched hold → ResNet50 embedding cosine top-1 (전 problem)
    step("Stage 7: Problem decision = matched hold embedding cosine top-1")
    matched_hold = vs.get("matched_hold")
    target_problem: ProblemEntry | None = None
    problem_id = None
    problem_method = "no_match_no_fallback"
    embedding_sims_record: list[dict] = []

    if matched_hold is not None:
        bbox = matched_hold.get("bbox")
        match_window_inner = matched_hold.get("match_window")
        rep_fid = match_window_inner[1] if match_window_inner else None
        rep_frame_path = None
        if rep_fid is not None:
            rep_frame_path = next(
                (p for p in frame_paths if int(p.stem.split("_")[-1]) == rep_fid),
                None,
            )
        if rep_frame_path is not None and bbox is not None:
            try:
                from .holds import embed_holds as _embed_holds_fn
                rep_img = imread_unicode(rep_frame_path)
                x0, y0, x1, y1 = (max(0, int(bbox[0])), max(0, int(bbox[1])),
                                  min(int(rep_img.shape[1]), int(bbox[2])),
                                  min(int(rep_img.shape[0]), int(bbox[3])))
                if x1 > x0 + 5 and y1 > y0 + 5:
                    emb = _embed_holds_fn(rep_img, [{"bbox": [x0, y0, x1, y1]}])
                    if emb is not None and len(emb) > 0:
                        crop_emb = emb[0]
                        for p in all_candidates:
                            if getattr(p, "top_hold_embedding", None) is None:
                                continue
                            try:
                                ref_emb = np.asarray(p.top_hold_embedding,
                                                     dtype=np.float32)
                                if ref_emb.shape != crop_emb.shape:
                                    continue
                                sim = float(np.dot(crop_emb, ref_emb))
                                embedding_sims_record.append({
                                    "problem_id": p.problem_id,
                                    "color": p.color,
                                    "number": int(p.number),
                                    "cosine": round(sim, 4),
                                })
                            except Exception:
                                continue
                        embedding_sims_record.sort(key=lambda x: -x["cosine"])
                        if embedding_sims_record:
                            top1 = embedding_sims_record[0]
                            problem_id = top1["problem_id"]
                            target_problem = next(
                                (p for p in all_candidates
                                 if p.problem_id == problem_id),
                                None,
                            )
                            problem_method = "matched_hold_embedding_retrieval"
                            top1_sim = top1["cosine"]
                            top2_sim = (embedding_sims_record[1]["cosine"]
                                        if len(embedding_sims_record) >= 2 else None)
                            margin = (top1_sim - top2_sim
                                      if top2_sim is not None else None)
                            step(f"  embedding retrieval: {top1['problem_id']} "
                                 f"sim={top1_sim:.3f} margin="
                                 f"{margin if margin is None else round(margin,3)}")
            except Exception as e:
                step(f"  embedding retrieval failed: {e}")

    # Sticker color/number fallback — DB color/number 없으면 사실상 무용. dedupe 적용.
    if target_problem is None and matched_hold is not None and matched_hold.get("matched_problem_id"):
        problem_id = matched_hold["matched_problem_id"]
        target_problem = next(
            (p for p in all_candidates if p.problem_id == problem_id), None
        )
        problem_method = "fallback_matched_hold_sticker"
    elif target_problem is None and matched_hold is not None and matched_hold.get("near_sticker_color"):
        cl_color = matched_hold["near_sticker_color"]
        same_color_probs = list(
            {p.problem_id: p for p in all_candidates if p.color == cl_color}.values()
        )
        if len(same_color_probs) == 1:
            target_problem = same_color_probs[0]
            problem_id = target_problem.problem_id
            problem_method = "matched_hold_color_only_single_match"
        else:
            all_stickers_seen = []
            for fid in sorted_fids:
                for s in sticker_per_fid.get(fid, []):
                    if (s.get("number") is not None and s.get("color") == cl_color):
                        all_stickers_seen.append([{
                            "color": s["color"], "number": s["number"]
                        }])
            sv = vote_problem_id(all_stickers_seen) if all_stickers_seen else {"best": None}
            if sv.get("best") is not None:
                c, n = sv["best"]
                target_problem = next(
                    (p for p in all_candidates
                     if p.color == c and int(p.number) == int(n)),
                    None,
                )
                if target_problem is not None:
                    problem_id = target_problem.problem_id
                    problem_method = "matched_hold_color_simple_vote"
                else:
                    problem_method = "matched_hold_color_vote_no_registered"
            else:
                problem_method = "matched_hold_color_no_vote"
    elif matched_hold is not None:
        problem_method = "matched_hold_no_sticker_color"
    else:
        all_stickers_seen = []
        for fid in sorted_fids:
            for s in sticker_per_fid.get(fid, []):
                if s.get("number") is not None and s.get("color") is not None:
                    all_stickers_seen.append([{
                        "color": s["color"], "number": s["number"]
                    }])
        sv = vote_problem_id(all_stickers_seen) if all_stickers_seen else {"best": None}
        if sv.get("best") is not None:
            c, n = sv["best"]
            target_problem = next(
                (p for p in all_candidates
                 if p.color == c and int(p.number) == int(n)),
                None,
            )
            if target_problem is not None:
                problem_id = target_problem.problem_id
                problem_method = "fallback_simple_vote_no_match"
    step(f"  → problem_id={problem_id}, method={problem_method}")

    # Stage 8: assemble result
    step("Stage 8: assemble result")
    frames_block: list[dict] = []
    for fid in sorted_fids:
        hr = hand_per_fid.get(fid, {})
        cands = candidates_per_fid.get(fid, [])
        cmeta = candidate_meta_per_fid.get(fid, {})
        L = hr.get("left_wrist")
        R = hr.get("right_wrist")
        ms = next((s for s in per_frame_multi_states if s["frame_id"] == fid), None)
        if ms is not None:
            for pcs in ms.get("per_candidate_states", []):
                for k in ("left_dist", "right_dist", "d_threshold"):
                    v = pcs.get(k)
                    if v is not None:
                        pcs[k] = round(float(v), 2)
        cands_compact = []
        for c in cands:
            cands_compact.append({
                "bbox": c["bbox"],
                "near_sticker_color": c["near_sticker_color"],
                "near_sticker_number": c["near_sticker_number"],
                "near_sticker_xy": c["near_sticker_xy"],
                "dist_to_sticker_px": round(c["dist_to_sticker_px"], 2),
                "matched_problem_id": c["matched_problem_id"],
                "hold_idx": c["hold_idx"],
            })
        frames_block.append({
            "frame_id": fid,
            "frame_path": hr.get("frame_path"),
            "sticker_detections": sticker_per_fid.get(fid, []),
            "top_hold_candidates_v3": cands_compact,
            "candidate_meta": cmeta,
            "hand_left_xy": [float(L[0]), float(L[1])] if L is not None else None,
            "hand_right_xy": [float(R[0]), float(R[1])] if R is not None else None,
            "hand_left_score": float(L[2]) if (L is not None and len(L) >= 3) else None,
            "hand_right_score": float(R[2]) if (R is not None and len(R) >= 3) else None,
            "body_apex_y": hr.get("body_apex_y"),
            "contact_state_multi": ({
                "matched_candidate_idx": ms.get("matched_candidate_idx"),
                "matched_state": ms.get("matched_state"),
                "any_contact": ms.get("any_contact"),
                "per_candidate_states": ms.get("per_candidate_states", []),
            } if ms is not None else None),
        })

    fps_preview = float(sample_fps)
    if vs.get("matched_hold") and vs["matched_hold"].get("match_window"):
        s_fid, e_fid = vs["matched_hold"]["match_window"]
        win_sec = [s_fid / fps_preview, e_fid / fps_preview]
        match_window = [s_fid, e_fid]
    else:
        win_sec = None
        match_window = None

    final_v3 = {
        "video_path": str(video_path),
        "video_meta": meta,
        "sample_fps": sample_fps,
        "frame_paths": [str(p) for p in frame_paths],
        "pipeline_version": "v3_multi_candidate",
        "frames": frames_block,
        "matched_top_hold": vs.get("matched_hold"),
        "problem_identification": {
            "method": problem_method,
            "problem_id": problem_id,
            "color": target_problem.color if target_problem is not None else None,
            "number": int(target_problem.number) if target_problem is not None else None,
            "candidates_total": len(all_candidates),
            "all_candidate_dwells": vs.get("all_candidate_dwells", []),
            "embedding_sims": embedding_sims_record,
            "embedding_top1_margin": (
                round(embedding_sims_record[0]["cosine"]
                      - embedding_sims_record[1]["cosine"], 4)
                if len(embedding_sims_record) >= 2 else None
            ),
        },
        "match_window": match_window,
        "match_window_sec": win_sec,
        "dwell_sec": vs.get("matched_hold", {}).get("dwell_sec", 0.0) if vs.get("matched_hold") else 0.0,
        "status_external": vs["status_external"],
        "status_internal": vs["status_internal"],
        "reason": vs["reason"],
        "counts": vs["counts"],
        "params": {
            "sticker_detect_every_n": sticker_detect_every_n,
            "top_hold_every_n": top_hold_every_n,
            "hand_every_n": hand_every_n,
            "radius_px": radius_px,
            "top_k_per_sticker": top_k_per_sticker,
            "contact": cfg_contact,
            "video": cfg_video,
        },
        "final": {
            "wallId": target_problem.wall_id if target_problem is not None else None,
            "problemId": problem_id,
            "problemLevel": target_problem.level if target_problem is not None else None,
            "status": vs["status_external"],
            "status_internal": vs["status_internal"],
            "dwell_sec": vs.get("matched_hold", {}).get("dwell_sec", 0.0) if vs.get("matched_hold") else 0.0,
            "match_window_frame_ids": match_window,
            "match_window_sec": win_sec,
        },
        "log": log,
    }

    dump_json(final_v3, out_dir / "result.json")
    step(f"DONE → {out_dir / 'result.json'}")
    return final_v3
