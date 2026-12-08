import {Easing} from 'remotion';
import {noise3D} from '@remotion/noise';
import {bs} from './timeline';

export type V3 = [number, number, number];

// World positions of the three stations. The journey runs away from the camera (-z).
// Compact layout: about 4 units apart in z, zigzag of +-1.8 in x.
export const POS: Record<'phone' | 'cache' | 'db', V3> = {
  phone: [0, 0, 0],
  cache: [-1.8, 1.0, -4.2],
  db: [1.8, -0.2, -8.4],
};

// f = point the camera looks at, o = camera offset from it, s = how far below the
// subject the camera aims (bigger s pushes the subject up in the frame).
type Key = {t: number; f: V3; o: V3; s: number};

const KEYS: Key[] = [
  {t: 0, f: [0, 0.1, 0], o: [0.3, 0.4, 7.2], s: 0.05},
  {t: bs('slow'), f: [0.9, 0.2, -4.2], o: [9, 3.5, 15], s: 0.08},
  {t: bs('cache'), f: [-0.7, 0.6, -2.4], o: [-5.5, 1.6, 10.5], s: 0.06},
  {t: bs('ratio'), f: [0.0, 0.4, -3.6], o: [-7.5, 2.8, 12], s: 0.07},
  {t: bs('stale'), f: [-0.7, 0.3, -6.5], o: [5.5, 2.2, 14.5], s: 0.07},
  {t: bs('stampede'), f: [0.4, 0.3, -4.2], o: [10, 3.5, 14.5], s: 0.08},
  {t: bs('fix'), f: [-0.5, 0.4, -4.4], o: [8, 3, 14], s: 0.08},
  {t: bs('outro'), f: [0.3, 0.4, -4.2], o: [9.5, 3.5, 16], s: 0.0},
];

const TRANSITION = 1.2;
const ease = Easing.inOut(Easing.cubic);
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
  const p = i === 0 ? 1 : ease(Math.min(1, (t - cur.t) / TRANSITION));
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
