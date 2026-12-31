"""Check every line of words BEFORE the render: width, phone safe area, reading time, size, contrast, lines on top of each other.

  words.py <words.json> [--settings project.json]

words.json: {"font": "C:/…/Font.ttf", "words": [
  {"text": "I'm fine.", "in": 0, "out": 2, "x": 540, "y": 400, "size": 84, "align": "center", "color": "#ffffff", "picture": "still-of-this-moment-without-the-words.png"}]}
x, y = the anchor and the baseline in film pixels. in/out = the seconds it is fully readable. "group": lines read together share one name and their time is counted together.
"font" and "picture" can also be given per line. Without a picture the contrast is not checked, and the tool says so. Exit 0 = pass, 1 = faults.
"""
import argparse, json, statistics, sys
from pathlib import Path
from PIL import Image, ImageColor, ImageFont
from common import settings


def lum(c):
    v = [x / 255 for x in c[:3]]; v = [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in v]; return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); a.add_argument("words"); a.add_argument("--settings"); o = a.parse_args()
    S = settings(o.settings); p = Path(o.words); D = json.loads(p.read_text(encoding="utf-8")); W = D["words"]; bad, unseen = [], []; sa = S["safe_area"]; R = S["reading"]
    rel = lambda f: f if Path(f).is_absolute() else p.parent / f
    for w in W:
        f = w.get("font", D.get("font"))
        if not f: raise SystemExit("words.json needs a font file")
        n = ImageFont.truetype(str(rel(f)), w["size"]).getlength(w["text"]); al = w.get("align", "center")
        l = w["x"] - (n / 2 if al == "center" else n if al == "right" else 0); w["box"] = (l, w["y"] - .8 * w["size"], l + n, w["y"] + .25 * w["size"]); name = f'"{w["text"]}" at {w["in"]:g} s'; x0, y0, x1, y1 = w["box"]
        for side, over in (("left", sa["left"] - x0), ("right", x1 - (S["width"] - sa["right"])), ("top", sa["top"] - y0), ("bottom", y1 - (S["height"] - sa["bottom"]))):
            if over > 1: bad.append(f"{name}: {over:.0f} px past the {side} line")
        if w["size"] < S["min_font_px"] and not w.get("small_print"): bad.append(f'{name}: {w["size"]} px is small, use {S["min_font_px"]} or more (or mark it "small_print")')
        if w.get("picture"):
            im = Image.open(rel(w["picture"])).convert("RGB"); k = im.width / S["width"]; c = im.crop(tuple(round(v * k) for v in (max(0, x0), max(0, y0), min(S["width"], x1), min(S["height"], y1)))).resize((60, 12)); px = c.load()
            T = lum(ImageColor.getrgb(w.get("color", "#ffffff"))); r = sorted((max(T, b) + .05) / (min(T, b) + .05) for b in (lum(px[i, j]) for i in range(60) for j in range(12))); low = r[len(r) // 5]
            if low < S["min_contrast"]: bad.append(f'{name}: hard to read on its background (contrast {low:.1f}, needs {S["min_contrast"]})')
        else: unseen.append(w["text"])
    G = {}
    for i, w in enumerate(W): G.setdefault(w.get("group", f"#{i}"), []).append(w)
    for g in G.values():
        n = sum(len(w["text"].split()) for w in g); need = max(R["min"], R["start"] + R["per_word"] * n); has = max(w["out"] for w in g) - min(w["in"] for w in g)
        if has + .01 < need: bad.append(f'"{" / ".join(w["text"] for w in g)}": up {has:.1f} s, needs {need:.1f} s to read')
    for i, a1 in enumerate(W):
        for b in W[i + 1:]:
            if min(a1["out"], b["out"]) - max(a1["in"], b["in"]) > .05 and min(a1["box"][2], b["box"][2]) > max(a1["box"][0], b["box"][0]) and min(a1["box"][3], b["box"][3]) - max(a1["box"][1], b["box"][1]) > .12 * min(a1["size"], b["size"]): bad.append(f'"{a1["text"]}" and "{b["text"]}" are on top of each other')
    order = sorted(G.values(), key=lambda g: min(w["in"] for w in g)); up = lambda g: max(w["out"] for w in g) - min(w["in"] for w in g); hook = S.get("hook_seconds", 0); look = ""
    if order and up(order[0]) + .01 < hook:
        say = f'the hook "{" / ".join(w["text"] for w in order[0])}" stays {up(order[0]):.1f} s, it needs about {hook:g} s'
        if len(order) > 1 and min(w["in"] for w in order[1]) - max(w["out"] for w in order[0]) <= .5: look = say + ". Fine only when the next line finishes the same hook"
        else: bad.append(say)
    print(f"{len(W)} lines:", "WORDS FAIL" if bad else "WORDS PASS" + (", BUT THE CONTRAST WAS NOT CHECKED" if unseen else "")); [print("  -", b) for b in bad]
    if look: print("  look:", look)
    if unseen: print(f"  contrast NOT checked for {len(unseen)} line(s), no picture given:", "; ".join(unseen[:6]))
    return 1 if bad else 0


if __name__ == "__main__": sys.stdout.reconfigure(encoding="utf-8"); sys.exit(main())
