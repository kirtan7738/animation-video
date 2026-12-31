# animation-video

A skill for Claude Code that helps make animated videos (reels, shorts, explainers, app promos) with fewer repairs. It works for any topic, style and drawing program.

**Main idea:** find the fault before the render. Story, look, hands, movement and words are checked in stills and drafts first, and a "stranger" who knows nothing about the film must be able to say its message.

## What is inside
| File | What it is for |
|---|---|
| `SKILL.md` | The steps, from the message to the finished video |
| `script.md` | From an idea to a script: shape, story, hook, timestamps, checks. Can be used alone |
| `faults.md` | Faults that really happened, how to see them, how to fix them |
| `hooks.md` | The first three seconds: six kinds of hook counted in 70 successful videos, how to write one, how to test it |
| `hooks-70.md` | All 70 openings one by one, sorted by kind |
| `places.md` | Ten points that make any place believable: street, room, bus, forest and more, in any style |
| `details.md` | Shot sheet, person sheet, walking, weather, sound, and the realistic look |
| `examples/` | A tested 3D street that shows all ten points |
| `viewer.md` | Questions for the stranger and for the fault checker |
| `project-settings.md` | A page to fill in for each project |
| `tools/` | Script times, close-ups, movement strips, word checks, checks of the finished video |
| `changes.md` | What changed and why |

## Install
```
git clone https://github.com/kirtan7738/animation-video.git ~/.claude/skills/animation-video
```
The tools need Python with `numpy` and `Pillow`, `ffmpeg`, and Node for `reuse.mjs`.

## Use
Start Claude Code and ask for an animated video, or type `/animation-video`.

The skill is improved after every video. It lowers the number of repairs; it does not promise a perfect film.
