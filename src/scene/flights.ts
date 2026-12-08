import {C, bs} from '../timeline';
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
  cube?: boolean; // encrypted packets are drawn as shielded cubes
};

const w = bs('wifi');
const d = bs('dns');
const h = bs('handshake');
const s = bs('tls');
const q = bs('http');

// Every packet in the video. Times are seconds from the start and follow the caption cues.
export const FLIGHTS: Flight[] = [
  // Step 1: phone -> router
  {a: 'phone', b: 'router', t0: w + 1.0, t1: w + 2.8, color: C.MID, label: 'request', arc: 1.4},

  // Step 2: DNS question and answer
  {a: 'router', b: 'dns', t0: d + 3.6, t1: d + 5.2, color: C.LOW, label: 'google.com ?', arc: 1.2},
  {a: 'dns', b: 'phone', t0: d + 7.4, t1: d + 9.2, color: C.VIOLET, label: 'IP address', arc: 2.4, side: 1.5},

  // Step 3: three-way handshake between phone and server
  {a: 'phone', b: 'server', t0: h + 3.0, t1: h + 4.1, color: C.MID, label: 'SYN', arc: 2.2, side: 1.2},
  {a: 'server', b: 'phone', t0: h + 4.1, t1: h + 5.2, color: C.LOW, label: 'SYN-ACK', arc: 2.2, side: -1.2},
  {a: 'phone', b: 'server', t0: h + 5.2, t1: h + 6.3, color: C.OK, label: 'ACK', arc: 2.2, side: 1.2},

  // Step 4: encrypted traffic
  {a: 'phone', b: 'server', t0: s + 3.4, t1: s + 5.0, color: C.OK, label: 'x9#kQ2', cube: true, arc: 1.0, size: 1.3},
  {a: 'server', b: 'phone', t0: s + 4.4, t1: s + 6.1, color: C.OK, label: '7$aF!p', cube: true, arc: 1.0, size: 1.3},

  // Step 5: GET / and the three files coming back
  {a: 'phone', b: 'server', t0: q + 0.6, t1: q + 2.4, color: C.MID, label: 'GET /', arc: 1.6, size: 1.2},
  {a: 'server', b: 'phone', t0: q + 3.6, t1: q + 5.2, color: C.LOW, label: 'HTML', arc: 1.8, side: 1.4, size: 1.2},
  {a: 'server', b: 'phone', t0: q + 4.2, t1: q + 5.8, color: C.HIGH, label: 'CSS', arc: 1.8, side: 0, size: 1.2},
  {a: 'server', b: 'phone', t0: q + 4.8, t1: q + 6.4, color: C.MID, label: 'JS', arc: 1.8, side: -1.4, size: 1.2},
];

export const REVEAL = {
  phone: 0,
  router: w - 0.2,
  dns: d - 0.2,
  server: h - 0.7,
};
