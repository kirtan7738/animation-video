"""Machine checks on a finished video: format, sound level, black or frozen pictures, sudden jumps.

  check.py <video.mp4> [--settings project.json] [--cuts 3.2,6.4] [--stills 10.0-12.5] [--silent]

--cuts = cuts you planned; --stills = holds you planned. Exit 0 = pass, 1 = faults. A pass says nothing about hands, faces, story or taste.
"""
import argparse, re, subprocess, sys
import numpy as np
from common import probe, run, settings


def spans(err, a, b, end): s, e = ([float(x) for x in re.findall(k + r"[:=]\s*([\d.]+)", err)] for k in (a, b)); return [(x, e[i] if i < len(e) else end) for i, x in enumerate(s)]


def jumps(video, fps, cuts, w, h):
    W = 270; H = round(W * h / w / 30) * 30; p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", video, "-vf", f"scale={W}:{H}:flags=area,format=gray", "-f", "rawvideo", "-"], stdout=subprocess.PIPE); last, d = None, []
    while len(b := p.stdout.read(W * H)) == W * H:
        f = np.frombuffer(b, np.uint8).reshape(H, W).astype(np.int16)
        if last is not None: d.append(np.abs(f - last).reshape(H // 30, 30, W // 30, 30).mean((1, 3)))
        last = f
    out, planned = [], set()
    for c in cuts:  # only the one biggest change at a planned cut is the cut; a second one beside it is a flash
        w_ = [i for i in range(len(d)) if abs((i + 1) / fps - c) < 2.5 / fps]
        if w_: planned.add(max(w_, key=lambda i: d[i].mean()))
    for i in range(len(d)):
        t = (i + 1) / fps
        if i in planned: continue
        near = [d[j] for j in (i - 4, i - 3, i - 2, i + 2, i + 3, i + 4) if 0 <= j < len(d) and j not in planned]  # i-1 and i+1 are left out: a one-picture flash fills two of them
        if not near: continue
        lim = np.max(near, 0) * 2.5 + 6  # a fast move raises its neighbours too; a pop stands alone
        if (d[i] > lim).any(): y, x = np.unravel_index(np.argmax(d[i] - lim), lim.shape); out.append((float(d[i][y, x] - lim[y, x]), f"picture jumps at {t:.2f} s near x {round((x + .5) * 30 * w / W)}, y {round((y + .5) * 30 * h / H)}"))
    return [s for _, s in sorted(out, reverse=True)[:12]], len(out)


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); a.add_argument("video"); a.add_argument("--settings"); a.add_argument("--cuts", default=""); a.add_argument("--stills", default=""); a.add_argument("--silent", action="store_true")
    o = a.parse_args(); S = settings(o.settings); I = probe(o.video); bad = []; end = float(I["format"]["duration"]); ok = [tuple(map(float, x.split("-"))) for x in o.stills.split(",") if x]
    v = next((s for s in I["streams"] if s["codec_type"] == "video"), None); au = next((s for s in I["streams"] if s["codec_type"] == "audio"), None)
    if not v: raise SystemExit("no picture in this file")
    n, m = map(int, v["avg_frame_rate"].split("/")); fps = n / m
    for name, got, want in (("size", f'{v["width"]}x{v["height"]}', f'{S["width"]}x{S["height"]}'), ("video codec", v["codec_name"], S["video_codec"]), ("pixel format", v["pix_fmt"], S["pixel_format"])):
        if got != want: bad.append(f"{name}: {got}, expected {want}")
    want = S["fps"] if isinstance(S["fps"], list) else [S["fps"]]
    if round(fps, 3) not in want: bad.append(f"pictures a second: {round(fps, 3):g}, expected {' or '.join(map(str, want))}")
    e = run(["ffmpeg", "-hide_banner", "-i", o.video, "-vf", f'blackdetect=d=0.05:pix_th=0.10,freezedetect=n=0.0005:d={S["longest_still"]}', "-an", "-f", "null", "-"])[2]
    planned = lambda s: any(x - .05 <= s[0] and s[1] <= y + .05 for x, y in ok)
    bad += [f"black picture {s:.2f}-{t:.2f} s" for s, t in spans(e, "black_start", "black_end", end) if not planned((s, t))] + [f"nothing moves {s:.2f}-{t:.2f} s" for s, t in spans(e, "freeze_start", "freeze_end", end) if not planned((s, t))]
    if au:
        e = run(["ffmpeg", "-hide_banner", "-nostats", "-i", o.video, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"])[2]; e = e[e.rfind("Summary:"):]
        i, p = re.search(r"I:\s*(-?[\d.]+|-inf)\s*LUFS", e), re.search(r"Peak:\s*(-?[\d.]+|-inf)\s*dBFS", e); i, p = float(i[1]), float(p[1]); print(f"sound {i:.1f} LUFS, highest peak {p:.1f} dB")
        if abs(i - S["loudness"]) > S["loudness_tolerance"]: bad.append(f'sound level {i:.1f} LUFS, expected {S["loudness"]} (+-{S["loudness_tolerance"]})')
        if p > S["true_peak_max"]: bad.append(f'highest peak {p:.1f} dB, must be {S["true_peak_max"]} or lower')
    elif not o.silent: bad.append("no sound (use --silent if that is planned)")
    j, k = jumps(o.video, fps, [float(c) for c in o.cuts.split(",") if c], v["width"], v["height"]); print(f"{end:.2f} s, {k} sudden changes to look at"); [print("  look:", x) for x in j]
    lo, hi = S.get("between_lengths", (0, 0))
    if lo < end < hi: print(f"  look: {end:.0f} s lies between the two lengths that did best in our study of short relationship videos (up to {lo} s, over {hi} s)")
    print("CHECK PASS" if not bad else "CHECK FAIL"); [print("  -", b) for b in bad]; return 1 if bad else 0


if __name__ == "__main__": sys.stdout.reconfigure(encoding="utf-8"); sys.exit(main())
