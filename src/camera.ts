import {Easing} from 'remotion';
import {noise3D} from '@remotion/noise';
import {bs} from './timeline';

export type V3 = [number, number, number];

// World positions of the four stations. The journey runs away from the camera (-z).
export const POS: Record<'phone' | 'router' | 'dns' | 'server', V3> = {
  phone: [0, 0, 0],
  router: [-1.8, 1.0, -4.2],
  dns: [1.8, -0.2, -8.4],
  server: [-1.6, 0.8, -13.2],
};

// f = point the camera looks at, o = camera offset from it, s = how far below the
// subject the camera aims (bigger s pushes the subject up in the frame).
type Key = {t: number; f: V3; o: V3; s: number};

const KEYS: Key[] = [
  {t: 0, f: [0, 0, 0], o: [0.3, 0.4, 7.2], s: 0.05},
  {t: bs('wifi'), f: [-0.9, 0.5, -2.1], o: [4.2, 1.4, 8.0], s: 0.06},
  {t: bs('dns'), f: [0.2, 0.3, -4.4], o: [-5.0, 2.0, 11.0], s: 0.07},
  {t: bs('handshake'), f: [-0.8, 0.4, -6.6], o: [17, 5.5, 18], s: 0.08},
  {t: bs('tls'), f: [0.5, 0.4, -6.6], o: [-14, 4.5, 19], s: 0.08},
  {t: bs('http'), f: [-0.8, 0.4, -6.6], o: [16, 4.5, 19], s: 0.08},
  {t: bs('render'), f: [0, 0, 0], o: [0.2, 0.4, 8.2], s: 0.02},
  {t: bs('outro'), f: [-0.4, 0.5, -6], o: [14, 4.5, 20], s: 0.0},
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
