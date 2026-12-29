import {noise3D} from '@remotion/noise';
import {ev} from './timeline';
import {MOTION} from './director/index.js';

export type V3 = [number, number, number];

// World positions. v7 ring layout: the vault sits in the middle, maker and checker flank it in front, the OTP gate stands behind it.
// atk = where the red shard comes from (off-screen), tgtA/tgtB = the two named client dots on the outer ring.
export const POS = {
  vault: [0, 0.2, 0],
  maker: [-2.7, -0.1, 1.0],
  checker: [2.7, -0.1, 1.0],
  otp: [0, 2.7, -2.4],
  atk: [-9, 5.5, 3],
  tgtA: [-5.6, 2.8, -3.2],
  tgtB: [5.6, 2.8, -3.2],
} satisfies Record<string, V3>;

// f = point the camera looks at, o = camera offset from it, s = how far below the
// subject the camera aims (bigger s pushes the subject up in the frame).
type Key = {t: number; f: V3; o: V3; s: number; dur: number};
const K = (id: string, f: V3, o: V3, s: number): Key => ({t: ev(id).t, dur: ev(id).dur ?? 1.2, f, o, s});

const KEYS: Key[] = [
  {t: 0, dur: 1.2, f: [0, 0.6, 0], o: [1.0, 1.8, 10.5], s: 0.05},
  K('cam.scale', [0, 0.2, -0.4], [2.5, 3.0, 15.5], 0.025),
  K('cam.mc', [0, 0.1, 1.0], [-1.0, 2.0, 12.8], 0.015),
  K('cam.otp', [0, 0.3, -1.4], [4.5, 3.0, 13.5], 0.025),
  K('cam.break', [0.4, 0.3, 0], [-3.0, 3.2, 13.5], 0.025),
  K('cam.after', [0, 0.2, 0], [1.5, 2.2, 11.5], 0.015),
  K('cam.lesson', [1.0, 0.4, 0.8], [-3.0, 2.0, 12.0], 0.015),
  K('cam.cta', [0, 0.2, 0], [0.5, 2.4, 14.5], 0),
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
