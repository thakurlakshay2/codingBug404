import {C, ev} from '../timeline';
import {POS} from '../camera';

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
  cube?: boolean; // finished connectors are drawn as shielded cubes
};

const F = (id: string) => ({t0: ev(id).t, t1: ev(id).end});

// Every packet in the video. Times come from the script events (R2, R4); nothing is typed here.
export const FLIGHTS: Flight[] = [
  // Pattern 1, Factory: the charger asks for a connector, the factory sends back the right one
  {a: 'charger', b: 'factory', ...F('car.req'), color: C.MID, label: 'CCS2', arc: 1.4},
  {a: 'factory', b: 'charger', ...F('conn.out'), color: C.OK, label: 'Connector', cube: true, arc: 1.6, side: 1.2, size: 1.2},

  // Pattern 3, Observer: one event from the tower fans out to every subscriber
  {a: 'notifier', b: 'rxApp', ...F('sub.1'), color: C.VIOLET, arc: 0.8, size: 1.0},
  {a: 'notifier', b: 'rxSms', ...F('sub.2'), color: C.VIOLET, arc: 0.8, size: 1.0},
  {a: 'notifier', b: 'rxWa', ...F('sub.3'), color: C.VIOLET, arc: 0.8, size: 1.0},

  // Pattern 4, Singleton: two threads reach the same crystal together, then one thread passes the lock
  {a: 'tA', b: 'core', ...F('thread.a'), color: C.MID, label: 'Thread A', arc: 1.0, side: 0.6, size: 1.2},
  {a: 'tB', b: 'core', ...F('thread.b'), color: C.LOW, label: 'Thread B', arc: 1.0, side: -0.6, size: 1.2},
  {a: 'tB', b: 'core', ...F('thread.c'), color: C.LOW, label: 'Thread B', arc: 1.0, side: -0.6, size: 1.2},
];

// A station appears when its sound event says so (R12).
export const REVEAL: Record<string, number> = {
  charger: 0,
  factory: ev('factory.pop').t,
  notifier: ev('notifier.pop').t,
  core: ev('core.pop').t,
};
