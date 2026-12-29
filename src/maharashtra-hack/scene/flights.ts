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
  cube?: boolean;
};

// Every named packet in the video. Times come from script.json events (R4). The swarm of small red packets is in World.tsx (Swarm).
export const FLIGHTS: Flight[] = [
  {a: 'maker', b: 'checker', t0: ev('mk.pay').t, t1: ev('mk.pay').end, color: C.LOW, label: 'PAY (sample)', arc: 1.6, size: 1.2},
  {a: 'checker', b: 'otp', t0: ev('otp.in').t, t1: ev('otp.in').end, color: C.MID, label: 'OTP maanga', arc: 1.4, size: 1.2},
  {a: 'otp', b: 'vault', t0: ev('otp.out').t, t1: ev('otp.out').end, color: C.OK, label: 'OTP ok', arc: 1.0, size: 1.2},
  {a: 'atk', b: 'checker', t0: ev('atk.in').t, t1: ev('atk.in').end, color: C.HIGH, label: 'role badlo', arc: 1.2, size: 1.5},
  {a: 'maker', b: 'checker', t0: ev('fk.a').t, t1: ev('fk.a').end, color: C.HIGH, label: 'FAKE', arc: 1.4, size: 1.1},
  {a: 'checker', b: 'otp', t0: ev('fk.b').t, t1: ev('fk.b').end, color: C.HIGH, label: 'FAKE', arc: 1.4, size: 1.1},
  {a: 'otp', b: 'vault', t0: ev('fk.c').t, t1: ev('fk.c').end, color: C.HIGH, label: 'FAKE', arc: 1.0, size: 1.1},
];

// A station appears when its sound event says so (R12). The vault, maker and checker are in the hook; the OTP gate has its own beat.
export const REVEAL = {
  vault: 0,
  maker: ev('maker.pop').t,
  checker: ev('checker.pop').t,
  otp: ev('otp.pop').t,
};
