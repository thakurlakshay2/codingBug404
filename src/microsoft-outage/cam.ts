// Camera path: keyframes tied to script events, so picture and sound move together.
import * as THREE from 'three';
import {ev, TOTAL_SEC} from './timeline';

type K = {t: number; p: [number, number, number]; l: [number, number, number]};
export const HERO: [number, number, number] = [0.65, 1.05, -2];
const keys = (): K[] => {
  const k = (id: string, p: K['p'], l: K['l'], d = 1.4): K[] => [{t: ev(id).t, p: [NaN, 0, 0], l}, {t: ev(id).t + d, p, l}];
  const list: K[] = [
    {t: 0, p: [0, 17, 15], l: [0, 0, -4]},
    {t: 2.2, p: [0, 8.5, 11], l: [0, 0, -3]},
    ...k('cam.swoop', [-1.3, 3.2, 7], [0.3, 0.6, -5], 2),
    ...k('cam.lift', [0, 14, 9], [0, 0, -3], 1.3),
    ...k('cam.follow', [5.5, 6.5, 6], [0, 0, -5], 1.6),
    ...k('cam.dive', [0.65, 2.1, 1.7], [0.65, 1.0, -2], 1.2),
    ...k('cam.rise', [0, 11, 10], [0, 0, -4], 1.6),
    ...k('cam.wide', [-7, 9, 8], [0, 0, -4], 1.6),
    ...k('cam.orbit', [7, 8, 7], [0, 0, -4], 3),
    ...k('cam.final', [0, 15, 11], [0, 0, -4], 2),
    {t: TOTAL_SEC, p: [0, 17, 12.5], l: [0, 0, -4]},
  ];
  // a NaN position means "hold wherever the previous key was"
  for (let i = 1; i < list.length; i++) if (Number.isNaN(list[i].p[0])) { list[i].p = list[i - 1].p; list[i].l = list[i - 1].l; }
  return list.sort((a, b) => a.t - b.t);
};
let cache: K[] | null = null;
export function camAt(t: number) {
  const K_ = (cache ??= keys());
  let i = 0;
  while (i < K_.length - 2 && t > K_[i + 1].t) i++;
  const a = K_[i], b = K_[i + 1];
  const u = Math.min(1, Math.max(0, (t - a.t) / Math.max(1e-3, b.t - a.t)));
  const s = u * u * (3 - 2 * u);
  const mix = (x: number[], y: number[]) => x.map((v, j) => v + (y[j] - v) * s) as [number, number, number];
  const p = mix(a.p, b.p), l = mix(a.l, b.l);
  p[0] += Math.sin(t * 0.45) * 0.18; // slow hand-held drift
  p[1] += Math.sin(t * 0.33) * 0.08;
  return {p, l};
}
export function project(pt: [number, number, number], t: number) {
  const cam = new THREE.PerspectiveCamera(50, 1080 / 1920, 0.1, 200);
  const {p, l} = camAt(t);
  cam.position.set(...p);
  cam.lookAt(...l);
  cam.updateMatrixWorld();
  const v = new THREE.Vector3(...pt).project(cam);
  return {x: (v.x * 0.5 + 0.5) * 1080, y: (-v.y * 0.5 + 0.5) * 1920};
}
