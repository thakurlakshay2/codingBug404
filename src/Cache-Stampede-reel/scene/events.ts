// One place for every time (seconds) that the screen, the shelf and the database react to.
// Beat letters: S slow, K cache, R ratio, T stale, P stampede, X fix, O outro.
import {Easing, interpolate} from 'remotion';
import {bs, clamp01} from '../timeline';

export const S = bs('slow');
export const K = bs('cache');
export const R = bs('ratio');
export const T = bs('stale');
export const P = bs('stampede');
export const X = bs('fix');
export const O = bs('outro');

export const EV = {
  refreshTap: 1.1, // "refresh" is spoken
  hangAt: 2.5, // "hang"
  stopwatchStart: S + 0.9,
  pageBack: S + 6.1, // the slow answer finally lands
  hitLanded: K + 5.8,
  missLanded: K + 9.2,
  ratioHit: R + 4.25,
  ratioMiss: R + 5.3,
  round99: R + 8.0,
  dbChanged: T + 1.4, // price becomes 799 in the database only
  staleTag: T + 2.3,
  staleLanded: T + 5.0, // the phone receives the old 999
  writeOrder: T + 6.5, // "1: DB update"
  deleteAt: T + 8.1, // cache key removed
  fresh: T + 10.1, // fresh 799 reaches the phone
  expireAt: P + 1.2, // TTL runs out, shelf empties
  waitAgain: P + 2.0,
  downAt: P + 5.65, // database goes down
  recoverAt: X + 0.4,
  rebuilt: X + 3.4,
  restored: X + 4.3,
};

// 0..1 load on the database (drives the gauge, the colour and the shake).
const LOAD: [number, number][] = [
  [0, 0.1],
  [S + 3.0, 0.12],
  [S + 4.2, 0.3],
  [S + 6.5, 0.62],
  [K + 1.0, 0.45],
  [K + 4.0, 0.18],
  [R + 6.5, 0.28],
  [R + 8.0, 0.2],
  [T + 1.0, 0.2],
  [P + 1.2, 0.22],
  [P + 1.5, 0.3],
  [P + 3.0, 0.75],
  [P + 5.0, 0.98],
  [EV.downAt, 1.0],
  [EV.recoverAt, 1.0],
  [X + 1.5, 0.7],
  [X + 2.5, 0.38],
  [X + 4.0, 0.2],
  [X + 20, 0.18],
];
export const loadAt = (t: number) =>
  interpolate(t, LOAD.map((l) => l[0]), LOAD.map((l) => l[1]), {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
export const isDown = (t: number) => t >= EV.downAt && t < EV.recoverAt;

// ---------------------------------------------------------------- shelf items
// Each item on the cache shelf has one or more "lives". ring = fraction of TTL left.
type Life = {appear: number; remove: number; ring: [number, number][]};
const FOREVER = 1e9;
const lin = (a: number, d: number): [number, number][] => [
  [a, 1],
  [a + d, 0],
];
const LIVES: Life[][] = [
  [
    {appear: K + 0.8, remove: EV.deleteAt, ring: [[K + 0.8, 1], [EV.deleteAt, 0.4]]},
    {appear: T + 9.5, remove: EV.expireAt, ring: [[T + 9.5, 1], [EV.expireAt, 0]]},
    {appear: EV.rebuilt, remove: FOREVER, ring: lin(EV.rebuilt, 9)},
  ],
  [
    {appear: K + 8.4, remove: EV.expireAt, ring: [[K + 8.4, 1], [P + 0.3, 0.4], [EV.expireAt, 0]]},
    {appear: EV.rebuilt + 0.2, remove: FOREVER, ring: lin(EV.rebuilt + 0.2, 6.5)},
  ],
  [
    {appear: R + 1.0, remove: EV.expireAt, ring: [[R + 1.0, 1], [P + 0.3, 0.4], [EV.expireAt, 0]]},
    {appear: EV.rebuilt + 0.4, remove: FOREVER, ring: lin(EV.rebuilt + 0.4, 12)},
  ],
];

export function itemState(i: number, t: number): {scale: number; ring: number; stale: boolean} {
  for (const life of LIVES[i]) {
    if (t >= life.appear && t < life.remove + 0.3) {
      const pop = Easing.out(Easing.back(1.8))(clamp01((t - life.appear) / 0.35));
      const shrink = 1 - clamp01((t - life.remove) / 0.25);
      const ring = interpolate(t, life.ring.map((r) => r[0]), life.ring.map((r) => r[1]), {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      const stale = i === 0 && t >= EV.staleTag && t < EV.deleteAt + 0.3;
      return {scale: pop * shrink, ring: shrink > 0 ? ring : 0, stale};
    }
  }
  return {scale: 0, ring: 0, stale: false};
}
