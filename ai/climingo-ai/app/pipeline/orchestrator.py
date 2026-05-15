"""End-to-end video classify pipeline.

흐름:
  0. frame sampling (sample_fps)
  1. ref_frame + wall image YOLO hold detect
  2. wall ↔ ref_frame SIFT + LMEDS homography
  3. 각 problem 의 (top_x, top_y) → wall hold bbox 추출 → 4 corner → frame 4 corner = quadrilateral
  4. 모든 frame hold bbox 와 quad IoU → top1 = 정답 hold (per problem)
  5. 모든 frame RTMPose/YOLO-Pose 양손 → 정답 hold dwell ≥ dwell_sec → matched
"""
from __future__ import annotations

import logging
import time
from pathlib import Path

import cv2
import numpy as np

from .hands import track_hands_in_frame
from .holds import detect_holds
from .utils import ProblemDB, dump_json, extract_frames, imread_unicode, video_meta

log = logging.getLogger(__name__)


def run_pipeline_v3(
    video_path: Path,
    wall_image_bgr: np.ndarray,
    problem_db: ProblemDB,
    wall_id: int,
    out_dir: Path,
    *,
    sample_fps: float = 2.0,
    dwell_sec: float = 0.5,
    min_homography_inliers: int = 20,
    frame_paths: list[Path] | None = None,
    best_homography: np.ndarray | None = None,
    best_homography_frame_path: Path | str | None = None,
) -> dict:
    t_total = time.perf_counter()
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    frames_dir = out_dir / "frames"
    log_lines: list[str] = []

    def step(msg: str) -> None:
        line = f"[{time.perf_counter() - t_total:6.1f}s] {msg}"
        log_lines.append(line)
        log.info(line)

    step(f"video: {video_path}")
    meta = video_meta(video_path)
    step(f"meta: {meta}")

    if frame_paths is None:
        frame_paths = extract_frames(video_path, frames_dir, fps=sample_fps)
    step(f"Stage 0: {len(frame_paths)} frames @ {sample_fps}fps")
    if not frame_paths:
        return _empty_result(video_path, meta, sample_fps, log_lines, "NO_FRAMES")

    problem_entries = list(problem_db.problems.values())
    if not problem_entries:
        return _empty_result(video_path, meta, sample_fps, log_lines, "NO_PROBLEMS_FOR_WALL")

    wall_holds = detect_holds(wall_image_bgr)
    if not wall_holds:
        return _empty_result(video_path, meta, sample_fps, log_lines, "NO_HOLDS")

    if best_homography is not None:
        H = best_homography
        inliers = 0
        ref_img = None
        if best_homography_frame_path is not None:
            try:
                ref_img = imread_unicode(Path(best_homography_frame_path))
            except Exception:
                ref_img = None
        if ref_img is None:
            ref_img = imread_unicode(frame_paths[len(frame_paths) // 2])
        step(f"Stage 2: reusing pre-computed homography from wall id step")
    else:
        best_frame_idx, H, inliers, _ = _select_best_frame_homography(
            wall_image_bgr, frame_paths, min_homography_inliers
        )
        if H is None:
            step(f"Stage 2: NO valid homography (all frames degenerate or low inliers)")
            return _empty_result(video_path, meta, sample_fps, log_lines, "HOMOGRAPHY_FAIL")
        ref_img = imread_unicode(frame_paths[best_frame_idx])
        step(f"Stage 2: best frame={best_frame_idx} inliers={inliers}")

    holds = detect_holds(ref_img)
    step(f"Stage 1: ref YOLO frame={len(holds)} wall={len(wall_holds)}")
    if not holds:
        return _empty_result(video_path, meta, sample_fps, log_lines, "NO_HOLDS")

    h_frame, w_frame = ref_img.shape[:2]
    candidates: list[dict] = []
    for p in problem_entries:
        wall_hold = _hold_at_point(wall_holds, float(p.top_x), float(p.top_y))
        if wall_hold is None:
            continue
        wb = wall_hold["bbox"]
        wall_corners = [(wb[0], wb[1]), (wb[2], wb[1]),
                        (wb[2], wb[3]), (wb[0], wb[3])]
        frame_corners = [_transform_point(H, x, y) for x, y in wall_corners]
        target = _hold_with_max_iou(holds, frame_corners, h_frame, w_frame)
        if target is None:
            continue
        candidates.append({
            "problem_id": p.problem_id,
            "wall_id": p.wall_id,
            "level": int(p.level),
            "wall_xy": [int(p.top_x), int(p.top_y)],
            "wall_bbox": [float(v) for v in wb],
            "frame_quad": [[round(x, 1), round(y, 1)] for x, y in frame_corners],
            "hold_id": target["hold_id"],
            "bbox": target["bbox"],
            "iou": target["iou"],
        })
    step(f"Stage 3-4: {len(candidates)} per-problem candidates (visibility filtered)")
    if not candidates:
        return _empty_result(video_path, meta, sample_fps, log_lines, "NO_CANDIDATE")

    hand_per_fid: dict[int, dict] = {}
    for fp in frame_paths:
        fid = int(fp.stem.split("_")[-1])
        img = imread_unicode(fp)
        r = track_hands_in_frame(img)
        hand_per_fid[fid] = {"left": r["left_wrist"], "right": r["right_wrist"]}
    step(f"Stage 5: hand-pose tracked {len(hand_per_fid)} frames")

    sec_per_frame = 1.0 / sample_fps
    min_dwell_frames = max(1, int(round(dwell_sec / sec_per_frame)))
    fids_sorted = sorted(hand_per_fid.keys())
    smoothed_hands = _smooth_hand_occlusion(hand_per_fid, fids_sorted,
                                              max_smooth_frames=1)

    dwell_results: list[dict] = []
    for c in candidates:
        run = max_run = 0
        end_idx = -1
        for i, fid in enumerate(fids_sorted):
            L = smoothed_hands[fid]["left"]
            R = smoothed_hands[fid]["right"]
            both_in = (
                L is not None and R is not None
                and _in_bbox(L, c["bbox"])
                and _in_bbox(R, c["bbox"])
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
    else:
        status_external = "FAIL"
        status_internal = "INSUFFICIENT_DWELL"
        max_dwell = max((d["max_dwell_sec"] for d in dwell_results), default=0.0)
        reason = f"best dwell {max_dwell:.1f}s < {dwell_sec}s threshold"
    step(f"Stage 6: status={status_external} reason={reason[:80]}")

    final_block = {
        "wallId": int(wall_id),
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
        "wall_id": int(wall_id),
        "homography_inliers": int(inliers),
        "candidates": candidates,
        "dwell_results": dwell_results,
        "matched": matched,
        "status_external": status_external,
        "status_internal": status_internal,
        "reason": reason,
        "params": {
            "sample_fps": sample_fps,
            "dwell_sec": dwell_sec,
            "min_homography_inliers": min_homography_inliers,
        },
        "final": final_block,
        "log": log_lines,
    }
    dump_json(result, out_dir / "result.json")
    step(f"DONE → {out_dir / 'result.json'}")
    return result


def _select_best_frame_homography(
    wall_bgr: np.ndarray, frame_paths: list, min_inliers: int
):
    """모든 frame SIFT homography → non-degenerate frame 중 best (inliers * view_quality).

    Returns (best_idx, H, inliers, inlier_wall_pts) — inlier_wall_pts = 그 frame 의 inlier
    keypoint 의 wall 좌표 (visibility hull 용).
    """
    # wall 은 루프 내내 불변 → detector/matcher 와 wall keypoint 를 1회만 계산.
    try:
        det = cv2.SIFT_create(nfeatures=5000)
        matcher = cv2.BFMatcher(cv2.NORM_L2)
    except AttributeError:
        det = cv2.ORB_create(nfeatures=5000)
        matcher = cv2.BFMatcher(cv2.NORM_HAMMING)
    wall_gray = cv2.cvtColor(wall_bgr, cv2.COLOR_BGR2GRAY)
    wall_kp, wall_des = det.detectAndCompute(wall_gray, None)

    best = (0, None, 0, 0.0, None)
    h_w, w_w = wall_bgr.shape[:2]
    corners = np.array([[[0, 0], [w_w, 0], [w_w, h_w], [0, h_w]]], dtype=np.float32)
    for i, fp in enumerate(frame_paths):
        try:
            img = imread_unicode(fp)
        except Exception:
            continue
        H, inliers, inlier_pts = _estimate_homography_with_inliers(
            wall_kp, wall_des, img, det, matcher
        )
        if H is None or inliers < min_inliers:
            continue
        h_f, w_f = img.shape[:2]
        out = cv2.perspectiveTransform(corners, H)[0]
        area = float(cv2.contourArea(out.astype(np.float32)))
        frame_area = h_f * w_f
        area_ratio = area / frame_area if frame_area > 0 else 0.0
        if area_ratio < 0.01:
            continue
        view_quality = min(area_ratio, 1.0 / area_ratio)
        score = inliers * view_quality
        if score > best[3]:
            best = (i, H, inliers, score, inlier_pts)
    return best[0], best[1], best[2], best[4]


def _estimate_homography_with_inliers(wall_kp, wall_des, frame_bgr, det, matcher):
    """SIFT + LMEDS homography. wall kp/des 는 호출자가 1회 계산해 전달.

    inlier wall keypoint 좌표도 같이 반환.
    """
    if wall_des is None or len(wall_kp) < 4:
        return None, 0, None
    frame_gray = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2GRAY)
    kp2, des2 = det.detectAndCompute(frame_gray, None)
    if des2 is None or len(kp2) < 4:
        return None, 0, None
    knn = matcher.knnMatch(wall_des, des2, k=2)
    good = []
    for pair in knn:
        if len(pair) < 2:
            continue
        m, n = pair
        if m.distance < 0.7 * n.distance:
            good.append(m)
    if len(good) < 10:
        return None, len(good), None
    src = np.float32([wall_kp[m.queryIdx].pt for m in good]).reshape(-1, 1, 2)
    dst = np.float32([kp2[m.trainIdx].pt for m in good]).reshape(-1, 1, 2)
    H, mask = cv2.findHomography(src, dst, cv2.LMEDS)
    inliers = int(mask.sum()) if mask is not None else 0
    if mask is None or inliers == 0:
        return H, inliers, None
    inlier_pts = src[mask.ravel().astype(bool)].reshape(-1, 2).astype(np.float32)
    return H, inliers, inlier_pts


def _transform_point(H: np.ndarray, x: float, y: float) -> tuple[float, float]:
    pt = np.array([[[float(x), float(y)]]], dtype=np.float32)
    out = cv2.perspectiveTransform(pt, H)
    return float(out[0, 0, 0]), float(out[0, 0, 1])


def _hold_at_point(holds: list[dict], x: float, y: float) -> dict | None:
    """좌표 안 hold (containment 우선, 미발견 시 nearest)."""
    containing = [h for h in holds if _in_bbox((x, y), h["bbox"])]
    if containing:
        target = min(containing, key=lambda h: (h["bbox"][2] - h["bbox"][0])
                                                * (h["bbox"][3] - h["bbox"][1]))
    else:
        target = min(holds, key=lambda h: float(np.hypot(
            _bbox_center(h["bbox"])[0] - x, _bbox_center(h["bbox"])[1] - y)))
    return {"hold_id": target["id"], "bbox": [float(v) for v in target["bbox"]]}


def _hold_with_max_iou(holds: list[dict], quad_corners, h_img: int, w_img: int) -> dict | None:
    """frame quadrilateral 과 IoU 가장 큰 hold."""
    quad_int = np.array([[int(round(x)), int(round(y))] for x, y in quad_corners], dtype=np.int32)
    quad_mask = np.zeros((h_img, w_img), dtype=np.uint8)
    cv2.fillPoly(quad_mask, [quad_int], 1)
    quad_area = int(quad_mask.sum())
    if quad_area == 0:
        return None

    best = None
    best_iou = 0.0
    for h in holds:
        x1, y1, x2, y2 = [max(0, int(v)) for v in h["bbox"]]
        x2 = min(w_img, x2); y2 = min(h_img, y2)
        if x2 <= x1 or y2 <= y1:
            continue
        hold_mask = np.zeros((h_img, w_img), dtype=np.uint8)
        hold_mask[y1:y2, x1:x2] = 1
        inter = int(np.logical_and(quad_mask, hold_mask).sum())
        if inter == 0:
            continue
        union = int(np.logical_or(quad_mask, hold_mask).sum())
        iou = inter / union if union > 0 else 0.0
        if iou > best_iou:
            best_iou = iou
            best = {"hold_id": h["id"], "bbox": [float(v) for v in h["bbox"]],
                    "iou": round(iou, 4)}
    return best


def _smooth_hand_occlusion(hand_per_fid: dict, fids_sorted: list,
                            max_smooth_frames: int = 3) -> dict:
    """가려진 hand (None) 을 직전 visible 위치로 채움 (max_smooth_frames frame 까지).

    climbing 에서 climber 가 hold 잡으면 손 정지 → 짧은 occlusion (등으로 가림 등) 시
    직전 위치 유지가 합리적.
    """
    smoothed: dict = {}
    last_L = None; last_L_idx = -10**9
    last_R = None; last_R_idx = -10**9
    for i, fid in enumerate(fids_sorted):
        L = hand_per_fid[fid]["left"]
        R = hand_per_fid[fid]["right"]
        if L is not None:
            last_L, last_L_idx = L, i
            L_use = L
        elif i - last_L_idx <= max_smooth_frames:
            L_use = last_L
        else:
            L_use = None
        if R is not None:
            last_R, last_R_idx = R, i
            R_use = R
        elif i - last_R_idx <= max_smooth_frames:
            R_use = last_R
        else:
            R_use = None
        smoothed[fid] = {"left": L_use, "right": R_use}
    return smoothed


def _bbox_center(bbox):
    x1, y1, x2, y2 = bbox
    return ((x1 + x2) * 0.5, (y1 + y2) * 0.5)


def _in_bbox(xy, bbox, margin: float = 20.0):
    x, y = xy[0], xy[1]
    x1, y1, x2, y2 = bbox
    return (x1 - margin) <= x <= (x2 + margin) and (y1 - margin) <= y <= (y2 + margin)


def _empty_result(video_path, meta, sample_fps, log_lines, reason):
    return {
        "video_path": str(video_path),
        "video_meta": meta,
        "sample_fps": sample_fps,
        "frame_paths": [],
        "wall_id": None,
        "homography_inliers": 0,
        "candidates": [],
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
        "log": log_lines,
    }
