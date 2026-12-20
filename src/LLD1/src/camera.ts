import {noise3D} from '@remotion/noise';
import {bs, ev} from './timeline';
import {MOTION} from './director/index.js';

export type V3 = [number, number, number];

// World positions of the four stations. The journey runs away from the camera (-z).
// LLD reel: charger (hero, Factory + Strategy), factory machine, notifier tower (Observer), core crystal (Singleton).
// rx* are the three receivers around the notifier; tA and tB are where the two threads start.
export const POS: Record<string, V3> = {
  charger: [0, 0, 0],
  factory: [-1.8, 0.9, -4.2],
  notifier: [1.8, -0.2, -8.4],
  core: [-1.6, 0.8, -13.2],
  rxApp: [0.3, 1.4, -7.6],
  rxSms: [3.6, 0.8, -8.0],
  rxWa: [2.1, -2.0, -7.3],
  tA: [-4.4, 2.2, -10.6],
  tB: [0.9, 2.0, -10.9],
};

// f = point the camera looks at, o = camera offset from it, s = how far below the
// subject the camera aims (bigger s pushes the subject up in the frame).
type Key = {t: number; f: V3; o: V3; s: number; dur: number};
// v6: a camera move is the script event of the same name (its sound is the same object), and it starts with a small counter-move
// (Director: wind back first, then go). Times come from ev(), never typed here.
const K = (id: string, f: V3, o: V3, s: number): Key => ({t: ev(id).t, dur: ev(id).dur ?? 1.2, f, o, s});

const KEYS: Key[] = [
  {t: 0, dur: 1.2, f: [0, 0.1, 0], o: [0.3, 0.5, 9.8], s: 0.0},
  K('cam.fac', [-1.3, 0.5, -2.2], [-5.4, 1.4, 10.4], 0.06),
  K('cam.pay', [0.5, 0.3, 0], [-1.2, 0.5, 7.2], 0.05),
  K('cam.obs', [1.6, 0.2, -8.2], [5.2, 1.6, 8.6], 0.06),
  K('cam.core', [-1.2, 0.6, -13.2], [-4.5, 1.8, 8.8], 0.06),
  K('cam.fix', [-1.4, 0.7, -13.2], [-3.4, 1.2, 7.6], 0.06),
  K('cam.outro', [-0.4, 0.5, -6], [14, 4.5, 20], 0.0),
];

// progress 0 -> 1 with a 6% counter-move first (goes slightly backwards for the first 30% of the time, then eases in and out)
const progress = (t: number, t0: number, dur: number): number =>
  MOTION.track([{t: t0, v: 0}, {t: t0 + dur, v: 1, ease: 'soft', pull: 0.06, wind: 0.3}])(t);
const mix = (a: V3, b: V3, p: number): V3 => [
  a[0] + (b[0] - a[0]) * p,
  a[1] + (b[1] - a[1]) * p,
  a[2] + (b[2] - a[2]) * p,
];

export function cameraAt(t: number): {pos: V3; look: V3; dist: number} {
  let i = 0;
  for (let k = 0; k < KEYS.length; k++) if (KEYS[k].t <= t) i = k;
  const cur = KEYS[i];
  const prev = KEYS[Math.max(0, i - 1)];
  const p = i === 0 ? 1 : progress(t, cur.t, cur.dur);
  const f = mix(prev.f, cur.f, p);
  let o = mix(prev.o, cur.o, p);
  const s = prev.s + (cur.s - prev.s) * p;

  // slow orbit around the focus point
  const a = 0.12 * Math.sin(t * 0.45);
  o = [o[0] * Math.cos(a) + o[2] * Math.sin(a), o[1], -o[0] * Math.sin(a) + o[2] * Math.cos(a)];

  // handheld drift
  const sx = noise3D('cx', t * 0.5, 0, 0) * 0.07;
  const sy = noise3D('cy', t * 0.5, 1, 0) * 0.05;

  const dist = Math.hypot(o[0], o[1], o[2]);
  const pos: V3 = [f[0] + o[0] + sx, f[1] + o[1] + sy, f[2] + o[2]];
  const look: V3 = [f[0], f[1] - dist * s, f[2]];
  return {pos, look, dist};
}
