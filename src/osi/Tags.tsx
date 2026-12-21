import React from 'react';
import {Easing, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, W, H, beats, clamp01, ev} from './timeline';
import {FLOOR_IDS, POS, TOWER_X, cameraAt, floorY, V3} from './camera';
import {FLIGHTS, REVEAL} from './scene/flights';
import {arcPos, failing, floorState, stateColor} from './scene/World';
import {MONO, SANS} from './fonts';

// Screen-space tags: station names and packet labels are real HTML text drawn on top of the 3D scene.
// Same size at every camera distance, crisp at 4K, never stretched by perspective, never hidden by 3D objects.
// A small collision pass moves a tag up if it would cover another tag.
const FOV = 50;
const SAFE = {top: 330, bottom: 1100, side: 40};

function project(p: V3, t: number): {x: number; y: number; z: number} | null {
  const {pos, look} = cameraAt(t);
  const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a: V3): V3 => {
    const l = Math.hypot(...a);
    return [a[0] / l, a[1] / l, a[2] / l];
  };
  const fwd = norm(sub(look, pos));
  const right = norm(cross(fwd, [0, 1, 0]));
  const up = cross(right, fwd);
  const d = sub(p, pos);
  const z = dot(d, fwd);
  if (z < 0.3) return null;
  const f = 1 / Math.tan((FOV / 2) * (Math.PI / 180));
  const nx = ((dot(d, right) / z) * f) / (W / H);
  const ny = (dot(d, up) / z) * f;
  return {x: (nx * 0.5 + 0.5) * W, y: (1 - (ny * 0.5 + 0.5)) * H, z};
}

type Tag = {key: string; text: string; color: string; at: V3; alpha: number; kind: 'station' | 'packet' | 'note'; pri: number};

const FLOOR_NAMES = ['PHYSICAL', 'DATA LINK', 'NETWORK', 'TRANSPORT', 'SESSION', 'PRESENTATION', 'APPLICATION'];
// a real-life example for every layer, shown while the camera is on that floor
const ANALOGY = ['WiFi / cable = sadak', 'MAC = phone ka ID card', 'IP = ghar ka pata', 'TCP = registered post', 'session = phone call', 'certificate = ID proof', 'app = jo tum dekhte ho'];
const BEAT_OF = ['l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7'];

const stationTags = (t: number): Tag[] => {
  const out: Tag[] = [];
  const outroWide = clamp01((t - (ev('cam.outro').t + 1.0)) / 0.35);
  const phoneA = clamp01((t - (beats[1].start + 0.1)) / 0.35);
  if (phoneA > 0.01) out.push({key: 'st-phone', text: 'PHONE', color: failing(t) ? C.HIGH : C.LOW, at: [POS.phone[0], POS.phone[1] + 1.75, POS.phone[2]], alpha: phoneA * (1 - clamp01((t - ev('cam.cta').t) / 0.4)), kind: 'station', pri: 4});
  const dateOn = ev('beam').t;
  if (t >= dateOn && t < ev('fix').t + 2.2) {
    const bad = t < ev('fix').t;
    const a = clamp01((t - dateOn) / 0.3) * (1 - clamp01((t - (ev('fix').t + 1.6)) / 0.6));
    out.push({key: 'date', text: bad ? 'PHONE DATE: 2019' : 'DATE: AUTO', color: bad ? C.HIGH : C.OK, at: [POS.phone[0], POS.phone[1] - 1.7, POS.phone[2]], alpha: a, kind: 'note', pri: 3});
  }
  for (let n = 1; n <= 7; n++) {
    const id = FLOOR_IDS[n - 1];
    const bt = beats.find((b) => b.id === BEAT_OF[n - 1])!;
    const from = REVEAL[id] + 0.35;
    const till = n === 6 ? ev('pass.6').t + 0.8 : bt.end + 0.3;
    const own = clamp01((t - from) / 0.35) * (1 - clamp01((t - till) / 0.3));
    const a = own;
    if (a > 0.01) {
      const st = floorState(n, t);
      out.push({key: 'fl-' + n, text: `L${n} ${FLOOR_NAMES[n - 1]}`, color: stateColor(st), at: [POS[id][0], POS[id][1] + 0.85, POS[id][2]], alpha: a, kind: 'station', pri: 4});
    }
    if (outroWide > 0.01) out.push({key: 'ow-' + n, text: FLOOR_NAMES[n - 1], color: C.OK, at: [POS[id][0] + 3.6, POS[id][1], POS[id][2]], alpha: outroWide, kind: 'note', pri: 3});
    const anFrom = n === 7 ? ev('cam.l7').t + 0.9 : bt.start + 0.9;
    const an = clamp01((t - anFrom) / 0.35) * (1 - clamp01((t - (bt.end - 0.1)) / 0.3));
    if (an > 0.01) out.push({key: 'an-' + n, text: ANALOGY[n - 1], color: C.MID, at: [POS[id][0], POS[id][1] - 0.37, POS[id][2]], alpha: an, kind: 'note', pri: 3});
    const pass = ev(`pass.${n}`).t;
    const pa = clamp01((t - pass) / 0.2) * (1 - clamp01((t - (pass + 1.0)) / 0.3));
    if (pa > 0.01 && n !== 6) out.push({key: 'ps-' + n, text: 'PASS', color: C.OK, at: [POS[id][0], POS[id][1] + 1.25, POS[id][2]], alpha: pa, kind: 'packet', pri: 2});
  }
  // the villain, named
  const fail = ev('fail.tag').t;
  const fa = clamp01((t - fail) / 0.25) * (1 - clamp01((t - (ev('fix').t + 0.2)) / 0.3));
  if (fa > 0.01) out.push({key: 'villain', text: 'CERT_DATE_INVALID', color: C.HIGH, at: [POS.f6[0] + 0.2, POS.f6[1] + 1.35, POS.f6[2]], alpha: fa, kind: 'note', pri: 5});
  // encapsulation note
  const dr = ev('drop').t;
  const da = clamp01((t - (dr + 0.2)) / 0.3) * (1 - clamp01((t - (ev('shell.1').t + 0.5)) / 0.3));
  if (da > 0.01) out.push({key: 'wrap', text: 'har layer pe wrapper', color: C.MID, at: [TOWER_X - 4.5, floorY(5), 1.3], alpha: da, kind: 'note', pri: 3});
  return out;
};

const packetTags = (t: number): Tag[] =>
  FLIGHTS.flatMap((f, i) => {
    if (!f.label) return [];
    const raw = (t - f.t0) / (f.t1 - f.t0);
    if (raw <= 0 || raw >= 1.12) return [];
    const head = arcPos(f, Easing.inOut(Easing.quad)(clamp01(raw)));
    const fade = raw > 1 ? 1 - (raw - 1) / 0.12 : 1;
    return [{key: 'pk-' + i, text: f.label, color: f.color, at: [head[0], head[1] + 0.5, head[2]] as V3, alpha: fade * clamp01(raw / 0.08), kind: 'packet' as const, pri: 2}];
  });

export const Tags: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const tags = [...packetTags(t), ...stationTags(t)].sort((a, b) => b.pri - a.pri); // stations first, so a name tag stays next to its object; packets move out of the way
  const placed: {x0: number; x1: number; y0: number; y1: number}[] = [];
  const nodes: React.ReactNode[] = [];
  for (const tag of tags) {
    const p = project(tag.at, t);
    if (!p) continue;
    if (tag.kind !== 'packet' && (p.y < SAFE.top - 20 || p.y > SAFE.bottom + 20 || p.x < 0 || p.x > W)) continue;
    const size = tag.kind === 'packet' ? 36 : tag.kind === 'note' ? 32 : 40;
    const w = tag.text.length * size * (tag.kind === 'station' ? 0.62 : 0.6) + 44;
    const h = size + 26;
    let x = Math.min(W - SAFE.side - w / 2, Math.max(SAFE.side + w / 2, p.x));
    let y = Math.min(SAFE.bottom, Math.max(SAFE.top, p.y));
    for (let n = 0; n < 6; n++) {
      const hit = placed.find((r) => x - w / 2 < r.x1 && x + w / 2 > r.x0 && y - h / 2 < r.y1 && y + h / 2 > r.y0);
      if (!hit) break;
      y = hit.y0 - h / 2 - 8;
    }
    y = Math.max(SAFE.top, y);
    placed.push({x0: x - w / 2, x1: x + w / 2, y0: y - h / 2, y1: y + h / 2});
    const pop = spring({frame: frame - Math.max(0, Math.floor((t - 0.0) * fps)), fps, config: {damping: 14, stiffness: 160}});
    nodes.push(
      <div
        key={tag.key}
        style={{
          position: 'absolute',
          left: x,
          top: y,
          transform: 'translate(-50%,-50%)',
          opacity: tag.alpha,
          fontFamily: tag.kind === 'packet' ? MONO : SANS,
          fontWeight: tag.kind === 'packet' ? 700 : 800,
          fontSize: size,
          letterSpacing: tag.kind === 'station' ? 2 : 0,
          color: tag.color,
          background: 'rgba(7,11,24,0.9)',
          border: `3px solid ${tag.color}`,
          borderRadius: 26,
          padding: '6px 20px',
          whiteSpace: 'nowrap',
          boxShadow: `0 0 24px ${tag.color}55`,
          lineHeight: 1.1,
        }}
      >
        {tag.text}
      </div>,
    );
    void pop;
  }
  return <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>{nodes}</div>;
};
