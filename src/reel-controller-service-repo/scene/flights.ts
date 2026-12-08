import {spring} from 'remotion';
import {C, beats, bs, clamp01} from '../timeline';
import {POS, V3, cameraAt} from '../camera';

export type StationId = keyof typeof POS;

export type Flight = {
  a: StationId;
  b: StationId;
  t0: number; // seconds
  t1: number;
  color: string;
  label?: string;
  size?: number;
  arc?: number;
  side?: number; // sideways bend of the arc
  cube?: boolean;
  // Label placement. Default: the label follows the packet head, `ldy` = +1 above / -1 below it.
  // `lab` = fixed world position of the label (used between two slabs: centre of the gap, beside the pipe).
  ldy?: number;
  lab?: {x: number; y: number};
  lh?: number; // label height override (world units at k = 1), default 0.34
};

// Start time (seconds) of cue i inside a beat, so packets and effects follow the captions.
export const cs = (id: string, i: number): number => {
  const b = beats.find((x) => x.id === id);
  if (!b) throw new Error('Unknown beat ' + id);
  return b.start + b.cues.slice(0, i).reduce((s, c) => s + c[1], 0);
};


// ---------------------------------------------------------------- tower geometry (single source of truth)
// Used by the renderer (Stack.tsx), by the label keep-out below and by tools/label-check.mjs.
export const SW = 3.0; // slab width
export const SH = 0.58; // slab height
export const SD = 1.5; // slab depth

// Slab centre heights at time t. Before the split the three slabs are squeezed together (one giant class).
export function towerYs(t: number, fps: number): {ctrl: number; svc: number; repo: number; sp: number} {
  const f = t * fps - EV.split * fps;
  const sp = f <= 0 ? 0 : spring({frame: f, fps, config: {damping: 12, stiffness: 110, mass: 0.8}});
  const gap = 0.62 + (1.6 - 0.62) * sp;
  const svc = POS.svc[1];
  return {ctrl: svc + gap, svc, repo: svc - gap, sp};
}

// World size of a Label sprite (mirrors gfx.tsx: 54 px mono text, 72 px padding, 100 px tall).
export function labelWorld(text: string, k: number, h: number): {w: number; h: number} {
  const aspect = (text.length * 32.4 + 72) / 100;
  return {w: h * k * aspect * 1.06, h: h * k * 1.05};
}

// Slab name text in screen pixels (the text plane sits on the front face, z 0.76).
export function slabTextPx(t: number, fps: number): PxRect[] {
  const y = towerYs(t, fps);
  return [y.ctrl, y.svc, y.repo].map((cy) => {
    const pts = [
      [-SW * 0.46, cy - 0.25],
      [SW * 0.46, cy - 0.25],
      [-SW * 0.46, cy + 0.25],
      [SW * 0.46, cy + 0.25],
    ].map(([x, yy]) => projectPx([x, yy, 0.76], t));
    return {x0: Math.min(...pts.map((q) => q.x)), x1: Math.max(...pts.map((q) => q.x)), y0: Math.min(...pts.map((q) => q.y)), y1: Math.max(...pts.map((q) => q.y))};
  });
}

// Opacity of the tag. It is gone 0.08 s after the split, before the controller slab springs up through it.
export const monoTagOp = (t: number) => clamp01((t - bs('mess')) / 0.3) * (1 - clamp01((t - EV.split) / 0.08));

// The "OrderController" tag floating above the giant class (Stack.tsx draws it with the same numbers).
export function monoTag(t: number, k: number) {
  const lw = labelWorld('OrderController', k, 0.4);
  return {x: 0, y: POS.svc[1] + 1.2 + 0.25 * k, z: 0, w: lw.w, h: lw.h, op: monoTagOp(t)};
}

export function pxRectOf(cx: number, cy: number, cz: number, w: number, h: number, t: number): PxRect {
  const c = projectPx([cx, cy, cz], t);
  return {x0: c.x - (w * c.pxPerUnit) / 2, x1: c.x + (w * c.pxPerUnit) / 2, y0: c.y - (h * c.pxPerUnit) / 2, y1: c.y + (h * c.pxPerUnit) / 2};
}
const pxGap = (a: PxRect, b: PxRect): number => Math.hypot(Math.max(b.x0 - a.x1, a.x0 - b.x1, 0), Math.max(b.y0 - a.y1, a.y0 - b.y1, 0));

// 1 = label is at least 24 px clear of every slab name, 0 = it touches one. Fades smoothly in between, so a
// label can never sit on top of slab text; it just dissolves while it is near a slab.
export function labelClear(cx: number, cy: number, w: number, h: number, t: number, fps: number, k = 1): number {
  const r = pxRectOf(cx, cy, 1.2, w, h, t);
  let d = Infinity;
  for (const s of slabTextPx(t, fps)) d = Math.min(d, pxGap(r, s));
  const tag = monoTag(t, k);
  if (tag.op > 0.3) d = Math.min(d, pxGap(r, pxRectOf(tag.x, tag.y, tag.z, tag.w, tag.h, t)));
  return clamp01(d / 24);
}

// ---------------------------------------------------------------- screen space (1080 x 1920 design px)
// Pure re-implementation of the camera in Journey.tsx (fov 50, aspect 9:16, lookAt with up = +y).
const FOV_T = Math.tan((50 * Math.PI) / 360);
const ASPECT = 1080 / 1920;
export function projectPx(p: V3, t: number): {x: number; y: number; depth: number; pxPerUnit: number} {
  const {pos, look} = cameraAt(t);
  const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a: V3): V3 => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };
  const fwd = norm(sub(look, pos));
  const right = norm(cross(fwd, [0, 1, 0]));
  const up = cross(right, fwd);
  const d = sub(p, pos);
  const z = Math.max(0.01, dot(d, fwd));
  const nx = dot(d, right) / (z * FOV_T * ASPECT);
  const ny = dot(d, up) / (z * FOV_T);
  return {x: (nx * 0.5 + 0.5) * 1080, y: (0.5 - ny * 0.5) * 1920, depth: z, pxPerUnit: 1920 / (2 * FOV_T * z)};
}

// Where overlay text lives, so 3D labels stay out of it. Zones from the layout table (spec 3.4).
export type PxRect = {x0: number; x1: number; y0: number; y1: number};
export function safePx(t: number): PxRect {
  const hook = t < beats[1].start; // the hook title sits at y 250..430
  return {x0: 48, x1: 1032, y0: hook ? 440 : 320, y1: 1120};
}

// 1 = the label rectangle is inside the safe area, 0 = 60 px or more outside it.
export function screenClear(cx: number, cy: number, w: number, h: number, t: number): number {
  const c = projectPx([cx, cy, 1.2], t);
  const hw = (w * c.pxPerUnit) / 2;
  const hh = (h * c.pxPerUnit) / 2;
  const s = safePx(t);
  const pen = Math.max(0, s.x0 - (c.x - hw), c.x + hw - s.x1, s.y0 - (c.y - hh), c.y + hh - s.y1);
  return clamp01(1 - pen / 60);
}

// The one place that decides where a packet label is and how visible it is. Used by the renderer and by
// tools/label-check.mjs, so what is checked is exactly what is drawn.
export function fixedLabelState(f: Flight, t: number, fps: number, k: number) {
  const lab = f.lab as {x: number; y: number};
  const raw = (t - f.t0) / (f.t1 - f.t0);
  const win = clamp01((raw - 0.1) / 0.12) * clamp01((0.92 - raw) / 0.12);
  const lw = labelWorld(f.label as string, k, f.lh ?? 0.34);
  const op = win * labelClear(lab.x, lab.y, lw.w, lw.h, t, fps, k) * screenClear(lab.x, lab.y, lw.w, lw.h, t);
  return {x: lab.x, y: lab.y, w: lw.w, h: lw.h, op};
}

// Key moments of the film.
export const EV = {
  stress0: cs('break', 1), // the giant class starts to shake
  crash: cs('break', 3) + 0.5, // it powers down
  split: bs('controller') + 0.1, // it splits into three layers
  dbShow: bs('repo') - 0.2,
  dbSwap: cs('repo', 2) + 0.6,
  mockShow: cs('win', 0) + 1.4,
  dimStart: bs('win') + 0.2,
  dimEnd: cs('win', 2) + 1.9,
  pass: cs('win', 1) + 2.4,
  outro0: bs('outro'),
};

// Every packet. Times follow the caption cues (cs = start of a cue).
export const FLIGHTS: Flight[] = [
  // hook: one request goes in, one SQL query comes out of the same block
  {a: 'clientL', b: 'mono', t0: cs('hook', 1) + 0.5, t1: cs('hook', 1) + 1.6, color: C.LOW, label: 'HTTP', arc: 0.8, lab: {x: 1.0, y: 2.14}},
  {a: 'mono', b: 'out', t0: cs('hook', 1) + 1.7, t1: cs('hook', 1) + 2.8, color: C.VIOLET, label: 'SQL', arc: 0.6, lab: {x: 1.9, y: -0.06}},

  // step 2: boss sends the new limit
  {a: 'clientR', b: 'mono', t0: cs('break', 0) + 1.0, t1: cs('break', 0) + 2.3, color: C.MID, label: 'limit = 50', arc: 0.8, lab: {x: 1.6, y: 2.7}, lh: 0.3},

  // step 3: request enters the controller, controller hands over to the service
  {a: 'top', b: 'ctrl', t0: cs('controller', 1) + 0.2, t1: cs('controller', 1) + 1.3, color: C.LOW, label: 'POST /orders', arc: 0.3, lab: {x: -1.3, y: 3.0}, lh: 0.26},
  {a: 'ctrl', b: 'svc', t0: cs('controller', 1) + 1.9, t1: cs('controller', 1) + 3.0, color: C.LOW, label: 'createOrder()', arc: 0, side: 0.9, lab: {x: -0.95, y: 1.6}},

  // step 4: the service asks the repository for today's count
  {a: 'svc', b: 'repo', t0: cs('service', 1) + 0.3, t1: cs('service', 1) + 1.4, color: C.MID, label: 'countToday()', arc: 0, side: 0.9, lab: {x: -1.15, y: 0.0}},
  {a: 'repo', b: 'svc', t0: cs('service', 1) + 1.6, t1: cs('service', 1) + 2.7, color: C.OK, label: '3 orders', arc: 0, side: -0.9, lab: {x: 1.05, y: 0.0}},

  // step 5: save goes down to the database
  {a: 'svc', b: 'repo', t0: cs('repo', 0) + 1.2, t1: cs('repo', 0) + 2.3, color: C.MID, label: 'save(order)', arc: 0, side: 0.9, lab: {x: -1.15, y: 0.0}},
  {a: 'repo', b: 'db', t0: cs('repo', 0) + 2.4, t1: cs('repo', 0) + 3.4, color: C.VIOLET, label: 'INSERT', arc: 0, side: -0.9, lab: {x: 1.05, y: -1.67}},

  // step 6: a test talks to the service and a mock, no database
  {a: 'testSrc', b: 'svc', t0: cs('win', 0) + 2.2, t1: cs('win', 0) + 3.2, color: C.OK, label: 'test', arc: 0.5, lab: {x: -1.15, y: 1.6}},
  {a: 'svc', b: 'mock', t0: cs('win', 1) + 0.3, t1: cs('win', 1) + 1.2, color: C.MID, label: 'countToday()', arc: 0.6, lab: {x: 1.15, y: 1.6}},
  {a: 'mock', b: 'svc', t0: cs('win', 1) + 1.4, t1: cs('win', 1) + 2.3, color: C.OK, label: 'fake: 3', arc: 0.6, lab: {x: 1.15, y: 1.6}},
];

// A slab glows briefly when its job is named.
export type Slab = 'ctrl' | 'svc' | 'repo';
export const PULSES: {slab: Slab; at: number}[] = [
  {slab: 'ctrl', at: cs('mess', 1) + 0.2},
  {slab: 'svc', at: cs('mess', 1) + 1.3},
  {slab: 'repo', at: cs('mess', 1) + 2.4},
  {slab: 'svc', at: cs('service', 0) + 1.0},
  {slab: 'svc', at: cs('service', 2) + 0.2},
  {slab: 'ctrl', at: cs('win', 2) + 0.7},
  {slab: 'svc', at: cs('win', 2) + 1.4},
  {slab: 'repo', at: cs('win', 2) + 2.1},
];

// Small captions under a slab (timed callouts sit BELOW the object).
export const CALLOUTS: {where: 'svc' | 'repo'; text: string; color: string; from: number; to: number}[] = [
  {where: 'svc', text: 'limit = 50', color: C.MID, from: cs('service', 2) + 0.3, to: bs('repo') + 0.2},
  {where: 'repo', text: 'SQL lives here', color: C.OK, from: cs('repo', 1) + 0.4, to: cs('repo', 2) + 0.2},
  {where: 'svc', text: 'PASS', color: C.OK, from: EV.pass, to: EV.pass + 2.6},
];

// Expanding rings.
export const BURSTS: {at: number; color: string; max: number; pos: keyof typeof POS}[] = [
  {at: EV.crash, color: C.HIGH, max: 4.5, pos: 'mono'},
  {at: EV.split, color: C.OK, max: 5.5, pos: 'mono'},
  {at: EV.dbSwap, color: C.VIOLET, max: 3.0, pos: 'db'},
  {at: EV.pass, color: C.OK, max: 2.4, pos: 'svc'},
];

// Full-screen colour flashes.
export const FLASHES: {at: number; color: string; peak: number}[] = [
  {at: EV.crash, color: C.HIGH, peak: 0.3},
  {at: EV.split, color: C.OK, peak: 0.22},
];
