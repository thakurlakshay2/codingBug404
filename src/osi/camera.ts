import {Easing} from 'remotion';
import {noise3D} from '@remotion/noise';
import {bs, ev} from './timeline';

export type V3 = [number, number, number];

// The OSI tower: seven floors stacked on +y, the phone stands beside the base.
export const TOWER_X = 1.0;
export const floorY = (n: number) => 1.4 + (n - 1) * 1.25;
export const POS = {
  phone: [-2.6, 0.5, 1.6] as V3,
  f1: [TOWER_X, floorY(1), 0] as V3,
  f2: [TOWER_X, floorY(2), 0] as V3,
  f3: [TOWER_X, floorY(3), 0] as V3,
  f4: [TOWER_X, floorY(4), 0] as V3,
  f5: [TOWER_X, floorY(5), 0] as V3,
  f6: [TOWER_X, floorY(6), 0] as V3,
  f7: [TOWER_X, floorY(7), 0] as V3,
};
export type StationId = keyof typeof POS;
export const FLOOR_IDS: StationId[] = ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7'];

// f = point the camera looks at, o = camera offset from it, s = how far below the
// subject the camera aims (bigger s pushes the subject up in the frame).
type Key = {t: number; f: V3; o: V3; s: number};

const close = (n: number): Key['f'] => [TOWER_X, floorY(n), 0];
const KEYS: Key[] = [
  {t: 0, f: [-2.3, 0.8, 1.6], o: [0.5, 0.2, 8.6], s: 0.112},
  {t: ev('cam.hook').t, f: [-0.6, 2.0, 0.8], o: [2.5, 0.8, 12.5], s: 0.12},
  {t: ev('cam.l1').t, f: [-0.4, 1.0, 0.8], o: [4, 1.2, 13.5], s: 0.128},
  {t: ev('cam.l2').t, f: close(2), o: [-4.0, 0.6, 10], s: 0.184},
  {t: ev('cam.l3').t, f: close(3), o: [4.0, 0.6, 10], s: 0.184},
  {t: ev('cam.l4').t, f: close(4), o: [-4.0, 0.6, 10], s: 0.184},
  {t: ev('cam.l5').t, f: close(5), o: [4.0, 0.6, 10.5], s: 0.184},
  {t: ev('cam.l6').t, f: [-0.8, 3.84, 0.8], o: [4.5, 2.2, 27.2], s: 0.11},
  {t: ev('cam.l7').t, f: close(7), o: [-4.0, 0.6, 10], s: 0.184},
  {t: ev('cam.outro').t, f: [0.2, 4.43, 0.5], o: [8, 2.5, 26.3], s: 0.12},
  {t: ev('cam.cta').t, f: [0.2, 5.0, 0.5], o: [8, 2.5, 25], s: 0.08},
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
  let sx = noise3D('cx', t * 0.5, 0, 0) * 0.07;
  let sy = noise3D('cy', t * 0.5, 1, 0) * 0.05;
  // impact shake at the break (Untested lever; fallback: none)
  const since = t - ev('break').t;
  if (since > 0 && since < 1.1) {
    const k = Math.exp(-since * 4.5) * 0.35;
    sx += noise3D('shx', t * 24, 0, 0) * k;
    sy += noise3D('shy', t * 24, 1, 0) * k;
  }

  const dist = Math.hypot(o[0], o[1], o[2]);
  const pos: V3 = [f[0] + o[0] + sx, f[1] + o[1] + sy, f[2] + o[2]];
  const look: V3 = [f[0], f[1] - dist * s, f[2]];
  return {pos, look, dist};
}
void bs;
