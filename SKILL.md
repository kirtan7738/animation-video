---
name: animation-video
description: Use when making, changing, checking or repairing any animated video or its frames, in any style, topic or project (Remotion, SVG, canvas, three.js, Blender, HTML pictures joined with ffmpeg), including reels, shorts, explainers and app promos. Also when a rendered video has bad hands, faces, merged bodies, jumps, unreadable or cut words, an unclear story, a weak opening or ending, or keeps needing v2, v3, v4. Also for writing or judging only the script of a short video (hook, timestamps, story).
---

# Animation video

**Find the fault before the render.** A render only confirms what stills, close-ups and a stranger have already passed. The maker always understands their own film, so the maker's eye is never enough.

Project rules (CLAUDE.md, brand, licences) win over this skill. Read the project's `animation-settings.md`; if there is none, make it from `project-settings.md`.

## The steps
Copy this list into your todos. Each step ends with something the next step needs. Do not start a step before the one above has its result. Read the ten points at the top of `faults.md` before the first drawing.

| # | Step | Result you must have |
|---|---|---|
| 1 | **Script.** Work through `script.md`: shape, story, hook, timestamps, script check, cold read. **The selected hook leads the video:** one line from start to end, small hooks that keep the viewer curious, an ending that answers the hook with a surprise (section 5). Every row has seconds, what we see, words, sound, "because of that", "the viewer now asks". Before it: message in one sentence and the project's older videos. After it: `python tools/script.py`, and the section "Story and script" of `faults.md`. | script page in the form of `script.md` with the **opening line** (and the **product line**, below, when the product is part of the story), SCRIPT PASS, what the cold reader disliked + **user's yes** |
| 1b | **The whole film in plain shapes.** Few shots: up to 20 s usually 1 to 3, over 45 s a new picture about every 3 s, one main action each. Add the six answers of the shot sheet and check that the numbers fit (`details.md`, section 1). **With speech: record the lines now** and use their real lengths. Then draw all of it with no art: one flat colour per person, boxes for the place, the real words and times. Watch it at 12 pictures a second with the words hidden: who does what, and is the turn clear? Repair story, order and timing **here**. Then the **story test**: two new viewers see the plain stills with their sentences (`script.md`, section 9, point 4). **No finished drawing before both are 7 of 10 sure.** | shot list + voices + plain-shape draft; its time list is used to the end; `script.py --draw` passes |
| 2 | **Look.** Draw **5 or 6 frames of the look**, from different moments of this story: wide, close face, hands holding something, two people touching, dark, bright. A moment the story does not have: leave it out and say so. More than one look: 5 or 6 of each. Fill in the **place sheet** in `places.md` for every place first, in any style, and the **person sheet** and the **rig test** in `details.md`, sections 2 and 3, for every person. A realistic or 3D look: also its section 6. Writing a prompt for another AI app: also section 8. | place sheets + person sheets + frames shown + **user's yes**; then keep a copy of the drawing code |
| 3 | **Key frames.** Every scene with people starts with the **parts sheet**: each face, hand and leg alone and large (`details.md`, section 3). Then the **hardest shot first** (most hands, touching or turning): take it alone through steps 4 and 6 before drawing the others. If it cannot be made good, change the shot now. Then one still for every shot, full size, with the words, and one without them in another folder (for step 7). First picture: the list in `hooks.md`, section 5. Run `words.py` already now. Light plan per shot: where it comes from, what it falls on, one shadow direction. Draw each place with the ten points of its sheet (`places.md`, sections 2 and 3). | parts sheet you looked at + all stills, shown together |
| 4 | **Zoom check.** Read "People, hands, cloth" and "Places, light, things" in `faults.md`. Crop every face, hand, touch, foot, held thing, edge and line of words with `look.py zoom`. Whole figure first (the full still), then parts. Then the place check in `places.md`. Then the **fault checker**, prompt B in `viewer.md`. | close-up sheets **you opened**, and a fault list |
| 5 | **Stranger, on the key frames.** Prompt A in `viewer.md`, a new agent each time; write the start second of each still beside its number. Not passed after three rounds: stop polishing, tell the user, choose a simpler story together. | its answers, bad parts shown to the user + **user's yes** to the frames |
| 6 | **Movement and sound, before the render.** Do the six points under this table, in order. | one strip per movement; the opening matches its line; every sound at the second of its action |
| 7 | **Words check, before the render.** `words.py` for width, safe area, reading time, contrast. Read the words alone, in order: do they tell the message? Does each line fit the picture at that second? Every `look:` line answered. | WORDS PASS, with the contrast checked |
| 8 | **Render.** Ten full-size pictures through the real pipeline first. Then the whole film, able to continue after a stop. Tell the user the measured time left. | the video |
| 9 | **Check the video itself.** `check.py`, `look.py whole`, look at each jump it names, the sound events against the picture, then a **new** stranger. Then the script check (`script.md`, section 9) again, on the finished film: rules slip while drawing. | CHECK PASS + answers saved |
| 10 | **Repair.** Finish the whole fault list first. Fix the cause, look for the same fault in every shot. **Draft first:** steps 6 and 7 for the repaired shots **and the shots beside them**. Only then redraw the changed pictures (`reuse.mjs`) and do step 9. Never overwrite the old version. | a new version |
| 11 | **Hand over.** Cut the opening to the middle 3:4 (for 1080x1920: `ffmpeg -ss 1 -i film.mp4 -frames:v 1 -vf "crop=1080:1440:0:240" cover.png`) and open it: whole sentence and the main faces inside? A fault found here is looked for in **every** finished film of the project, not only this one. New file name; caption, first comment and posting day in the project's list. | cover picture you opened + the list filled in |
| 12 | **Improve this skill** (below). | new rows in `faults.md` |

**Step 6, in this order**
1. Read "Movement and shot changes" and "Sound and voice" in `faults.md`, and `details.md`, sections 3 to 5 (walking, cloth, weather, where a sound comes from).
2. Draw the whole film as a draft, 12 pictures a second, and lay the sound from the same time list. **Music:** where it starts, goes quiet, opens. **Effects:** the 3 to 5 that tell the story, under them one quiet background sound or nothing.
3. `look.py strip` for **every** turn, touch, pick-up, put-down, entrance and scene change. Look at the middle, not the ends.
4. Every arm swing, pick-up, change of front and back, and walk: draw that second at the **full rate of the film** and look at every picture (`--per-second` 30 or 60). At 12 a second a hand can be gone for 4 pictures and nobody sees it.
5. Prompt B on the strips. Then the list in `details.md`, section 7.
6. **Opening:** `look.py opening`, held beside the opening line, then the list in `hooks.md`, section 5. QUIET, or a second in which nothing you wrote can be seen: the first action starts earlier or gets bigger, now.

**Two lines to write out at step 1, every blank filled, and shown to the user:**
- **Opening line:** "At 0 s __ is already happening. By 1 s __ has moved or changed. By 2 s __. By 3 s the viewer wants to know __." Each blank is an action by a person or a thing in the story. Words appearing, a slow camera, snow, breathing and blinking are extra and fill no blank.
- **Product line** (when the product is part of the story, not when it is only branding, see `script.md`, section 1): "At __ s the person uses it to __. Because of that, __ changes. Without it the story would end with __. The viewer has the same need when __. The last words say what it does for them: __." Use only claims the project allows. If "without it" would end the same way, change the story before drawing.

**The user is away** (said so, or gave a time before which they cannot answer): make every result all the same, send it marked "not yet approved", and continue. Their absence removes the waiting, never the check. Steps 2 and 3 may then share the same frames.
**The same fault is still there after three tries:** stop drawing it again. Go down this list and take the first that works: a simpler action, another angle or crop, split or join the shot, drop the idea. Tell the user which one.
**No new agent can be started:** say that the cold read, the fault checker and the stranger (steps 1, 4, 5, 6, 9) were done by the maker only. Do not call them passed.

## Draw the film so it can be repaired
`film(t)` returns the drawing at second t as text, the same text every time: no chance, no clock. One time list feeds picture, words and sound. Finished pictures are saved one by one as `f_00000.jpg`, and drawing skips those that exist. `reuse.mjs` needs exactly this. For a renderer that cannot return text (canvas, 3D), save per shot and redraw whole shots.

## Tools
In `tools/` (Python needs numpy and Pillow; ffmpeg on the path). They take a video or a folder of pictures, so any program can make the frames. Run `--help` first.
```
python tools/script.py script.md
python tools/look.py zoom  film.mp4 out.jpg 3.2:540:900:300 7:620:1100:200
python tools/look.py strip draft/ out.jpg 6.5-7.5 --crop 540:1100:800 --fps 12
python tools/look.py strip film.mp4 out.jpg 6.5-7.0 --per-second 60
python tools/look.py opening draft/ out.jpg --fps 12
python tools/words.py words.json
python tools/check.py film.mp4 --cuts "3.2,6.4"
```
`script.py` times, hook and words of a script · `look.py` whole, zoom, strip, opening · `words.py` words before the render · `check.py` the finished file · `reuse.mjs` keeps unchanged pictures · `settings.json` default numbers, change them per project with `--settings`.

## Excuses that cost us a second render
| Thought | Truth |
|---|---|
| "The user said choose any look" | They choose by eye. Show 5 or 6 frames anyway. |
| "The sheet looks fine" | Small sheets hide bad hands. Open the close-ups. |
| "Start and end poses are right" | Faults live in the middle of the move. |
| "The checks pass" | They measure numbers. They cannot see a bad hug or a weak story. |
| "I will name it in the report" | A fault you can name before the render is repaired before the render. A user had to ask for legs we already knew were wrong. |
| "I'll fix the small one after the render" | A fix before the render costs seconds. |
| "I know what it means" | You wrote it. Ask the stranger. |
| "Each scene is funny on its own" | Then they are loose parts. Take one out: if the story still works, rewrite it before drawing. |
| "Only that spot changed" | A repair often breaks its neighbour. |
| "It is only the background" | An empty or floating place makes the whole film look cheap. |
| "No time for the viewer tonight" | It takes about a minute. A new render takes far longer. |

Say what you checked and what you could not (smooth movement, sound by ear, a real phone). CHECK PASS does not judge the jumps it lists: look at each one. Never say "no mistakes" or "perfect".

## While it renders
- Do not edit files the render is reading. Copy the film's folder first; `reuse.mjs` needs that copy.
- One heavy job at a time. Ask before using the graphics card if others need it. Low memory: fewer workers.
- Finish one video before the next, unless the user asks for several.

## Improve this skill after every video
The skill is never finished. When a video is done, or the user finds a fault:
1. Take each fault the user, a stranger or a check found **after** the step that should have caught it.
2. Add one row to the fitting section of `faults.md`, or sharpen the row that missed it. General words, no project names. The user's own words count most.
3. If a machine could catch it, improve a tool, and prove it on a video with that fault planted.
4. If a step failed to stop it, change the step. Remove what never helps, so the skill stays short.
5. Write one line in `changes.md` and tell the user what was added.
