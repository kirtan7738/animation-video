"""Check the timestamps, hook, small hooks, words and length of a script BEFORE anything is drawn.

  script.py <script.md> [--draw] [--settings project.json]

Reads the first table whose first column is "Seconds" (rows like | 0 to 3.6 | ... |, or 0-3.6). Spoken words must stand in "double quotes" in the column "Words".
Exit 0 = pass, 1 = faults. "look" lines are hints. SCRIPT PASS is about times and words only: it cannot judge the story, the hook or whether it is funny.
--draw: use it before any finished drawing. It also fails without the line "**Viewers:** 7, 8" (two new viewers, each 7 or more of 10 sure).
"""
import argparse, re, sys
from pathlib import Path
from common import settings


def table(text):
    head, rows = None, []
    for l in text.splitlines():
        c = [x.strip() for x in l.strip().strip("|").split("|")] if l.strip().startswith("|") else None
        if head is None:
            if c and re.match(r"(?i)\**\s*(seconds|time)", c[0]) and any(re.search(r"(?i)word", x) for x in c): head = c
        elif c is None: break
        elif not re.fullmatch(r"[\s:|-]*", "".join(c)): rows.append(c)
    return head, rows


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); a.add_argument("script"); a.add_argument("--settings"); a.add_argument("--draw", action="store_true"); o = a.parse_args()
    S = settings(o.settings); text = Path(o.script).read_text(encoding="utf-8"); head, raw = table(text); bad, look = [], []
    if not raw: raise SystemExit('no table with the columns "Seconds" and "Words" found')
    col = next(i for i, h in enumerate(head) if re.search(r"(?i)word", h)); R = []
    for c in raw:
        m = re.match(r"\D*?(\d+(?:\.\d+)?)\s*(?:to|-|–|—)\s*(\d+(?:\.\d+)?)", c[0])
        if not m: bad.append(f'cannot read the seconds in "{c[0]}"'); continue
        q = re.findall(r'["“]([^"“”]+)["”]', c[col].replace("*", "")) if len(c) > col else []; R.append((float(m[1]), float(m[2]), sum(len(re.findall(r"[\w'’]+", x)) for x in q), " / ".join(q), c[col] if len(c) > col else ""))
    if not R: raise SystemExit("no row with seconds could be read")
    if R[0][0] > 0: bad.append(f"starts at {R[0][0]:g} s, not at 0")
    for (s, e, *_), (s2, *_2) in zip(R, R[1:]):
        if abs(s2 - e) > .11: bad.append(f"{'gap' if s2 > e else 'overlap'} between {e:g} s and {s2:g} s")
    for s, e, n, q, w in R:
        d = e - s
        if d <= 0: bad.append(f"{s:g} to {e:g} s: the end is not after the start"); continue
        if n and n / d > 2.8: bad.append(f'{s:g} to {e:g} s: {n} words need about {n / 2.5:.1f} s to say, there are {d:.1f} s ("{q}")')
        elif n and d + .01 < max(S["reading"]["min"], S["reading"]["start"] + S["reading"]["per_word"] * n): bad.append(f'{s:g} to {e:g} s: too short to read "{q}"')
        if n and "**" not in w: look.append(f'{s:g} to {e:g} s: no key word in bold')
        if not n and not re.search(r"(?i)\bnone\b|^\W*$", w): bad.append(f'{s:g} to {e:g} s: write spoken words in "double quotes", or None: {w[:50]}')
    ask = next((i for i, h in enumerate(head) if re.search(r"(?i)\bask", h)), None)
    if ask is None: look.append('no column "The viewer now asks": which small question keeps them watching after each part?')
    else: bad += [f"{c[0]}: no small hook, what does the viewer ask now?" for c in raw[:-1] if len(c) <= ask or not re.search(r"\w", c[ask]) or re.fullmatch(r"(?i)\W*(none|nothing)\W*", c[ask])]
    s, e, n, q, _ = R[0]; hook = S.get("hook_seconds", 3)
    if e - s + .01 < hook: bad.append(f"the hook lasts {e - s:.1f} s, it needs {hook:g} s or more")
    if 9 < n <= 12: look.append(f"the hook has {n} words, 9 or fewer are easier")
    if n > 12: bad.append(f"the hook has {n} words, 9 or fewer are easy to take in")
    if not n: look.append("no words in the hook: the first picture must explain itself")
    end = R[-1][1]; total = sum(r[2] for r in R); lo, hi = S.get("between_lengths", (20, 45)); m = re.search(r"(?i)length\W*(\d+(?:\.\d+)?)", text)
    if m and abs(float(m[1]) - end) > .5: bad.append(f"the text says {m[1]} s, the table ends at {end:g} s")
    if lo < end < hi: look.append(f"{end:g} s lies between the two lengths that did best (up to {lo} s, over {hi} s)")
    long = [r for r in R if r[1] - r[0] > (4 if end <= lo else 8)]
    look += [f"{r[0]:g} to {r[1]:g} s is one long part: what new thing happens inside it?" for r in long]
    if end <= lo and total > 25: look.append(f"{total} spoken words in {end:g} s: a short film needs 25 or fewer")
    v = re.search(r"(?im)^\W*viewers\W*(.*)$", text); v = [float(x) for x in re.findall(r"(?<![\d.])\d+(?:\.\d+)?", v[1].split("(")[0])] if v else []
    story = "" if len(v) > 1 and min(v) >= 7 else f"a viewer is only {min(v):g} of 10 sure, 7 needed" if v and min(v) < 7 else "STORY NOT TESTED: two new viewers must be 7 of 10 sure before anything is drawn"
    if story: (bad if o.draw else look).append(story)
    for name in ("facts", "the main thing", "changes of mind"):
        if not re.search(rf"(?im)^\W*{name}\W*\w", text): look.append(f'no line "{name.capitalize()}": see script.md, section 8')
    print(f"{len(R)} parts, {end:g} s, {total} spoken words, hook {R[0][1] - R[0][0]:.1f} s:", "SCRIPT PASS" if not bad else "SCRIPT FAIL"); [print("  -", b) for b in bad]; [print("  look:", x) for x in look]
    return 1 if bad else 0


if __name__ == "__main__": sys.stdout.reconfigure(encoding="utf-8"); sys.exit(main())
