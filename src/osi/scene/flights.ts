import {C, ev} from '../timeline';
import {StationId} from '../camera';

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
  cube?: boolean;
};

const hop = (id: string, a: StationId, b: StationId, extra: Partial<Flight> = {}): Flight => ({
  a, b, t0: ev(id).t, t1: ev(id).end, color: C.MID, arc: 0.6, side: 0.8, size: 1.0, ...extra,
});

// The check orb climbs the tower, one hop per floor. Times come from script events.
export const FLIGHTS: Flight[] = [
  hop('hop.1', 'phone', 'f1', {arc: 1.2, side: 0}),
  hop('hop.2', 'f1', 'f2'),
  hop('hop.3', 'f2', 'f3', {side: -0.8}),
  hop('hop.4', 'f3', 'f4'),
  hop('hop.5', 'f4', 'f5', {side: -0.8}),
  hop('hop.6', 'f5', 'f6'),
  hop('hop.7', 'f6', 'f7', {side: -0.8}),
  hop('climb', 'f1', 'f7', {arc: 0.3, side: 1.6, size: 0.9, color: C.OK}),
];

// A floor pops in just before the camera needs it.
export const REVEAL: Record<StationId, number> = {
  phone: 0,
  f1: ev('floor.1').t,
  f2: ev('floor.2').t,
  f3: ev('floor.3').t,
  f4: ev('floor.4').t,
  f5: ev('floor.5').t,
  f6: ev('floor.6').t,
  f7: ev('floor.7').t,
};
