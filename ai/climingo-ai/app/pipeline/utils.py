"""IO, types, shared utilities."""

from __future__ import annotations

import json
import subprocess
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import cv2
import numpy as np


def imread_unicode(path: Path | str) -> np.ndarray:
    """Korean / unicode path safe cv2.imread."""
    p = str(path)
    arr = np.fromfile(p, dtype=np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if img is None:
        raise FileNotFoundError(f"failed to read: {p}")
    return img


def imwrite_unicode(path: Path | str, img: np.ndarray, ext: str | None = None) -> None:
    """Korean / unicode path safe cv2.imwrite."""
    p = Path(path)
    use_ext = ext or p.suffix
    if not use_ext.startswith("."):
        use_ext = "." + use_ext
    ok, buf = cv2.imencode(use_ext, img, [int(cv2.IMWRITE_JPEG_QUALITY), 92])
    if not ok:
        raise RuntimeError(f"imencode failed: {p}")
    buf.tofile(str(p))


def extract_frames(video_path: Path, out_dir: Path, fps: float = 2.0) -> list[Path]:
    """ffmpeg → out_dir/frame_NNN.jpg, returns list sorted by frame_id."""
    out_dir.mkdir(parents=True, exist_ok=True)
    pattern = out_dir / "frame_%03d.jpg"
    cmd = [
        "ffmpeg", "-y", "-i", str(video_path),
        "-vf", f"fps={fps}",
        "-vsync", "vfr",
        "-q:v", "2",
        str(pattern),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"ffmpeg failed:\n{res.stderr[-500:]}")
    return sorted(out_dir.glob("frame_*.jpg"), key=lambda p: int(p.stem.split("_")[-1]))


def video_meta(video_path: Path) -> dict:
    """ffprobe → {width, height, fps, duration_sec, n_frames}."""
    cmd = [
        "ffprobe", "-v", "error",
        "-select_streams", "v:0",
        "-show_entries", "stream=width,height,r_frame_rate,nb_frames,duration",
        "-of", "json",
        str(video_path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"ffprobe failed: {res.stderr}")
    info = json.loads(res.stdout)["streams"][0]
    num, den = info["r_frame_rate"].split("/")
    fps = float(num) / float(den) if float(den) > 0 else 0.0
    return {
        "width": int(info["width"]),
        "height": int(info["height"]),
        "fps": fps,
        "duration_sec": float(info.get("duration", 0)),
        "n_frames": int(info.get("nb_frames", 0)) or None,
    }


@dataclass
class ProblemEntry:
    problem_id: str
    wall_id: str
    name: str
    color: str
    number: int
    top_hold_embedding: np.ndarray
    top_hold_color_hint: str

    level: int = 0
    top_x: int = 0
    top_y: int = 0
    registered_color_hist: dict | None = None
    sticker_anchor: dict | None = None
    top_hold_anchor: dict | None = None

    def to_dict(self) -> dict:
        d = {
            "problem_id": self.problem_id,
            "wall_id": self.wall_id,
            "name": self.name,
            "color": self.color,
            "number": self.number,
            "top_hold_embedding": self.top_hold_embedding.tolist(),
            "top_hold_color_hint": self.top_hold_color_hint,
            "level": self.level,
            "top_x": self.top_x,
            "top_y": self.top_y,
        }
        if self.registered_color_hist is not None:
            d["registered_color_hist"] = self.registered_color_hist
        if self.sticker_anchor is not None:
            d["sticker_anchor"] = self.sticker_anchor
        if self.top_hold_anchor is not None:
            d["top_hold_anchor"] = self.top_hold_anchor
        return d

    @classmethod
    def from_dict(cls, d: dict) -> "ProblemEntry":
        return cls(
            problem_id=d["problem_id"],
            wall_id=d["wall_id"],
            name=d["name"],
            color=d["color"],
            number=d["number"],
            top_hold_embedding=np.asarray(d["top_hold_embedding"], dtype=np.float32),
            top_hold_color_hint=d.get("top_hold_color_hint", "green"),
            level=int(d.get("level", 0)),
            top_x=int(d.get("top_x", 0)),
            top_y=int(d.get("top_y", 0)),
            registered_color_hist=d.get("registered_color_hist"),
            sticker_anchor=d.get("sticker_anchor"),
            top_hold_anchor=d.get("top_hold_anchor"),
        )


@dataclass
class ProblemDB:
    problems: dict[str, ProblemEntry] = field(default_factory=dict)

    def save(self, path: Path) -> None:
        data = {pid: p.to_dict() for pid, p in self.problems.items()}
        path.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")

    @classmethod
    def load(cls, path: Path) -> "ProblemDB":
        d = json.loads(path.read_text(encoding="utf-8"))
        return cls(problems={pid: ProblemEntry.from_dict(v) for pid, v in d.items()})


def cosine(a: np.ndarray, b: np.ndarray) -> float:
    """Cosine for L2-normalized vectors == dot product."""
    return float(np.dot(a, b))


def _coerce_keys(o):
    if isinstance(o, dict):
        return {(str(k) if not isinstance(k, (str, int, float, bool)) and k is not None else k): _coerce_keys(v)
                for k, v in o.items()}
    if isinstance(o, list):
        return [_coerce_keys(v) for v in o]
    if isinstance(o, tuple):
        return [_coerce_keys(v) for v in o]
    return o


def dump_json(data: Any, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    safe = _coerce_keys(data)
    path.write_text(json.dumps(safe, indent=2, ensure_ascii=False, default=str), encoding="utf-8")
