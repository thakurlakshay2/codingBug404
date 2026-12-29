import React from 'react';
import {Easing, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, W, H, clamp01, ev} from './timeline';
import {POS, cameraAt, V3} from './camera';
import {FLIGHTS, REVEAL} from './scene/flights';
import {arcPos, storyAt} from './scene/World';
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

const stationTags = (t: number): Tag[] => {
  const out: Tag[] = [];
  const st = storyAt(t);
  const add = (id: 'vault' | 'maker' | 'checker' | 'otp', text: string, color: string, up: number, from: number) => {
    const a = clamp01((t - from) / 0.35);
    if (a > 0.01) out.push({key: 'st-' + id, text, color, at: [POS[id][0], POS[id][1] + up, POS[id][2]], alpha: a, kind: 'station', pri: 4});
  };
  const sealed = t >= ev('seal').t;
  add('vault', 'VAULT', st.turned ? C.HIGH : C.OK, -1.45, ev('maker.pop').t - 0.6);
  add('maker', 'MAKER', C.LOW, 1.6, REVEAL.maker + 0.4);
  add('checker', st.turned ? 'CHECKER?' : 'CHECKER', st.turned ? C.HIGH : sealed ? C.OK : C.VIOLET, 1.6, REVEAL.checker + 0.4);
  add('otp', 'OTP', st.cracked ? C.HIGH : sealed ? C.OK : C.MID, 1.3, REVEAL.otp + 0.5);
  const note = (key: string, text: string, color: string, at: V3, t0: number, t1: number) => {
    const a = clamp01((t - t0) / 0.35) * (1 - clamp01((t - t1) / 0.35));
    if (a > 0.01) out.push({key, text, color, at, alpha: a, kind: 'note', pri: 3});
  };
  const sc = ev('scatter');
  note('n-count', '1,113 transfers, 57 banks', C.HIGH, [POS.vault[0], POS.vault[1] - 2.5, POS.vault[2]], sc.t, sc.t + (sc.dur ?? 1) + 1.2);
  const tg = ev('targets');
  note('n-bcci', 'BCCI', C.MID, [POS.tgtA[0], POS.tgtA[1] + 0.8, POS.tgtA[2]], tg.t, tg.t + 2.4);
  note('n-road', 'Sadak yojana', C.MID, [POS.tgtB[0], POS.tgtB[1] + 0.8, POS.tgtB[2]], tg.t, tg.t + 2.4);
  const un = ev('unknown');
  note('n-unk', 'tareeka: jaanch jaari', C.MID, [POS.otp[0], POS.otp[1] - 1.5, POS.otp[2]], un.t, un.t + 2.8);
  const rf = ev('refund');
  note('n-ref', 'wapas credit', C.OK, [POS.vault[0], POS.vault[1] - 2.5, POS.vault[2]], rf.t + 0.6, rf.t + 3.0);
  const na = ev('noarrest');
  note('n-arr', 'giraftari: 0 report', C.LOW, [POS.vault[0], POS.vault[1] - 2.5, POS.vault[2]], na.t, na.t + 3.0);
  const th = ev('third');
  note('n-third', 'ADMIN KEY', C.HIGH, [POS.checker[0], POS.checker[1] + 3.2, POS.checker[2]], th.t + 0.4, th.t + 6);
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
    const size = tag.kind === 'packet' ? 36 : tag.kind === 'note' ? 32 : 40;
    const w = tag.text.length * size * (tag.kind === 'station' ? 0.62 : 0.6) + 44;
    const h = size + 26;
    let x = Math.min(W - SAFE.side - w / 2, Math.max(SAFE.side + w / 2, p.x));
    let y = Math.min(SAFE.bottom, Math.max(SAFE.top, p.y));
    for (let n = 0; n < 6; n++) {
      const hit = placed.find((r) => x - w / 2 < r.x1 && x + w / 2 > r.x0 && y - h / 2 < r.y1 && y + h / 2 > r.y0);
      if (!hit) break;
      if (tag.kind === 'packet') { y = -999; break; } // a packet tag never jumps over a station: it hides while it would overlap
      y = hit.y0 - h / 2 - 8;
    }
    if (y < 0) continue;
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
