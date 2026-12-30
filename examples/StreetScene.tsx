import { ThreeCanvas } from "@remotion/three";
import type React from "react";
import { useMemo } from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// A small lane that shows all ten detail points. Units are metres.
// Tested with remotion 4.0.533, three 0.188, @react-three/fiber 9.8. Render with --gl=angle.
// The last sky colour must equal the haze colour, or gaps at the horizon glow.
// Everything is still or driven by useCurrentFrame(). All randomness is seeded.
export type StreetPreset = "sunset" | "evening";

const LOOK = {
  sunset: { sky: ["#8FB6CF", "#F6D3A4", "#F2C594"], haze: "#F2C594", density: 0.026, sun: "#FFC98A", sunPower: 5.6, fill: "#D8DCE6", ground: "#B98A66", fillPower: 2.3, window: 0.25 },
  evening: { sky: ["#3D5275", "#7E93AE", "#8FA3B8"], haze: "#8FA3B8", density: 0.03, sun: "#F3B98E", sunPower: 1.1, fill: "#9DB4D6", ground: "#6D6470", fillPower: 2.1, window: 0.95 },
} as const;

// ---------- 3 procedural textures, 4 roughness, 5 normal maps ----------
type Draw = (color: CanvasRenderingContext2D, height: CanvasRenderingContext2D, rough: CanvasRenderingContext2D, size: number, rnd: (key: string) => number) => void;
const grey = (v: number) => `rgb(${Math.round(v * 255)},${Math.round(v * 255)},${Math.round(v * 255)})`;
const canvas = (size: number) => {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  return c;
};

// The height picture becomes the normal map, so grooves in the colour and grooves in the light always match.
const normalFromHeight = (source: HTMLCanvasElement, strength: number) => {
  const size = source.width;
  const h = source.getContext("2d")!.getImageData(0, 0, size, size).data;
  const out = canvas(size);
  const ctx = out.getContext("2d")!;
  const image = ctx.createImageData(size, size);
  const at = (x: number, y: number) => h[(((y + size) % size) * size + ((x + size) % size)) * 4] / 255;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (at(x - 1, y) - at(x + 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const len = Math.hypot(dx, dy, 1);
      const i = (y * size + x) * 4;
      image.data[i] = (dx / len) * 127.5 + 127.5;
      image.data[i + 1] = (dy / len) * 127.5 + 127.5;
      image.data[i + 2] = (1 / len) * 127.5 + 127.5;
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return out;
};

const makeMaterial = (name: string, draw: Draw, normal: number, repeat: [number, number] = [1, 1]) => {
  const size = 1024;
  const [color, height, rough] = [canvas(size), canvas(size), canvas(size)];
  draw(color.getContext("2d")!, height.getContext("2d", { willReadFrequently: true })!, rough.getContext("2d")!, size, (key) => random(`${name}-${key}`));
  const texture = (c: HTMLCanvasElement, isColor = false) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
    t.anisotropy = 8;
    if (isColor) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  return new THREE.MeshStandardMaterial({ map: texture(color, true), normalMap: texture(normalFromHeight(height, normal)), roughnessMap: texture(rough), roughness: 1, metalness: 0 });
};

const bricks: Draw = (c, h, r, size, rnd) => {
  const rows = 26, cols = 9, rh = size / rows, cw = size / cols, gap = 5;
  c.fillStyle = "#CDB69B"; h.fillStyle = grey(0.25); r.fillStyle = grey(1);
  for (const x of [c, h, r]) x.fillRect(0, 0, size, size);
  for (let y = 0; y < rows; y++) for (let i = -1; i <= cols; i++) {
    const k = `${y}-${(i + cols) % cols}`, x = (i + (y % 2) / 2) * cw;
    c.fillStyle = `hsl(${14 + rnd(`h${k}`) * 10} ${38 + rnd(`s${k}`) * 14}% ${46 + rnd(`l${k}`) * 14}%)`;
    h.fillStyle = grey(0.72 + rnd(`z${k}`) * 0.2); r.fillStyle = grey(0.78 + rnd(`r${k}`) * 0.18);
    for (const g of [c, h, r]) { g.beginPath(); g.roundRect(x + gap / 2, y * rh + gap / 2, cw - gap, rh - gap, 5); g.fill(); }
  }
};
const plaster = (base: [number, number, number]): Draw => (c, h, r, size, rnd) => {
  c.fillStyle = `hsl(${base[0]} ${base[1]}% ${base[2]}%)`; h.fillStyle = grey(0.5); r.fillStyle = grey(0.92);
  for (const x of [c, h, r]) x.fillRect(0, 0, size, size);
  for (let i = 0; i < 900; i++) {
    const x = rnd(`x${i}`) * size, y = rnd(`y${i}`) * size, w = 20 + rnd(`w${i}`) * 90, up = rnd(`u${i}`) > 0.5;
    c.fillStyle = `hsl(${base[0]} ${base[1]}% ${base[2] + (up ? 5 : -5)}% / .10)`; h.fillStyle = up ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.05)"; r.fillStyle = up ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.05)";
    for (const g of [c, h, r]) { g.beginPath(); g.ellipse(x, y, w, w * 0.35, rnd(`a${i}`) * 3.14, 0, 6.29); g.fill(); }
  }
};
const cobbles: Draw = (c, h, r, size, rnd) => {
  const n = 11, s = size / n;
  c.fillStyle = "#6B5F58"; h.fillStyle = grey(0.1); r.fillStyle = grey(1);
  for (const x of [c, h, r]) x.fillRect(0, 0, size, size);
  for (let y = 0; y < n; y++) for (let i = -1; i <= n; i++) {
    const k = `${y}-${(i + n) % n}`, x = (i + (y % 2) / 2) * s, w = s - 9, ht = s - 9;
    const dome = h.createRadialGradient(x + s / 2, y * s + s / 2, 4, x + s / 2, y * s + s / 2, s * 0.62);
    dome.addColorStop(0, grey(0.95)); dome.addColorStop(0.65, grey(0.8)); dome.addColorStop(1, grey(0.2));
    c.fillStyle = `hsl(${24 + rnd(`h${k}`) * 16} ${8 + rnd(`s${k}`) * 8}% ${50 + rnd(`l${k}`) * 14}%)`; h.fillStyle = dome; r.fillStyle = grey(0.5 + rnd(`r${k}`) * 0.35);
    for (const g of [c, h, r]) { g.beginPath(); g.roundRect(x + 4.5, y * s + 4.5, w, ht, 20); g.fill(); }
  }
};
// Worn tar: old patches are smoother than the rest.
const asphalt: Draw = (c, h, r, size, rnd) => {
  c.fillStyle = "#57534F"; h.fillStyle = grey(0.5); r.fillStyle = grey(0.95);
  for (const x of [c, h, r]) x.fillRect(0, 0, size, size);
  for (let i = 0; i < 9000; i++) { const v = rnd(`v${i}`), x = rnd(`x${i}`) * size, y = rnd(`y${i}`) * size; c.fillStyle = v > 0.5 ? "rgba(255,240,220,.10)" : "rgba(0,0,0,.14)"; h.fillStyle = v > 0.5 ? "rgba(255,255,255,.3)" : "rgba(0,0,0,.3)"; c.fillRect(x, y, 3, 3); h.fillRect(x, y, 3, 3); }
  for (let i = 0; i < 2; i++) { const x = rnd(`px${i}`) * size, y = rnd(`py${i}`) * size; c.fillStyle = "rgba(40,36,34,.35)"; r.fillStyle = grey(0.55); for (const g of [c, r]) { g.beginPath(); g.ellipse(x, y, 90, 50, i, 0, 6.29); g.fill(); } }
};

// ---------- 7 contact shadows and 9 decals are transparent pictures laid over the surfaces ----------
const overlay = (paint: (ctx: CanvasRenderingContext2D, size: number) => void) => {
  const c = canvas(512);
  paint(c.getContext("2d")!, 512);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
};
const makeOverlays = () => ({
  corner: overlay((g, s) => { const f = g.createLinearGradient(0, s, 0, 0); f.addColorStop(0, "rgba(38,22,26,.62)"); f.addColorStop(0.35, "rgba(38,22,26,.22)"); f.addColorStop(1, "rgba(38,22,26,0)"); g.fillStyle = f; g.fillRect(0, 0, s, s); }),
  blob: overlay((g, s) => { const f = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); f.addColorStop(0, "rgba(30,18,24,.7)"); f.addColorStop(0.5, "rgba(30,18,24,.35)"); f.addColorStop(1, "rgba(30,18,24,0)"); g.fillStyle = f; g.fillRect(0, 0, s, s); }),
  streaks: overlay((g, s) => { for (let i = 0; i < 26; i++) { const x = random(`sx${i}`) * s, w = 4 + random(`sw${i}`) * 18, len = s * (0.25 + random(`sl${i}`) * 0.7), f = g.createLinearGradient(0, 0, 0, len); f.addColorStop(0, "rgba(62,48,44,.38)"); f.addColorStop(1, "rgba(62,48,44,0)"); g.fillStyle = f; g.fillRect(x, 0, w, len); } }),
  faded: overlay((g, s) => { for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(245,228,202,.22)"; g.beginPath(); g.ellipse(s * (0.2 + random(`fx${i}`) * 0.6), s * (0.2 + random(`fy${i}`) * 0.6), 20 + random(`fw${i}`) * 50, 12 + random(`fh${i}`) * 26, random(`fa${i}`) * 3, 0, 6.29); g.fill(); } }),
});

// Curtains and a warm glow, so a window never looks like an empty hole.
const makeGlass = (power: number) => {
  const c = canvas(256);
  const g = c.getContext("2d")!;
  const glow = g.createLinearGradient(0, 0, 0, 256);
  glow.addColorStop(0, "#FFD48A"); glow.addColorStop(1, "#A8622F");
  g.fillStyle = glow; g.fillRect(0, 0, 256, 256);
  for (const side of [0, 1]) for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? "rgba(255,240,214,.75)" : "rgba(214,178,140,.75)"; g.fillRect(side ? 256 - (i + 1) * 13 : i * 13, 0, 13, 256); }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: "#FFFFFF", emissiveIntensity: power, roughness: 0.15 });
};

type Vec = [number, number, number];
type Kit = ReturnType<typeof makeKit>;
const makeKit = (preset: StreetPreset) => {
  const plain = (color: string, roughness: number, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  return {
    ...makeOverlays(),
    brick: makeMaterial("brick", bricks, 2.4), ochre: makeMaterial("ochre", plaster([36, 52, 68]), 1.6), rose: makeMaterial("rose", plaster([14, 42, 68]), 1.6), cream: makeMaterial("cream", plaster([42, 48, 80]), 1.6),
    cobble: makeMaterial("cobble", cobbles, 3.2, [3, 19]), tar: makeMaterial("tar", asphalt, 1.4, [1, 24]),
    wood: plain("#8A5A3C", 0.75), green: plain("#4F7A68", 0.55), stone: plain("#D9C6A8", 0.88), satin: plain("#3B3A40", 0.35, 0.6), red: plain("#B4503A", 0.4), cloth: plain("#C9603F", 0.95), clothLight: plain("#F0DDBB", 0.95), rubber: plain("#26232A", 0.8), steel: plain("#9AA0A6", 0.3, 0.8), tank: plain("#5B6B78", 0.6),
    glass: makeGlass(LOOK[preset].window),
  };
};

// ---------- 1 bevels: every box has a rounded edge that catches the sun ----------
const Block: React.FC<{ size: Vec; at?: Vec; turn?: Vec; bevel?: number; material: THREE.Material }> = ({ size, at = [0, 0, 0], turn = [0, 0, 0], bevel = 0.03, material }) => {
  const [w, h, d] = size;
  const geometry = useMemo(() => new RoundedBoxGeometry(w, h, d, 3, Math.min(bevel, w / 2.1, h / 2.1, d / 2.1)), [w, h, d, bevel]);
  return <mesh geometry={geometry} material={material} position={at} rotation={turn} castShadow receiveShadow />;
};
const Sheet: React.FC<{ size: [number, number]; at: Vec; turn?: Vec; material: THREE.Material }> = ({ size, at, turn = [0, 0, 0], material }) => (
  <mesh position={at} rotation={turn} material={material} receiveShadow><planeGeometry args={size} /></mesh>
);
const Rod: React.FC<{ r: number; length: number; at: Vec; turn?: Vec; material: THREE.Material }> = ({ r, length, at, turn = [0, 0, 0], material }) => (
  <mesh position={at} rotation={turn} material={material} castShadow receiveShadow><cylinderGeometry args={[r, r, length, 20]} /></mesh>
);

// ---------- 2 modular parts. The wall faces +x and one bay is 3 x 3 metres ----------
const FACE: Vec = [0, Math.PI / 2, 0];
const Window: React.FC<{ kit: Kit; y: number }> = ({ kit, y }) => (
  <group position={[0, y, 0]}>
    <Block size={[0.08, 1.5, 1.0]} at={[-0.02, 0, 0]} material={kit.glass} />
    <Block size={[0.16, 0.12, 1.26]} at={[0.04, 0.8, 0]} material={kit.stone} />
    <Block size={[0.28, 0.12, 1.36]} at={[0.09, -0.8, 0]} material={kit.stone} />
    <Block size={[0.14, 1.6, 0.1]} at={[0.04, 0, -0.55]} material={kit.stone} />
    <Block size={[0.14, 1.6, 0.1]} at={[0.04, 0, 0.55]} material={kit.stone} />
    <Block size={[0.08, 1.5, 0.05]} at={[0.05, 0, 0]} material={kit.wood} bevel={0.015} />
    <Block size={[0.08, 0.05, 1.0]} at={[0.05, 0.15, 0]} material={kit.wood} bevel={0.015} />
    <Block size={[0.06, 1.5, 0.46]} at={[0.08, 0, -0.86]} turn={[0, 0.16, 0]} material={kit.green} />
    <Block size={[0.06, 1.5, 0.46]} at={[0.08, 0, 0.86]} turn={[0, -0.16, 0]} material={kit.green} />
    <Sheet size={[1.3, 1.3]} at={[0.012, -1.5, 0]} turn={FACE} material={kit.streaks} />
  </group>
);
const Balcony: React.FC<{ kit: Kit; y: number }> = ({ kit, y }) => (
  <group position={[0.45, y, 0]}>
    <Block size={[0.95, 0.14, 2.3]} material={kit.stone} />
    <Block size={[0.05, 0.05, 2.2]} at={[0.42, 0.95, 0]} material={kit.satin} bevel={0.02} />
    {new Array(12).fill(0).map((_, i) => <Rod key={i} r={0.014} length={0.9} at={[0.42, 0.5, -1.05 + i * 0.19]} material={kit.satin} />)}
    <Sheet size={[2.3, 0.7]} at={[-0.435, -0.42, 0]} turn={[0, Math.PI / 2, Math.PI]} material={kit.corner} />
  </group>
);
const Shop: React.FC<{ kit: Kit }> = ({ kit }) => (
  <group>
    <Block size={[0.1, 2.2, 0.95]} at={[0, 1.1, -0.75]} material={kit.green} />
    <Block size={[0.08, 1.3, 1.25]} at={[0, 1.35, 0.6]} material={kit.glass} />
    <Block size={[0.2, 0.12, 1.45]} at={[0.05, 0.64, 0.6]} material={kit.wood} />
    <group position={[0.55, 2.42, 0]} rotation={[0, 0, -0.42]}>
      {new Array(9).fill(0).map((_, i) => <Block key={i} size={[1.2, 0.05, 0.31]} at={[0, 0, -1.24 + i * 0.31]} bevel={0.02} material={i % 2 ? kit.clothLight : kit.cloth} />)}
    </group>
    <Sheet size={[2.8, 0.6]} at={[0.015, 2.35, 0]} turn={[0, Math.PI / 2, Math.PI]} material={kit.corner} />
  </group>
);
const House: React.FC<{ kit: Kit; z: number; floors: number; bays: number; wall: THREE.Material; shop?: boolean; tank?: boolean }> = ({ kit, z, floors, bays, wall, shop, tank }) => (
  <group position={[0, 0, z]}>
    {new Array(bays * floors).fill(0).map((_, i) => {
      const bay = i % bays, floor = Math.floor(i / bays), ground = floor === 0;
      return (
        <group key={i} position={[0, floor * 3, -1.5 - bay * 3]}>
          <Block size={[4, 3, 3]} at={[-2, 1.5, 0]} material={ground ? kit.brick : wall} bevel={0.05} />
          {ground && shop ? <Shop kit={kit} /> : <Window kit={kit} y={1.65} />}
          {!ground && bay % 2 === 0 ? <Balcony kit={kit} y={0.55} /> : null}
          {ground ? null : <Sheet size={[2, 1.4]} at={[0.014, 2.2, 0.4]} turn={FACE} material={kit.faded} />}
        </group>
      );
    })}
    <Block size={[4.3, 0.22, bays * 3 + 0.2]} at={[-1.95, 3, -bays * 1.5]} material={kit.stone} />
    <Block size={[4.5, 0.32, bays * 3 + 0.3]} at={[-1.9, floors * 3 + 0.1, -bays * 1.5]} material={kit.stone} bevel={0.07} />
    <Sheet size={[bays * 3, 0.9]} at={[0.02, 0.45, -bays * 1.5]} turn={FACE} material={kit.corner} />
    <Sheet size={[bays * 3, 0.9]} at={[0.45, 0.012, -bays * 1.5]} turn={[-Math.PI / 2, 0, Math.PI / 2]} material={kit.corner} />
    <Rod r={0.05} length={floors * 3} at={[0.09, floors * 1.5, -0.15]} material={kit.steel} />
    {tank ? <><Rod r={0.75} length={1.3} at={[-0.8, floors * 3 + 1.55, -bays * 3 + 1.6]} material={kit.tank} /><Block size={[1.3, 0.7, 1.3]} at={[-0.8, floors * 3 + 0.6, -bays * 3 + 1.6]} material={kit.wood} /></> : null}
  </group>
);

// ---------- 6 street props, each with a contact shadow ----------
const Contact: React.FC<{ kit: Kit; size: [number, number] }> = ({ kit, size }) => <Sheet size={size} at={[0, 0.016, 0]} turn={[-Math.PI / 2, 0, 0]} material={kit.blob} />;
const Scooter: React.FC<{ kit: Kit; at: Vec; turn: number }> = ({ kit, at, turn }) => (
  <group position={at} rotation={[0, turn, 0]}>
    <Contact kit={kit} size={[2.3, 1.1]} />
    {[-0.62, 0.62].map((x) => <mesh key={x} position={[x, 0.24, 0]} material={kit.rubber} castShadow><torusGeometry args={[0.18, 0.07, 14, 30]} /></mesh>)}
    <Block size={[0.75, 0.4, 0.34]} at={[-0.45, 0.55, 0]} material={kit.red} bevel={0.14} />
    <Block size={[0.6, 0.08, 0.32]} at={[0.12, 0.3, 0]} material={kit.red} />
    <Block size={[0.09, 0.75, 0.38]} at={[0.47, 0.62, 0]} turn={[0, 0, 0.2]} material={kit.red} bevel={0.04} />
    <Block size={[0.66, 0.12, 0.3]} at={[-0.42, 0.8, 0]} material={kit.rubber} bevel={0.05} />
    <Rod r={0.025} length={0.6} at={[0.38, 1.06, 0]} turn={[Math.PI / 2, 0, 0]} material={kit.steel} />
    <mesh position={[0.5, 0.93, 0]} material={kit.glass}><sphereGeometry args={[0.09, 20, 14]} /></mesh>
  </group>
);
const Stool: React.FC<{ kit: Kit; at: Vec }> = ({ kit, at }) => (
  <group position={at}>
    <Contact kit={kit} size={[0.8, 0.8]} />
    <Rod r={0.2} length={0.05} at={[0, 0.48, 0]} material={kit.wood} />
    {[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z]) => <Rod key={`${x}${z}`} r={0.018} length={0.48} at={[x * 0.12, 0.24, z * 0.12]} turn={[z * 0.12, 0, -x * 0.12]} material={kit.satin} />)}
  </group>
);
const Crate: React.FC<{ kit: Kit; at: Vec; turn?: number }> = ({ kit, at, turn = 0 }) => (
  <group position={at} rotation={[0, turn, 0]}>
    <Contact kit={kit} size={[1.1, 0.9]} />
    {[0.08, 0.22, 0.36].map((y) => <group key={y}><Block size={[0.66, 0.1, 0.03]} at={[0, y, 0.22]} material={kit.wood} bevel={0.012} /><Block size={[0.66, 0.1, 0.03]} at={[0, y, -0.22]} material={kit.wood} bevel={0.012} /><Block size={[0.03, 0.1, 0.44]} at={[0.32, y, 0]} material={kit.wood} bevel={0.012} /><Block size={[0.03, 0.1, 0.44]} at={[-0.32, y, 0]} material={kit.wood} bevel={0.012} /></group>)}
  </group>
);
const Wire: React.FC<{ kit: Kit; from: Vec; to: Vec; sag: number }> = ({ kit, from, to, sag }) => {
  const geometry = useMemo(() => {
    const [a, b] = [new THREE.Vector3(...from), new THREE.Vector3(...to)];
    const points = new Array(13).fill(0).map((_, i) => { const t = i / 12, p = a.clone().lerp(b, t); p.y -= sag * 4 * t * (1 - t); return p; });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 40, 0.014, 6);
  }, [from, to, sag]);
  return <mesh geometry={geometry} material={kit.rubber} castShadow />;
};
const WIRES: { from: Vec; to: Vec; sag: number }[] = [
  { from: [-2.4, 5.6, -3], to: [2.45, 6.1, -3.6], sag: 0.5 },
  { from: [-2.4, 7.4, -9], to: [2.45, 5.4, -12], sag: 0.6 },
  { from: [-2.4, 5.2, -14], to: [2.4, 5.9, -15], sag: 0.35 },
];

// Distant roofs in layers: [x, z, width, height]. The haze makes each layer paler than the one in front.
const FAR: [number, number, number, number][] = [
  [-3.2, -36, 6, 4.6], [3.4, -40, 6.5, 6.2], [-9, -50, 8, 8.5], [0.2, -56, 6, 8.2], [8, -60, 8, 10], [-5, -78, 8, 13], [4.5, -84, 9, 14.5], [-14, -84, 9, 15], [15, -88, 10, 15],
];

export const StreetScene: React.FC<{ readonly preset?: StreetPreset }> = ({ preset = "sunset" }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const look = LOOK[preset];
  const kit = useMemo(() => makeKit(preset), [preset]);
  const target = useMemo(() => {
    const t = new THREE.Object3D();
    t.position.set(0, 0, -7);
    return t;
  }, []);
  const push = interpolate(frame, [0, durationInFrames], [0, 0.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: `linear-gradient(${look.sky[0]}, ${look.sky[1]} 42%, ${look.sky[2]} 58%)` }}>
      <ThreeCanvas width={width} height={height} shadows={{ type: THREE.PCFShadowMap }} gl={{ alpha: true, antialias: true, toneMappingExposure: 0.95 }} camera={{ fov: 52, position: [0.35, 1.75, 6.2], rotation: [0.09, 0, 0], near: 0.1, far: 160 }}>
        {/* 10 atmospheric depth */}
        <fogExp2 attach="fog" args={[look.haze, look.density]} />
        <hemisphereLight args={[look.fill, look.ground, look.fillPower]} />
        {/* 8 low sun: it comes through the gap between the houses on the right and crosses the lane */}
        <primitive object={target} />
        <directionalLight color={look.sun} intensity={look.sunPower} position={[15, 9.5, -4]} target={target} castShadow shadow-mapSize={[4096, 4096]} shadow-camera-left={-18} shadow-camera-right={18} shadow-camera-top={18} shadow-camera-bottom={-18} shadow-camera-far={60} shadow-radius={5} shadow-bias={-0.0002} shadow-normalBias={0.03} />
        <group position={[0, 0, push]}>
          <Sheet size={[7.5, 51]} at={[0, 0, -18]} turn={[-Math.PI / 2, 0, 0]} material={kit.cobble} />
          <Sheet size={[1.3, 51]} at={[0.1, 0.006, -18]} turn={[-Math.PI / 2, 0, 0]} material={kit.tar} />
          {new Array(80).fill(0).map((_, i) => <Block key={i} size={[0.17, 0.12, 0.92]} at={[i % 2 ? 0.8 : -0.6, 0, 6 - Math.floor(i / 2) * 0.97]} material={kit.stone} bevel={0.035} />)}
          <group position={[-2.5, 0, 0]}>
            <House kit={kit} z={6} floors={2} bays={2} wall={kit.cream} />
            <House kit={kit} z={0} floors={3} bays={3} wall={kit.ochre} shop tank />
            <House kit={kit} z={-9.4} floors={2} bays={3} wall={kit.rose} tank />
          </group>
          <group position={[2.5, 0, 0]} rotation={[0, Math.PI, 0]}>
            <House kit={kit} z={4} floors={3} bays={3} wall={kit.cream} shop />
            <House kit={kit} z={17} floors={2} bays={3} wall={kit.rose} tank />
          </group>
          {WIRES.map((w) => <Wire key={w.sag} kit={kit} {...w} />)}
          <Scooter kit={kit} at={[1.6, 0, -1.6]} turn={0.95} />
          <Stool kit={kit} at={[-1.45, 0, -0.6]} />
          <Stool kit={kit} at={[-1.05, 0, -1.6]} />
          <Crate kit={kit} at={[-1.6, 0, -3.1]} turn={0.2} />
          <Crate kit={kit} at={[-1.6, 0.45, -3.15]} turn={-0.15} />
          <Crate kit={kit} at={[1.95, 0, -9.5]} turn={0.5} />
          {FAR.map(([x, z, w, h], i) => (
            <group key={i} position={[x, 0, z]}>
              <Block size={[w, h, 5]} at={[0, h / 2, 0]} material={[kit.ochre, kit.rose, kit.cream][i % 3]} bevel={0.1} />
              <group position={[0, h + w * 0.2, 0]} scale={[1, 1, 6 / w]}><mesh rotation={[0, Math.PI / 4, 0]} material={kit.cloth} castShadow><coneGeometry args={[w * 0.78, w * 0.4, 4]} /></mesh></group>
              {[-0.28, 0, 0.28].map((k) => <Block key={k} size={[w * 0.13, 1.1, 0.1]} at={[k * w, h - 1.5, 2.52]} material={kit.glass} />)}
            </group>
          ))}
        </group>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
