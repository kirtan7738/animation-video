// Repair without drawing everything again: keeps every finished picture whose drawing did not change.
//   node reuse.mjs <new film.mjs> <old film.mjs> <seconds> <fps> <old frames folder> <new frames folder>
// Both files export film(t) -> the drawing at second t as text (SVG, HTML or JSON), and may export DEFS. The old file must be exactly what the old frames were drawn from:
// copy the film's folder before you edit it. Frames are f_00000.jpg (or .png). The new folder must be new or empty: a picture left over from an earlier try would be kept by mistake.
import { existsSync, linkSync, copyFileSync, mkdirSync, readdirSync } from "node:fs"; import { join, resolve } from "node:path"; import { pathToFileURL } from "node:url";
const [n, o, sec, fps, from, to] = process.argv.slice(2); if (!to) { console.error("node reuse.mjs <new film.mjs> <old film.mjs> <seconds> <fps> <old frames> <new frames>"); process.exit(2); }
const A = await import(pathToFileURL(resolve(n)).href), B = await import(pathToFileURL(resolve(o)).href), N = Math.round(sec * fps), ext = readdirSync(from).find((f) => /^f_\d{5}\./.test(f))?.split(".").pop(), f = (d, i) => join(resolve(d), `f_${String(i).padStart(5, "0")}.${ext}`), draw = [];
if (!ext) throw new Error("no f_00000 pictures in " + from); if (existsSync(to) && readdirSync(to).length) throw new Error(to + " is not empty"); if (JSON.stringify(A.DEFS) !== JSON.stringify(B.DEFS)) throw new Error("DEFS changed: every picture must be drawn again");
mkdirSync(to, { recursive: true }); for (let i = 0; i < N; i++) { const t = i / fps; if (existsSync(f(from, i)) && A.film(t) === B.film(t)) { try { linkSync(f(from, i), f(to, i)); } catch { copyFileSync(f(from, i), f(to, i)); } } else draw.push(i); }
const runs = []; for (const i of draw) if (runs.at(-1)?.[1] === i - 1) runs.at(-1)[1] = i; else runs.push([i, i]);
console.log(`${N - draw.length} kept, ${draw.length} to draw:`, runs.map(([p, q]) => `${(p / fps).toFixed(2)}-${(q / fps).toFixed(2)} s`).join(", ") || "nothing");
