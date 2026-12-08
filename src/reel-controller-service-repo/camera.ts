import {Easing} from 'remotion';
import {noise3D} from '@remotion/noise';
import {bs} from './timeline';

export type V3 = [number, number, number];

// A vertical tower: Controller on top, Service in the middle, Repository below, Database at the bottom.
// "mono" is where the one giant class sits (the three slabs squeezed together) before it splits.
// The last few entries are invisible anchor points that packets fly from or to.
export const POS = {
  ctrl: [0, 2.4, 0] as V3,
  svc: [0, 0.8, 0] as V3,
  repo: [0, -0.8, 0] as V3,
  db: [0, -2.7, 0] as V3,
  mono: [0, 0.8, 0] as V3,
  mock: [2.2, 0.8, 0] as V3,
  clientL: [-4.2, 3.4, 1.2] as V3,
  clientR: [4.2, 3.4, 1.2] as V3,
  top: [0, 5.6, 1.0] as V3,
  out: [0, -4.6, 0.5] as V3,
  testSrc: [-4.2, 0.8, 1.0] as V3,
};

// f = point the camera looks at, o = camera offset from it, s = how far below the
// subject the camera aims (bigger s pushes the subject up in the frame).
type Key = {t: number; f: V3; o: V3; s: number};

const S = 0.085;
const S2 = 0.105; // layer shots: tower sits a little higher, clear of the subtitles
const S3 = 0.075; // wide shots: tower sits a little lower, clear of the top stack
const KEYS: Key[] = [
  {t: 0, f: [0, 0.9, 0], o: [1.6, 1.0, 9.6], s: S},
  {t: bs('mess'), f: [0, 0.8, 0], o: [3.4, 0.6, 7.6], s: S},
  {t: bs('break'), f: [0, 0.8, 0], o: [2.2, 1.0, 10.2], s: S},
  {t: bs('controller'), f: [0, 1.0, 0], o: [4.4, 0.8, 10.8], s: S2},
  {t: bs('service'), f: [0, 0.8, 0], o: [-4.4, 0.8, 10.8], s: S2},
  {t: bs('repo'), f: [0, -1.0, 0], o: [4.4, 0.6, 11.4], s: S2},
  {t: bs('win'), f: [0, 0.1, 0], o: [1.0, 1.6, 13.4], s: S3},
  {t: bs('outro'), f: [0, 0.0, 0], o: [-2.6, 1.4, 14.5], s: 0.055},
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
