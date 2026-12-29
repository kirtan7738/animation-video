"""Pictures to look at. <source> = a video, one picture, or a folder of pictures (add --fps N if the folder is the WHOLE film cut into frames;
without it t is the number of the picture, counted from 1).

  look.py whole <source>                          sheets of the whole film in a folder with a neutral name (for the new viewer, and for you)
  look.py zoom  <source> <out.jpg> <t:x:y:size>…  close-ups; x, y = middle of the square, in pixels of that picture
  look.py strip <source> <out.jpg> <from-to> [--per-second 12] [--crop x:y:size]   every step of one movement, in order
  look.py opening <source> <out.jpg>              the first 3 seconds, and how much of the picture moves in the first 2 (a hint, no pass: snow and a moving camera count too)
"""
import argparse, sys
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFont
from common import Source, plain_folder


def tile(items, cols, gap=8, head=36):
    w, h = items[0][1].size; rows = -(-len(items) // cols)
    s = Image.new("RGB", (cols * (w + gap), rows * (h + head + gap)), "white"); d = ImageDraw.Draw(s); f = ImageFont.load_default(24)
    for i, (label, im) in enumerate(items):
        x, y = i % cols * (w + gap), i // cols * (h + head + gap); s.paste(im, (x, y + head)); d.text((x + 4, y + 4), label, fill="#111", font=f)
    return s


def cut(im, x, y, z):
    z = min(z, im.width, im.height); l, t = min(max(0, x - z / 2), im.width - z), min(max(0, y - z / 2), im.height - z)
    return im.crop((round(l), round(t), round(l + z), round(t + z)))


def many(fn, items):
    with ThreadPoolExecutor(4) as p: return list(p.map(fn, items))


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("mode", choices=["whole", "zoom", "strip", "opening"]); a.add_argument("source"); a.add_argument("rest", nargs="*")
    a.add_argument("--fps", type=float); a.add_argument("--every", type=float, default=1.5); a.add_argument("--per-second", type=float, default=12); a.add_argument("--crop")
    o = a.parse_intermixed_args(); src = Source(o.source, o.fps)
    if o.mode == "whole":
        if src.pics and not o.fps: T = list(range(1, len(src.pics) + 1))
        else:
            T = [i * .5 for i in range(6) if i * .5 < src.total]; t = 3.0
            while t < src.total - .3: T.append(round(t, 2)); t += o.every
            T.append(round(src.total - .1, 2))
        def one(t): im = src.at(t); return (f"{t}" if src.pics and not o.fps else f"{t:.1f} s", im.resize((round(720 * im.width / im.height), 720)) if im.height >= im.width else im.resize((620, round(620 * im.height / im.width))))
        pics = many(one, T); d = plain_folder(); n = 8
        for i in range(0, len(pics), n): f = d / f"{i // n + 1:02d}.jpg"; tile(pics[i:i + n], 4).save(f, quality=90); print(f)
        return
    if o.mode == "opening":
        if not o.rest: a.error("needs an output picture")
        if src.pics and not o.fps: a.error("needs a film: a video, or a folder with --fps")
        small = many(lambda t: np.asarray(src.at(t).convert("L").resize((108, 192), Image.BOX), float), [i / 10 for i in range(21)])
        m = np.mean([(np.abs(q - p) > 6).mean() for p, q in zip(small, small[1:])]) * 100  # measured on finished films: 2 to 4 % in the quiet ones; two with 7 and 8 % were called still as well, so a higher number is no pass
        print(f"moving in the first 2 s: {m:.1f} % of the picture" + (" - QUIET" if m < 5 else "")); o.mode, o.per_second, o.rest = "strip", 4, [o.rest[0], f"0-{min(3, src.total - .05):.2f}"]
    if len(o.rest) < 2: a.error("needs an output picture and at least one place or time range")
    out, *what = o.rest
    if o.mode == "zoom":
        def one(w): t, x, y, z = map(float, w.split(":")); return (f"{t:g} s", cut(src.at(t), x, y, z).resize((480, 480), Image.LANCZOS))
        tile(many(one, what), min(4, len(what))).save(out, quality=92)
    else:
        s, e = map(float, what[0].split("-")); n = max(2, round((e - s) * o.per_second) + 1); T = [s + (e - s) * i / (n - 1) for i in range(n)]
        def one(t):
            im = src.at(t)
            if o.crop: im = cut(im, *map(float, o.crop.split(":")))
            return (f"{t:.2f}", im.resize((round(im.width * 400 / im.height), 400), Image.LANCZOS))
        tile(many(one, T), 6).save(out, quality=92)
    print(out)


if __name__ == "__main__": sys.exit(main())
