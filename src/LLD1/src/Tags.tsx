import React from 'react';
import {Easing, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, W, H, bs, clamp01, ev} from './timeline';
import {POS, cameraAt, V3} from './camera';
import {FLIGHTS, REVEAL} from './scene/flights';
import {arcPos, chipPos, chipShow} from './scene/World';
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

// Window helper: 1 while t is inside [a, b], with short fades
const win = (t: number, a: number, b: number) => clamp01((t - a) / 0.35) * (1 - clamp01((t - b) / 0.3));

const stationTags = (t: number): Tag[] => {
  const out: Tag[] = [];
  const outroStart = bs('outro');
  const add = (key: string, text: string, color: string, at: V3, alpha: number, kind: Tag['kind'] = 'station', pri = 4) => {
    if (alpha > 0.01) out.push({key, text, color, at, alpha, kind, pri});
  };
  const P = (id: string, dx: number, dy: number, dz = 0): V3 => [POS[id][0] + dx, POS[id][1] + dy, POS[id][2] + dz];

  // station names, each only while its pattern is on screen (and never over the outro list)
  add('st-charger', 'CHARGER', C.MID, P('charger', 0, 1.95), win(t, bs('fac') + 0.2, bs('obs')));
  add('st-factory', 'FACTORY', C.LOW, P('factory', 0, 1.75), win(t, REVEAL.factory + 0.5, bs('pay')));
  add('st-notifier', 'NOTIFIER', C.VIOLET, P('notifier', 0, 2.25), win(t, REVEAL.notifier + 0.5, bs('trap')));
  add('st-core', 'PRICE MANAGER', C.MID, P('core', 0, 2.2), win(t, REVEAL.core + 0.5, outroStart - 0.2) * (1 - win(t, ev('thread.a').t - 0.2, ev('fixed').t + 2.5)));
  add('rx-app', 'APP', C.LOW, P('rxApp', 0, 0.75), win(t, REVEAL.notifier + 0.7, bs('trap')), 'packet', 2);
  add('rx-sms', 'SMS', C.MID, P('rxSms', 0, 0.75), win(t, REVEAL.notifier + 0.8, bs('trap')), 'packet', 2);
  add('rx-wa', 'WHATSAPP', C.OK, P('rxWa', 0, 0.75), win(t, REVEAL.notifier + 0.9, bs('trap')), 'packet', 2);

  // hook: the three plug types nobody planned for
  const plugT = ev('plugs').t;
  const plugA = win(t, plugT, bs('fac') - 0.3);
  [['CCS2 ?', C.MID, -1.5, 0.9], ['Type 2 ?', C.LOW, 1.5, 0.3], ['GB/T ?', C.VIOLET, -1.2, -0.7]].forEach(([txt, col, dx, dy], i) => {
    const a = clamp01((t - (plugT + i * 0.25)) / 0.3) * plugA;
    add('plug-' + i, txt as string, col as string, P('charger', dx as number, dy as number, 0.4), a, 'note', 3);
  });

  // payment chips (Strategy)
  const showPay = chipShow(t);
  ['UPI', 'CARD', 'WALLET'].forEach((name, i) => {
    const q = chipPos(i, t);
    add('pay-' + i, name, [C.OK, C.LOW, C.VIOLET][i], [q[0], q[1] - 0.55, q[2]], showPay, 'packet', 2);
  });

  // one line of code under each pattern (screen-space, same crisp font as everything else)
  const codeNote = (id: string, text: string, color: string, at: V3, until: number) => add('code-' + id, text, color, at, win(t, ev(id).t, until), 'note', 3);
  codeNote('code.fac', 'factory.create("CCS2")', C.LOW, P('factory', 0, -1.55), bs('pay'));
  codeNote('code.pay', 'charger.pay(new UPI())', C.OK, P('charger', 0.2, -2.1), bs('obs'));
  codeNote('code.obs', 'session.subscribe(user)', C.VIOLET, P('notifier', 0, -2.0), bs('trap'));
  codeNote('code.core', 'PriceManager.getInstance()', C.MID, P('core', 0, -2.1), bs('race'));

  // observer story
  add('full', '100% FULL', C.OK, P('notifier', 0, 3.05), win(t, ev('full').t, ev('full').t + 1.8), 'note', 3);

  // singleton story
  const nullA = win(t, ev('both.null').t, ev('dup').t + 0.2);
  add('null', 'if (instance == null)', C.MID, P('core', 0, -2.1), nullA, 'note', 3);
  const dupA = win(t, ev('dup').t + 0.2, ev('lock').t);
  add('inst1', 'INSTANCE #1', C.HIGH, P('core', -0.95, 1.9), dupA, 'note', 3);
  add('inst2', 'INSTANCE #2', C.HIGH, P('core', 1.9, 1.9), dupA, 'note', 3);
  add('race', 'RACE CONDITION', C.HIGH, P('core', 0.5, -2.3), win(t, ev('race.tag').t, ev('lock').t), 'station', 5);
  add('locked', 'LOCKED', C.OK, P('core', -0.95, 2.1), win(t, ev('lock').t + 0.3, ev('fixed').t + 2.5), 'station', 5);
  add('one', '1 INSTANCE', C.OK, P('core', 0, -2.1), win(t, ev('fixed').t, bs('outro') - 0.2), 'note', 3);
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
