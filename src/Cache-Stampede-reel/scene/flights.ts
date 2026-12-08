import {random} from 'remotion';
import {C} from '../timeline';
import {POS} from '../camera';
import {EV, K, O, P, R, S, T, X} from './events';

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
  cube?: boolean; // (unused in this reel, kept for the kit)
  trail?: number; // number of trail sprites, default 14
};

const F: Flight[] = [];
const fl = (f: Flight) => F.push(f);

type Opt = {label?: string; size?: number; side?: number; q?: number};

// A request that finds its answer on the shelf: amber out, green back. Returns the landing time.
function hit(t: number, o: Opt = {}) {
  const q = o.q ?? 1;
  const size = o.size ?? 0.85;
  const side = o.side ?? 0;
  fl({a: 'phone', b: 'cache', t0: t, t1: t + 0.45 * q, color: C.MID, size, arc: 0.8, side, trail: q < 0.7 ? 6 : 12});
  fl({a: 'cache', b: 'phone', t0: t + 0.5 * q, t1: t + 0.95 * q, color: C.OK, size, arc: 0.8, side: -side, label: o.label, trail: q < 0.7 ? 6 : 12});
  return t + 0.95 * q;
}

// A request that misses: shelf, then database, then back into the shelf, then to the phone.
function miss(t: number, o: Opt = {}) {
  const q = o.q ?? 1;
  const size = o.size ?? 0.85;
  const side = o.side ?? 0;
  const tr = q < 0.7 ? 6 : 12;
  fl({a: 'phone', b: 'cache', t0: t, t1: t + 0.45 * q, color: C.MID, size, arc: 0.8, side, trail: tr});
  fl({a: 'cache', b: 'db', t0: t + 0.5 * q, t1: t + 1.1 * q, color: C.LOW, size, arc: 1.1, side: 0.8, trail: tr});
  fl({a: 'db', b: 'cache', t0: t + 1.2 * q, t1: t + 1.8 * q, color: C.VIOLET, size, arc: 1.4, side: -0.8, trail: tr});
  fl({a: 'cache', b: 'phone', t0: t + 1.85 * q, t1: t + 2.3 * q, color: C.LOW, size, arc: 0.8, side: -side, label: o.label, trail: tr});
  return t + 2.3 * q;
}

// ---------------------------------------------------------------- Step 1: no cache, everything goes to the database
fl({a: 'phone', b: 'db', t0: S + 0.9, t1: S + 2.7, color: C.MID, label: 'request', arc: 1.6, side: 1.0});
fl({a: 'db', b: 'phone', t0: S + 3.2, t1: EV.pageBack - 0.1, color: C.LOW, label: 'answer', arc: 2.0, side: -1.3});
for (let i = 0; i < 7; i++) {
  const t0 = S + 4.0 + i * 0.18;
  fl({
    a: 'phone',
    b: 'db',
    t0,
    t1: t0 + 2.0,
    color: C.MID,
    size: 0.7,
    arc: 1.2 + (i % 3) * 0.4,
    side: (i % 2 ? 1 : -1) * (0.5 + 0.25 * (i % 4)),
    trail: 8,
  });
}

// ---------------------------------------------------------------- Step 2: the shelf
// "Pehle shelf dekho. Mil gaya? Wo hit!"  request lands at the shelf, answer lands as "hit" is spoken
fl({a: 'phone', b: 'cache', t0: K + 3.7, t1: K + 4.2, color: C.MID, label: 'GET', arc: 0.8, size: 1.0});
fl({a: 'cache', b: 'phone', t0: K + 5.1, t1: EV.hitLanded, color: C.OK, label: 'hit!', arc: 0.9, size: 1.0});
// "Miss? DB se lo, TTL ke saath shelf mein save karo."
fl({a: 'phone', b: 'cache', t0: K + 6.3, t1: K + 6.8, color: C.MID, label: 'GET', arc: 0.8, size: 1.0});
fl({a: 'cache', b: 'db', t0: K + 6.8, t1: K + 7.5, color: C.LOW, label: 'miss', arc: 1.2, side: 0.8, size: 1.0});
fl({a: 'db', b: 'cache', t0: K + 7.7, t1: K + 8.4, color: C.VIOLET, label: 'data', arc: 1.4, side: -0.8, size: 1.0});
fl({a: 'cache', b: 'phone', t0: K + 8.5, t1: EV.missLanded, color: C.LOW, arc: 0.8, size: 1.0});

// ---------------------------------------------------------------- Step 3: hit ratio
hit(R + 0.6);
hit(R + 1.4);
hit(R + 2.0);
miss(R + 3.0, {label: '100 ms', size: 1.0});
hit(R + 3.3, {label: '1 ms', size: 1.0}); // lands at EV.ratioHit
// 50% round, then a 99% round
for (let i = 0; i < 6; i++) {
  const t = R + 5.65 + i * 0.22;
  if (i % 2 === 0) hit(t, {q: 0.45, size: 0.7, side: (i - 2) * 0.35});
  else miss(t, {q: 0.45, size: 0.7, side: (i - 2) * 0.35});
}
for (let i = 0; i < 8; i++) hit(R + 6.95 + i * 0.12, {q: 0.45, size: 0.7, side: (i % 4 - 1.5) * 0.35});
miss(R + 7.1, {q: 0.45, size: 0.7});

// ---------------------------------------------------------------- Step 4: stale data
// the phone is served the old 999
fl({a: 'phone', b: 'cache', t0: T + 3.6, t1: T + 4.1, color: C.MID, label: 'GET', arc: 0.8, size: 1.0});
fl({a: 'cache', b: 'phone', t0: T + 4.3, t1: EV.staleLanded, color: C.HIGH, label: '999', arc: 0.9, size: 1.0});
// the fix: update the DB first, then delete the key, next read is fresh
fl({a: 'db', b: 'cache', t0: T + 7.4, t1: EV.deleteAt, color: C.HIGH, label: 'delete key', arc: 1.4, side: -0.6, size: 1.1});
fl({a: 'phone', b: 'cache', t0: T + 8.2, t1: T + 8.6, color: C.MID, arc: 0.8, size: 0.9});
fl({a: 'cache', b: 'db', t0: T + 8.6, t1: T + 9.0, color: C.LOW, arc: 1.1, side: 0.8, size: 0.9});
fl({a: 'db', b: 'cache', t0: T + 9.0, t1: T + 9.5, color: C.VIOLET, arc: 1.4, side: -0.8, size: 0.9});
fl({a: 'cache', b: 'phone', t0: T + 9.6, t1: EV.fresh, color: C.OK, label: '799', arc: 0.9, size: 1.0});

// ---------------------------------------------------------------- Step 5: the stampede
for (let i = 0; i < 18; i++) {
  const t = P + 1.25 + i * 0.12 + random('fa' + i) * 0.05;
  const side = (random('fs' + i) - 0.5) * 3.2;
  fl({a: 'phone', b: 'cache', t0: t, t1: t + 0.5, color: C.HIGH, size: 0.75, arc: 0.8, side: side * 0.5, trail: 6, label: i === 0 ? 'miss!' : undefined});
  fl({a: 'cache', b: 'db', t0: t + 0.5, t1: t + 1.3, color: C.HIGH, size: 0.75, arc: 0.8 + random('fh' + i) * 1.4, side, trail: 6});
}
for (let i = 0; i < 12; i++) {
  const t = P + 3.3 + i * 0.15 + random('fb' + i) * 0.05;
  const side = (random('gs' + i) - 0.5) * 3.2;
  fl({a: 'phone', b: 'cache', t0: t, t1: t + 0.5, color: C.HIGH, size: 0.75, arc: 0.8, side: side * 0.5, trail: 6});
  fl({a: 'cache', b: 'db', t0: t + 0.5, t1: t + 1.3, color: C.HIGH, size: 0.75, arc: 0.8 + random('gh' + i) * 1.4, side, trail: 6});
}

// ---------------------------------------------------------------- Step 6: the fix
// only the first request rebuilds
fl({a: 'phone', b: 'cache', t0: X + 1.2, t1: X + 1.7, color: C.MID, label: '1st', arc: 0.8, size: 1.1});
fl({a: 'cache', b: 'db', t0: X + 1.7, t1: X + 2.5, color: C.OK, label: 'rebuild', arc: 1.2, side: 0.8, size: 1.1});
fl({a: 'db', b: 'cache', t0: X + 2.6, t1: EV.rebuilt, color: C.VIOLET, label: 'fresh', arc: 1.4, side: -0.8, size: 1.1});
// the waiting crowd is released from the shelf
for (let i = 0; i < 6; i++) {
  const t = EV.rebuilt + 0.1 + i * 0.12;
  fl({a: 'cache', b: 'phone', t0: t, t1: t + 0.6, color: C.OK, size: 0.8, arc: 0.8, side: (i - 2.5) * 0.4, trail: 8, label: i === 0 ? 'ok' : undefined});
}
// second idea: serve the old copy while one request refreshes in the background
fl({a: 'cache', b: 'db', t0: X + 4.4, t1: X + 5.1, color: C.OK, arc: 1.2, side: 0.8, size: 0.9});
fl({a: 'db', b: 'cache', t0: X + 5.2, t1: X + 5.9, color: C.VIOLET, arc: 1.4, side: -0.8, size: 0.9});
for (let i = 0; i < 5; i++) {
  const t = X + 4.6 + i * 0.15;
  fl({a: 'cache', b: 'phone', t0: t, t1: t + 0.7, color: C.MID, size: 0.8, arc: 0.8, side: (i - 2) * 0.4, trail: 8, label: i === 0 ? 'old copy' : undefined});
}

// ---------------------------------------------------------------- outro: calm traffic
[O + 0.5, O + 1.8, O + 3.2, O + 4.5, O + 5.8].forEach((t) => hit(t));

export const FLIGHTS: Flight[] = F;

export const REVEAL = {
  phone: 0,
  cache: K + 0.3,
  db: S - 0.2,
};
