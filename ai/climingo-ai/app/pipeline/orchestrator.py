"""End-to-end pipeline orchestration."""

from __future__ import annotations

import time
from pathlib import Path

import numpy as np

from .hands import track_hands_in_frame
from .holds import detect_holds, embed_holds
from .stickers import classify_stickers_per_frame
from .utils import ProblemDB, dump_json, extract_frames, imread_unicode, video_meta


def run_pipeline_v3(
    video_path: Path,
    problem_db: ProblemDB,
    out_dir: Path,
    *,
    sample_fps: float = 2.0,
    dwell_sec: float = 0.5,
    sticker_radius_px: float = 250.0,
) -> dict:
    """video → registered problem 별 best matching hold → 양손 dwell verdict.

    Stage:
      0. frame sampling
      1. ref_frame YOLO + image embed → 각 problem 별 best hold 후보
      2. sticker proximity filter (sticker_radius_px 이내 hold 만 final)
      3. RTMPose 양손 keypoint per frame
      4. 양손 ≥ dwell_sec 통과 final hold 의 problem = matched
    """
    t_total = time.perf_counter()
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    frames_dir = out_dir / "frames"
    log: list[str] = []

    def step(msg: str) -> None:
        line = f"[{time.perf_counter() - t_total:6.1f}s] {msg}"
        print(line, flush=True)
        log.append(line)

    step(f"video: {video_path}")
    meta = video_meta(video_path)
    step(f"meta: {meta}")

    frame_paths = extract_frames(video_path, frames_dir, fps=sample_fps)
    step(f"Stage 0: {len(frame_paths)} frames @ {sample_fps}fps")
    if not frame_paths:
        return _empty_result(video_path, meta, sample_fps, log, "NO_FRAMES")

    ref_img = imread_unicode(frame_paths[0])
    holds = detect_holds(ref_img)
    step(f"Stage 1: YOLO {len(holds)} holds")

    problem_entries = list(problem_db.problems.values())
    if not problem_entries or not holds:
        return _empty_result(video_path, meta, sample_fps, log, "NO_CANDIDATE")

    embs = embed_holds(ref_img, holds)
    db_embs = np.stack([np.asarray(p.top_hold_embedding, dtype=np.float32) for p in problem_entries])
    norms = np.linalg.norm(db_embs, axis=1, keepdims=True)
    db_embs = np.where(norms > 0, db_embs / norms, db_embs)

    sim = embs @ db_embs.T  # (N hold, M entry)
    best_hold_idx = sim.argmax(axis=0)
    best_sim = sim.max(axis=0)

    # 같은 problem_id 의 multi-view 등록 시 dedupe (cosine 가장 높은 view 만 유지)
    candidates_by_pid: dict[str, dict] = {}
    for entry_idx, p in enumerate(problem_entries):
        pid = p.problem_id
        s = float(best_sim[entry_idx])
        existing = candidates_by_pid.get(pid)
        if existing is not None and existing["cosine_sim"] >= s:
            continue
        h = holds[int(best_hold_idx[entry_idx])]
        candidates_by_pid[pid] = {
            "hold_id": h["id"],
            "bbox": [float(v) for v in h["bbox"]],
            "cosine_sim": s,
            "problem_id": pid,
            "wall_id": p.wall_id,
            "level": int(p.level),
        }
    candidates = list(candidates_by_pid.values())
    step(f"Stage 1: {len(candidates)} per-problem candidates")

    stickers = classify_stickers_per_frame(ref_img, colors=["blue", "red", "purple"])
    sticker_centers = [_bbox_center(s["bbox"]) for s in stickers if s.get("bbox")]
    step(f"Stage 2: stickers={len(sticker_centers)}")

    final_candidates: list[dict] = []
    for c in candidates:
        cx, cy = _bbox_center(c["bbox"])
        if sticker_centers:
            dist = min(float(np.hypot(cx - sx, cy - sy)) for sx, sy in sticker_centers)
        else:
            dist = float("inf")
        c["dist_to_nearest_sticker"] = round(dist, 1)
        if dist <= sticker_radius_px:
            final_candidates.append(c)
    step(f"Stage 2: final (sticker filter ≤{sticker_radius_px}px) = {len(final_candidates)}")

    hand_per_fid: dict[int, dict] = {}
    for fp in frame_paths:
        fid = int(fp.stem.split("_")[-1])
        img = imread_unicode(fp)
        r = track_hands_in_frame(img)
        hand_per_fid[fid] = {"left": r["left_wrist"], "right": r["right_wrist"]}
    step(f"Stage 3: RTMPose tracked {len(hand_per_fid)} frames")

    sec_per_frame = 1.0 / sample_fps
    min_dwell_frames = max(1, int(round(dwell_sec / sec_per_frame)))
    fids_sorted = sorted(hand_per_fid.keys())

    dwell_results: list[dict] = []
    for c in final_candidates:
        run = max_run = 0
        end_idx = -1
        for i, fid in enumerate(fids_sorted):
            L = hand_per_fid[fid]["left"]
            R = hand_per_fid[fid]["right"]
            both_in = (
                L is not None and R is not None
                and _in_bbox((L[0], L[1]), c["bbox"])
                and _in_bbox((R[0], R[1]), c["bbox"])
            )
            if both_in:
                run += 1
                if run > max_run:
                    max_run, end_idx = run, i
            else:
                run = 0
        dwell_results.append({
            **c,
            "max_dwell_frames": max_run,
            "max_dwell_sec": round(max_run * sec_per_frame, 2),
            "match_window_end_fid": fids_sorted[end_idx] if end_idx >= 0 else None,
        })

    matched = next(
        (d for d in sorted(dwell_results, key=lambda x: -x["max_dwell_sec"])
         if d["max_dwell_frames"] >= min_dwell_frames),
        None,
    )

    if matched:
        status_external = "SUCCESS"
        status_internal = "SUCCESS_VERIFIED"
        reason = f"양손 dwell {matched['max_dwell_sec']:.1f}s ≥ {dwell_sec}s on hold {matched['hold_id']}"
    elif final_candidates:
        status_external = "FAIL"
        status_internal = "INSUFFICIENT_DWELL"
        max_dwell = max((d["max_dwell_sec"] for d in dwell_results), default=0.0)
        reason = f"best dwell {max_dwell:.1f}s < {dwell_sec}s threshold"
    else:
        status_external = "FAIL"
        status_internal = "NO_CANDIDATE"
        reason = "no final candidate after sticker filter"
    step(f"Stage 4: status={status_external} reason={reason[:80]}")

    final_block = {
        "wallId": matched["wall_id"] if matched else None,
        "problemId": matched["problem_id"] if matched else None,
        "problemLevel": matched["level"] if matched else None,
        "status": status_external,
        "status_internal": status_internal,
        "dwell_sec": matched["max_dwell_sec"] if matched else 0.0,
        "match_window_end_fid": matched["match_window_end_fid"] if matched else None,
    }

    result = {
        "video_path": str(video_path),
        "video_meta": meta,
        "sample_fps": sample_fps,
        "frame_paths": [str(p) for p in frame_paths],
        "candidates": candidates,
        "final_candidates": final_candidates,
        "dwell_results": dwell_results,
        "matched": matched,
        "status_external": status_external,
        "status_internal": status_internal,
        "reason": reason,
        "params": {
            "sample_fps": sample_fps,
            "dwell_sec": dwell_sec,
            "sticker_radius_px": sticker_radius_px,
        },
        "final": final_block,
        "log": log,
    }
    dump_json(result, out_dir / "result.json")
    step(f"DONE → {out_dir / 'result.json'}")
    return result


def _bbox_center(bbox):
    x1, y1, x2, y2 = bbox
    return ((x1 + x2) * 0.5, (y1 + y2) * 0.5)


def _in_bbox(xy, bbox, margin: float = 20.0):
    x, y = xy
    x1, y1, x2, y2 = bbox
    return (x1 - margin) <= x <= (x2 + margin) and (y1 - margin) <= y <= (y2 + margin)


def _empty_result(video_path, meta, sample_fps, log, reason):
    return {
        "video_path": str(video_path),
        "video_meta": meta,
        "sample_fps": sample_fps,
        "frame_paths": [],
        "candidates": [],
        "final_candidates": [],
        "dwell_results": [],
        "matched": None,
        "status_external": "FAIL",
        "status_internal": reason,
        "reason": reason,
        "final": {
            "wallId": None,
            "problemId": None,
            "problemLevel": None,
            "status": "FAIL",
            "status_internal": reason,
            "dwell_sec": 0.0,
        },
        "log": log,
    }
