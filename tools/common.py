"""Shared by the tools: settings, and one way to get a picture at a second from a video or from a folder of pictures."""
import json, re, subprocess, tempfile, uuid
from pathlib import Path
from PIL import Image

IMG = {".png", ".jpg", ".jpeg", ".webp"}


def settings(path=None):
    s = json.loads((Path(__file__).parent / "settings.json").read_text(encoding="utf-8"))
    for k, v in (json.loads(Path(path).read_text(encoding="utf-8")) if path else {}).items():
        s[k] = {**s[k], **v} if isinstance(s.get(k), dict) else v
    return s


def run(cmd):
    r = subprocess.run([str(c) for c in cmd], capture_output=True)
    return r.returncode, r.stdout, r.stderr.decode("utf-8", "replace")


def probe(video):
    code, out, err = run(["ffprobe", "-v", "error", "-print_format", "json", "-show_streams", "-show_format", video])
    if code: raise SystemExit(f"cannot read {video}: {err.strip()}")
    return json.loads(out)


class Source:
    """at(t) gives the picture at second t. A folder with --fps is a film cut into frames; without it, picture n is number n, counted from 1."""
    def __init__(self, path, fps=None):
        self.path, self.fps, self.pics = Path(path), fps, None
        if self.path.is_dir():
            key = lambda p: [int(x) if x.isdigit() else x for x in re.split(r"(\d+)", p.name)]
            self.pics = sorted((p for p in self.path.iterdir() if p.suffix.lower() in IMG), key=key)
            if not self.pics: raise SystemExit(f"no pictures in {path}")
            self.total = len(self.pics) / fps if fps else len(self.pics)
        elif self.path.suffix.lower() in IMG: self.pics, self.total = [self.path], 1
        else:
            if not self.path.exists(): raise SystemExit(f"no such file: {path}")
            self.total = float(probe(self.path)["format"]["duration"])

    def at(self, t):
        if self.pics: return Image.open(self.pics[min(len(self.pics) - 1, max(0, round(t * self.fps) if self.fps else round(t) - 1))]).convert("RGB")
        with tempfile.TemporaryDirectory() as d:
            f = Path(d) / "p.png"; code, _, err = run(["ffmpeg", "-v", "error", "-y", "-ss", f"{max(0, t):.4f}", "-i", self.path, "-frames:v", "1", f])
            if code or not f.exists(): raise SystemExit(f"no picture at {t} s (the film is {self.total:.2f} s long) {err.strip()}")
            return Image.open(f).convert("RGB")


def plain_folder():
    """a new folder whose name says nothing about the film"""
    d = Path(tempfile.gettempdir()) / f"film-{uuid.uuid4().hex[:8]}"; d.mkdir(); return d
