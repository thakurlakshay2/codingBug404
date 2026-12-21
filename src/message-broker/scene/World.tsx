import React, {useMemo} from 'react';
import {random, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {C, H, W, beats} from '../timeline';
import {MONO, SANS} from '../fonts';
import {Beam, Block, Envelope, Flight, Glow, Label, Ring, V3, cue, ease, lerp, mix, pop, ramp} from './kit';

type P = {t: number};
// camera keys per beat: [time, camX, camY, camZ, aimX, aimY, fov]
type K = [number, number, number, number, number, number, number];
const CAM: Record<string, K[]> = {
  hook: [[0, 0.3, 0.2, 8.6, 0, 0.1, 40], [0.7, 0.3, 0.2, 9.2, 0, 0.1, 40], [1.4, -1.4, 0.4, 12.5, 0, 0, 40], [4.3, 1.6, 0.6, 12.5, 0, 0, 40], [6.6, 0, 0, 7, 0, 0, 40]],
  chain: [[0, -3, 3, 11, 0, 1.2, 40], [2.6, -2.5, 2, 13, 0, 0.6, 40], [6.3, 3, 0.5, 14.5, 0, -0.1, 40], [10.7, 0.5, 0, 14.5, 0, 0, 40]],
  crash: [[0, 0.5, 0, 14, 0, 0.35, 40], [2.4, 1.5, -0.5, 12, 0.4, -0.15, 40], [3.1, 0, 0, 16.5, 0, 0, 42], [8, -1.5, 0.5, 14.5, 0, 0, 40]],
  broker: [[0, 0, -4, 9, 0, 1.6, 50], [1.6, 0, 0.5, 14, 0, 0.1, 40], [5.3, -3, 1.2, 13.5, 0, 0, 40], [8.6, 2.5, 0.8, 13.5, 0, -0.2, 40], [11.7, 0, 0, 12.5, 0, 0, 40]],
  why: [[0, 0, 0, 11, 0, 0, 40], [3.4, 0.8, 0, 12.5, 0, 0, 40], [3.7, -3, 2.5, 14, 0, 0, 40], [6.1, -1, 1, 13.5, 0, 0, 40], [8.1, 0, 0, 12.5, 0, 0, 40]],
  sqs: [[0, 7, 1, 11, 0, 0, 40], [3.2, 0, 1.2, 14, 0, 0, 40], [6.8, -2.8, 2, 13, 0, -0.2, 40], [10.5, 0, 0.4, 14.5, 0, 0, 40], [13.8, 1.5, 0.4, 14, 0, 0, 40]],
  kafka: [[0, -7, 1.5, 11, 0, 0, 40], [2.8, -2, 2.2, 13.5, 0, 0, 40], [5.8, 1.5, 1.5, 13, 0, 0, 40], [8.8, 3.5, 1, 13.5, 0, 0, 40], [11.6, 0, 1.5, 14.5, 0, 0, 40]],
  pulsar: [[0, 0, 7, 12, 0, 0, 40], [2.6, -2, 1.5, 14, 0, 0, 40], [5.4, 2, -0.5, 13, 0, -0.5, 40], [7.7, 0, 0.8, 14.5, 0, 0, 40], [13.3, -2.5, 1.5, 14, 0, 0, 40]],
  verdict: [[0, 0, 0, 14, 0, 0, 40], [9, 1.5, 0, 14, 0, 0, 40]],
  cliff: [[0, -1, 0, 13, 0, 0, 40], [2.3, 0, 0, 11, 0, -0.2, 40], [3.0, 0, 0, 9.5, 0, -0.2, 40], [8, 0, 0.4, 13, 0, 0, 40]],
};
// [beat, time in beat, strength]
const SHAKE: [string, number, number][] = [['hook', 0.8, 0.28], ['crash', 0.3, 0.1], ['crash', 2.9, 0.45], ['broker', 1.15, 0.2], ['pulsar', cue('pulsar', 3) + 0.15, 0.25], ['cliff', 2.75, 0.35]];

const Rig: React.FC<{id: string; t: number}> = ({id, t}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const k = CAM[id];
  let i = 0; while (i < k.length - 2 && t > k[i + 1][0]) i++;
  const a = k[i], b = k[i + 1];
  const p = ease((t - a[0]) / (b[0] - a[0]));
  const v = a.map((x, j) => lerp(x, b[j], p));
  let sx = 0, sy = 0;
  for (const [bid, at, s] of SHAKE) if (bid === id && t >= at && t < at + 0.7) { const d = s * (1 - (t - at) / 0.7); sx += Math.sin(t * 97) * d; sy += Math.cos(t * 83) * d; }
  camera.position.set(v[1] + Math.sin(t * 0.7) * 0.25 + sx, v[2] + Math.cos(t * 0.55) * 0.18 + sy, v[3]);
  camera.fov = v[6];
  camera.lookAt(v[4] + sx * 0.5, v[5] + sy * 0.5, 0);
  camera.updateProjectionMatrix();
  return null;
};

const Atmos: React.FC<{t: number; color: string; floor?: boolean}> = ({t, color, floor = true}) => {
  const pts = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const a = new Float32Array(500 * 3);
    for (let i = 0; i < 500; i++) { a[i * 3] = (random('x' + i) - 0.5) * 30; a[i * 3 + 1] = (random('y' + i) - 0.5) * 34; a[i * 3 + 2] = -random('z' + i) * 22 + 3; }
    g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    return g;
  }, []);
  const grid = useMemo(() => new THREE.GridHelper(60, 40, color, color), [color]);
  const m = grid.material as THREE.Material; m.transparent = true; m.opacity = 0.17;
  return (
    <group>
      <points geometry={pts} position={[0, (t * 0.25) % 2, 0]}><pointsMaterial size={0.055} color={color} transparent opacity={0.75} /></points>
      {floor ? <primitive object={grid} position={[0, -4.2, -(t % 1.5)]} /> : null}
    </group>
  );
};

// ------------------------------------------------ phone with a live canvas screen
const Phone: React.FC<{t: number; p?: V3; s?: number; mode: 'hook' | 'pay' | 'wait'}> = ({t, p = [0, 0, 0], s = 1, mode}) => {
  const {c, tex} = useMemo(() => { const c = document.createElement('canvas'); c.width = 540; c.height = 1060; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return {c, tex}; }, []);
  const g = c.getContext('2d')!;
  const fail = mode === 'hook' && t >= 0.8;
  g.fillStyle = fail ? '#2a0a14' : '#0e1830'; g.fillRect(0, 0, 540, 1060);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const circle = (col: string) => { g.fillStyle = col; g.beginPath(); g.arc(270, 340, 135, 0, 7); g.fill(); };
  const text = (s: string, y: number, size: number, col: string = C.INK, mono = false) => { g.font = `800 ${size}px ${mono ? MONO : SANS}`; g.fillStyle = col; g.fillText(s, 270, y); };
  const stroke = (pts: number[][]) => { g.strokeStyle = '#0c1220'; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i && x >= 0 ? g.lineTo(x, y) : g.moveTo(Math.abs(x), y))); g.stroke(); };
  if (mode === 'wait' || (mode === 'pay' && t > 1.4)) {
    g.lineWidth = 30; g.lineCap = 'round'; g.strokeStyle = C.MID; g.beginPath(); g.arc(270, 400, 130, t * 6, t * 6 + 4.2); g.stroke();
    text('Processing...', 660, 60); text(`${Math.max(0, t - 1.4).toFixed(1)} s`, 770, 90, C.MID, true);
  } else if (mode === 'pay') {
    text('Cart total', 330, 52, C.MUTED); text('Rs 999', 440, 130);
    const press = t > 1.1 ? 0.92 : 1;
    g.fillStyle = C.OK; g.beginPath(); g.roundRect(270 - 200 * press, 700 - 70 * press, 400 * press, 140 * press, 70); g.fill(); text('PAY', 702, 76, '#06241a');
  } else if (!fail) {
    circle(C.OK); stroke([[200, 345], [250, 395], [345, 290]]);
    text('Rs 999', 610, 120); text('paise kat gaye', 720, 54, C.MUTED);
  } else {
    circle(C.HIGH); stroke([[215, 285], [325, 395], [-325, 285], [215, 395]]);
    text('ORDER', 610, 100, C.HIGH); text('FAILED', 720, 100, C.HIGH); text('Rs 999 debited', 850, 46, C.MUTED);
    if (t < 1.25) for (let i = 0; i < 9; i++) { const y = random(`g${i}${Math.floor(t * 30)}`) * 1000; g.drawImage(c, 0, y, 540, 40, (random(`h${i}${Math.floor(t * 30)}`) - 0.5) * 120, y, 540, 40); }
  }
  tex.needsUpdate = true;
  return (
    <group position={p} scale={s}>
      <Block size={[2.85, 5.5, 0.28]} r={0.14} color={fail ? C.HIGH : C.LOW} glow={0.25} />
      <mesh position={[0, 0, 0.17]}><planeGeometry args={[2.62, 5.14]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
    </group>
  );
};

const Burst: React.FC<{t: number; at: number; p: V3; color: string; n?: number; spread?: number; seed: string}> = ({t, at, p, color, n = 40, spread = 4, seed}) => {
  const x = t - at;
  if (x < 0 || x > 1.8) return null;
  const e = 1 - Math.exp(-x * 4);
  return (
    <group position={p}>
      {Array.from({length: n}, (_, i) => {
        const a = random(seed + i) * Math.PI * 2, r = (0.35 + random(seed + 'r' + i)) * spread;
        return (
          <mesh key={i} position={[Math.cos(a) * r * e, Math.sin(a) * r * e - x * x * 1.3, (random(seed + 'z' + i) - 0.4) * 3 * e]} rotation={[x * 7 + i, x * 5, i]} scale={Math.max(0, 1 - x / 1.8)}>
            <tetrahedronGeometry args={[0.1 + random(seed + 's' + i) * 0.14]} />
            <meshBasicMaterial color={i % 4 ? color : '#ffffff'} />
          </mesh>
        );
      })}
    </group>
  );
};

// ================= ACT 0: hook
const Hook: React.FC<P> = ({t}) => {
  const q = cue('hook', 2);
  const slam = t > 0.8 ? Math.max(0, 1 - (t - 0.8) * 3) : 0;
  const away = ramp(t, q, 0.9);
  return (
    <group>
      <Glow p={[0, 0, -1.5]} s={11} color={t < 0.8 ? C.OK : C.HIGH} o={0.35 + slam * 0.5} />
      <group rotation={[0, Math.sin(t * 1.1) * 0.16 - away * 0.5, slam * Math.sin(t * 60) * 0.08]} position={[-away * 1.2, 0, 0]}>
        <Phone t={t} mode="hook" s={1 + slam * 0.1} />
      </group>
      <Burst t={t} at={0.8} p={[0, 0.4, 0.5]} color={C.HIGH} seed="hk" n={60} />
      {[0, 0.18, 0.36].map((d) => <Ring key={d} p={[0, 0.4, 0.3]} r={Math.max(0.01, (t - 0.8 - d) * 6)} color={C.HIGH} o={t > 0.8 + d ? 1 - (t - 0.8 - d) * 1.6 : 0} />)}
      <group position={[1.4, 0.2, 1.4]} scale={pop(t, q)} rotation={[0.2, t * 1.4, 0]}>
        <Block size={[1.5, 1.5, 1.5]} color={C.MID} glow={0.35} />
        <Glow s={4.5} color={C.MID} o={0.55} />
      </group>
      <Label text="?" p={[1.4, 0.2, 2.5]} h={1.3} color={C.MID} plain o={ramp(t, q + 0.2)} />
    </group>
  );
};

// ================= ACT 1 and 2: the synchronous chain, then the domino fall
const SVC: [string, V3, string][] = [['Payment', [1.35, 1.35, 0], C.LOW], ['Stock', [-1.35, 0.45, 0], C.LOW], ['SMS', [1.35, -0.45, 0], C.LOW], ['Email', [-1.35, -1.35, 0], C.LOW], ['Invoice', [1.35, -2.25, 0], C.LOW]];
const HUB: V3 = [-1.2, 2.15, 0];

const Chain: React.FC<{t: number; crash?: boolean}> = ({t, crash}) => {
  const q2 = cue('chain', 1), q3 = cue('chain', 2);
  const times = [q3, q3 + 0.5, q3 + 1.05, q3 + 1.7, 99];
  const fall = crash ? ramp(t, 2.9, 0.15) : 0;
  const sleep = crash ? ramp(t, 0.3, 0.4) : 0;
  const lock = crash ? pop(t, cue('crash', 2)) : 0;
  return (
    <group>
      <group position={HUB} scale={crash ? 1 : pop(t, q2 - 0.3)}>
        <Block size={[1.9, 0.8, 0.8]} color={fall ? C.HIGH : C.MID} glow={0.35} />
        <Label text="Order" p={[0, 0, 0.6]} h={0.45} plain />
        {!crash && t > q3 ? <Ring p={[1.55, 0, 0]} r={0.35} color={C.MID} rot={[0, 0, -t * 7]} arc={4.4} w={0.07} /> : null}
      </group>
      {!crash ? <group visible={t < q2 + 0.2}><Phone t={t} mode="pay" s={0.85 * (1 - ramp(t, q2 - 0.35))} p={[0, -0.2, 1]} /></group> : null}
      {SVC.map(([name, p, col], i) => {
        const on = crash ? i < 3 : t > times[i] + 0.35;
        const bad = (crash && i === 3) || fall > 0;
        const color = bad ? C.HIGH : on ? C.OK : col;
        const drop = fall ? Math.max(0, t - 2.9 - i * 0.12) : 0;
        const pos: V3 = [p[0] + Math.sign(p[0]) * drop * 0.15, p[1] - Math.min(drop * drop * 0.35, 0.5), p[2]];
        return (
          <group key={name} scale={crash ? 1 : pop(t, q2 + i * 0.18)}>
            <Beam a={HUB} b={pos} color={color} o={0.55 * (1 - fall * 0.6)} grow={crash ? 1 : ramp(t, times[i], 0.35)} />
            <group position={pos} rotation={[0, Math.sin(t + i) * 0.18, fall * (random('f' + i) - 0.5) * 0.7]}>
              <Block size={[1.85, 0.7, 0.7]} color={color} glow={on || bad ? 0.5 : 0.14} />
              <Label text={name} p={[0, 0, 0.6]} h={0.42} plain />
            </group>
            {on && !fall ? <Glow p={pos} s={2.4} color={C.OK} o={0.25} /> : null}
          </group>
        );
      })}
      {!crash ? SVC.map(([n, p], i) => <Flight key={n} t={t} at={times[i]} d={0.4} a={HUB} b={p} color={C.MID} s={0.8} />) : null}
      {crash ? (
        <>
          <Flight t={t} at={0.9} d={1.1} a={HUB} b={[SVC[3][1][0], SVC[3][1][1], 0.8]} color={C.MID} />
          {[0, 1, 2].map((i) => <Label key={i} text="Z" p={[-2.2 + i * 0.35, -0.8 + i * 0.38 + Math.sin(t * 3 + i) * 0.08, 0.8]} h={0.35 + i * 0.12} color={C.MUTED} plain o={sleep * (1 - fall) * ramp(t, 0.5 + i * 0.3)} />)}
          <Burst t={t} at={2.9} p={[-1.35, -1.35, 0.5]} color={C.HIGH} seed="c1" n={55} />
          <Burst t={t} at={3.15} p={HUB} color={C.HIGH} seed="c2" n={35} spread={3} />
          <Ring p={[-1.35, -1.35, 0.6]} r={Math.max(0.01, (t - 2.9) * 7)} color={C.HIGH} o={t > 2.9 ? 1 - (t - 2.9) : 0} w={0.08} />
          {/* chain links: everything is tied together */}
          {Array.from({length: 17}, (_, i) => (
            <Ring key={i} p={[Math.sin(i * 0.9) * 1.1, 2.1 - i * 0.28, 1.1]} r={0.2 * lock} color="#dfe6ff" w={0.05} rot={[i % 2 ? 1.2 : 0, i % 2 ? 0 : 0.9, 0]} />
          ))}
        </>
      ) : null}
    </group>
  );
};

// ================= the broker: a hexagonal post office
const BrokerCore: React.FC<{t: number; p: V3; s?: number}> = ({t, p, s = 1}) => (
  <group position={p} scale={s}>
    <mesh rotation={[0.25, t * 0.6, 0]}><cylinderGeometry args={[1.05, 1.05, 1.0, 6]} /><meshStandardMaterial color="#3a2a08" emissive={C.MID} emissiveIntensity={0.5} metalness={0.5} roughness={0.25} flatShading /></mesh>
    <mesh rotation={[0.25, t * 0.6, 0]}><cylinderGeometry args={[1.09, 1.09, 1.04, 6]} /><meshBasicMaterial color="#fff1c4" wireframe transparent opacity={0.45} /></mesh>
    <Envelope p={[0, Math.sin(t * 2.4) * 0.08, 1.25]} s={0.9} color="#ffffff" />
    <Ring r={1.55} color={C.MID} rot={[1.3, t * 0.5, 0]} />
    <Ring r={1.8} color={C.LOW} rot={[1.8, -t * 0.7, 0.3]} o={0.7} w={0.02} />
    <Glow s={5.5} color={C.MID} o={0.55} />
  </group>
);

const Broker: React.FC<P> = ({t}) => {
  const q2 = cue('broker', 1), q3 = cue('broker', 2), q4 = cue('broker', 3);
  const down = pop(t, 0.15, 1.0);
  const core: V3 = [0, lerp(7, 0.15, Math.min(down, 1.04)), 0];
  const prod: V3 = [-1.5, 1.95, 0], mail: V3 = [1.2, -2.3, 0];
  const sends = [q2 + 0.1, q2 + 0.7, q2 + 1.3, q3 + 0.2, q3 + 0.8, q3 + 1.4, q3 + 2.0];
  const waiting = sends.filter((a) => t > a + 0.65).length;
  const drained = t > q4 ? Math.floor((t - q4 - 0.2) / 0.22) : 0;
  const left = Math.max(0, waiting - Math.max(0, drained));
  const awake = t > q4;
  return (
    <group>
      <Beam a={[0, 8, -0.5]} b={[0, 0, -0.5]} color={C.MID} w={0.5} o={0.22 * ramp(t, 0.1)} />
      <BrokerCore t={t} p={core} />
      <Ring p={[0, 0.1, 0.3]} r={Math.max(0.01, (t - 1.15) * 6)} color={C.MID} o={t > 1.15 ? 1 - (t - 1.15) * 0.9 : 0} w={0.09} />
      <Label text="BROKER" p={[1.9, 1.2, 1]} h={0.52} color={C.MID} mono o={ramp(t, 1.3)} />
      <group position={prod} scale={pop(t, q2 - 0.4)}><Block size={[1.9, 0.75, 0.7]} color={C.LOW} glow={0.35} /><Label text="Order" p={[0, 0, 0.6]} h={0.42} plain />
        {t > q2 + 0.9 ? <Label text="done ✓" p={[0.2, 0.72, 0.3]} h={0.42} color={C.OK} /> : null}</group>
      <group position={mail} scale={pop(t, q3 - 0.3)}><Block size={[2, 0.8, 0.7]} color={awake ? C.OK : C.HIGH} glow={awake ? 0.5 : 0.12} /><Label text="Email" p={[0, 0, 0.6]} h={0.42} plain />
        <Label text={awake ? 'awake!' : 'zzz'} p={[1.35, 0.6, 0.4]} h={0.4} color={awake ? C.OK : C.MUTED} /></group>
      {sends.map((a, i) => <Flight key={i} t={t} at={a} d={0.65} a={prod} b={core} color={C.MID} env s={0.8} arc={0.8} />)}
      {/* the waiting line */}
      {Array.from({length: left}, (_, i) => <Envelope key={i} p={[-2.2 + i * 0.72, -1.15, 0.6 + Math.sin(t * 3 + i) * 0.1]} s={0.78} />)}
      {t > q3 && left > 0 ? <Label text={`${left} waiting`} p={[-1.55, -1.85, 0.8]} h={0.42} color={C.MID} mono /> : null}
      {Array.from({length: 7}, (_, i) => <Flight key={i} t={t} at={q4 + 0.2 + i * 0.22} d={0.4} a={[-2.2, -1.15, 0.6]} b={mail} color={C.OK} env s={0.7} />)}
      <Burst t={t} at={q4 + 2} p={[mail[0], mail[1], 1]} color={C.OK} seed="ok" n={35} spread={2.5} />
    </group>
  );
};

// ================= why: three visual proofs
const Why: React.FC<P> = ({t}) => {
  const q2 = cue('why', 1), q3 = cue('why', 2);
  if (t < q2) {
    const snap = ramp(t, 0.9, 0.25);
    return (
      <group>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * (0.9 + snap * 0.75), s * snap * 0.7 + Math.sin(t * 2 + s) * 0.12, 0]} rotation={[0.2, -s * 0.4, s * snap * 0.15]}>
            <Block size={[1.55, 1.55, 1.2]} color={snap > 0.5 ? C.OK : C.HIGH} glow={0.4} />
            <Label text={s < 0 ? 'Order' : 'Email'} p={[0, 0, 1]} h={0.42} plain />
          </group>
        ))}
        {snap < 0.5 ? [-0.18, 0.18].map((x, i) => <Ring key={i} p={[x, 0, 0.6]} r={0.28} color="#ffffff" w={0.07} rot={[i * 1.2, 0, 0]} />) : null}
        <Burst t={t} at={0.95} p={[0, 0, 0.8]} color={C.OK} seed="sn" />
      </group>
    );
  }
  if (t < q3) {
    const u = t - q2;
    return (
      <group>
        {Array.from({length: 110}, (_, i) => {
          const x = u * 1.15 - (i / 110) * 1.9 - 0.15 + 0.5;
          const sx = (random('bx' + i) - 0.5) * 7, sz = (random('bz' + i) - 0.5) * 4;
          if (x < 0) return null;
          const p: V3 = x < 1 ? mix([sx, 4.5 + random('by' + i) * 2, sz], [0, 0.3, 0], ease(x)) : [0, 0.3 - (x - 1) * 2.4, 0];
          return p[1] < -2.9 ? null : (
            <mesh key={i} position={p}><sphereGeometry args={[0.11, 10, 10]} /><meshBasicMaterial color={x < 1 ? C.HIGH : C.OK} /></mesh>
          );
        })}
        <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[1.5, 0.25, 1.4, 24, 1, true]} /><meshBasicMaterial color={C.MID} wireframe transparent opacity={0.7} /></mesh>
        <Glow p={[0, 0, 0]} s={4} color={C.MID} o={0.35} />
        <Block p={[0, -2.5, 0]} size={[2.4, 0.7, 0.8]} color={C.OK} glow={0.35} />
        <Label text="Server: chill" p={[0, -2.5, 0.8]} h={0.4} plain />
      </group>
    );
  }
  const u = t - q3;
  const dst: [string, V3, string][] = [['SMS', [-1.8, -1.7, 0], C.LOW], ['Email', [0, -2.4, 0.6], C.OK], ['Analytics', [1.8, -1.7, 0], C.VIOLET]];
  return (
    <group>
      <Envelope p={[0, 2.2, 0]} s={1.5 * pop(u, 0)} />
      <BrokerCore t={t} p={[0, 0.35, 0]} s={0.75} />
      <Flight t={u} at={0.1} d={0.4} a={[0, 2.2, 0]} b={[0, 0.35, 0]} color={C.MID} env />
      {dst.map(([n, p, col], i) => (
        <group key={n}>
          <Beam a={[0, 0.35, 0]} b={p} color={col} o={0.7} grow={ramp(u, 0.45 + i * 0.07, 0.3)} />
          <Flight t={u} at={0.55 + i * 0.07} d={0.5} a={[0, 0.35, 0]} b={p} color={col} env s={0.8} arc={0.3} />
          <Block p={p} size={[1.5, 0.75, 0.6]} color={col} glow={u > 1.1 ? 0.55 : 0.15} s={pop(u, 0.25 + i * 0.1)} />
          <Label text={n} p={[p[0], p[1] - 0.65, p[2] + 0.5]} h={0.36} o={ramp(u, 0.5)} />
        </group>
      ))}
    </group>
  );
};

// ================= SQS: the ticket counter
const Sqs: React.FC<P> = ({t}) => {
  const q2 = cue('sqs', 1), q3 = cue('sqs', 2), q4 = cue('sqs', 3);
  const cyc = 1.25;
  const u = Math.max(0, t - q2 + 0.2);
  const k = Math.floor(u / cyc), f = (u % cyc) / cyc;
  const fan = ramp(t, q4, 0.5);
  const worker: V3 = [1.2, -1.55, 0.3];
  return (
    <group>
      <group visible={fan < 0.5}>
        <Block p={[-0.5, 0, 0]} size={[5, 0.2, 1]} color={C.MID} glow={0.25} />
        {Array.from({length: 9}, (_, i) => <Ring key={i} p={[-2.8 + i * 0.58, -0.22, 0.45]} r={0.13} color={C.MID} rot={[0, 0, -t * 4]} arc={5} o={0.8} />)}
        {Array.from({length: 5}, (_, i) => {
          const x = 1.6 - i * 0.95 - (k > 0 || u > 0 ? ease(f / 0.35) * 0.95 : 0) + 0.95;
          if (i === 0 && f > 0.3 && u > 0) return null;
          return <group key={i} scale={pop(t, 0.5 + i * 0.15)}><Envelope p={[Math.min(x, 1.7), 0.5, 0]} /><Label text={`#${k + i + 1}`} p={[Math.min(x, 1.7), 1.15, 0.2]} h={0.34} mono o={1} /></group>;
        })}
        {u > 0 ? <Flight t={f} at={0.3} d={0.25} a={[1.7, 0.5, 0]} b={worker} color={C.MID} env arc={0.2} /> : null}
        <Block p={worker} size={[1.7, 0.85, 0.8]} color={f > 0.55 && u > 0 ? C.OK : C.LOW} glow={0.35} s={pop(t, 1.2)} />
        <Label text="Worker" p={[worker[0], worker[1], 1.1]} h={0.4} plain o={ramp(t, 1.4)} />
        {u > 0 && f > 0.65 ? <><Burst t={f * cyc} at={0.65 * cyc} p={[worker[0], worker[1] + 0.8, 0.8]} color={C.MID} seed={'sh' + k} n={26} spread={1.6} /><Label text="deleted ✓" p={[-0.9, -1.55, 0.8]} h={0.46} color={C.OK} /></> : null}
        <group scale={pop(t, q3)}><Label text="AWS managed" p={[-1.2, -2.45, 0.5]} h={0.45} color={C.LOW} /></group>
        <group scale={pop(t, q3 + 1.4)}><Label text="max 14 din" p={[1.35, -2.45, 0.5]} h={0.45} color={C.HIGH} mono /></group>
      </group>
      {fan >= 0.5 ? (
        <group>
          <Block p={[0, 1.3, 0]} size={[2, 0.8, 0.8]} color={C.HIGH} glow={0.45} s={pop(t, q4 + 0.2)} />
          <Label text="SNS" p={[0, 1.3, 0.7]} h={0.5} mono plain />
          {[0, 1, 2].map((i) => {
            const x = (i - 1) * 1.8;
            return (
              <group key={i}>
                <Beam a={[0, 1.3, 0]} b={[x, -0.9, 0]} color={C.HIGH} grow={ramp(t, q4 + 0.4)} o={0.6} />
                <Flight t={t} at={q4 + 0.9} d={0.6} a={[0, 1.3, 0]} b={[x, -0.9, 0]} color={C.MID} env s={0.7} arc={0.2} />
                <Block p={[x, -0.9, 0]} size={[1.55, 0.7, 0.7]} color={C.MID} glow={t > q4 + 1.5 ? 0.5 : 0.18} />
                <Label text={`SQS ${i + 1}`} p={[x, -0.9, 0.6]} h={0.36} mono plain />
              </group>
            );
          })}
        </group>
      ) : null}
    </group>
  );
};

// ================= Kafka: the endless diary
const tile = (i: number): V3 => [-2.4 + (i % 6) * 0.96, 1.25 - Math.floor(i / 6) * 0.78, Math.sin(i * 0.5) * 0.18];
const Kafka: React.FC<P> = ({t}) => {
  const q2 = cue('kafka', 1), q3 = cue('kafka', 2), q4 = cue('kafka', 3);
  const written = Math.min(18, Math.floor((t - 0.3) / 0.14) + 1);
  const rew = ramp(t, q3 + 1.5, 0.7);
  const cur: [string, number, string][] = [
    ['Payments', Math.min(17, Math.max(0, (t - q2) * 2.4)), C.OK],
    ['Analytics', Math.min(17, Math.max(0, (t - q2 - 0.5) * 1.6)), C.VIOLET],
    ['SMS', Math.max(0, Math.min(14, Math.max(0, (t - q2 - 1) * 2.0))) * (1 - rew) + 2 * rew + Math.max(0, t - q3 - 2.2) * 2, C.HIGH],
  ];
  const share = t > q4;
  return (
    <group>
      <Label text="append-only log →" p={[0, 2.15, 0]} h={0.42} color={C.MUTED} mono plain o={ramp(t, 1)} />
      {Array.from({length: Math.max(0, written)}, (_, i) => {
        const hit = share ? null : cur.find((c) => Math.floor(c[1]) === i && t > q2);
        const s = pop(t, 0.3 + i * 0.14, 0.35);
        return (
          <group key={i} position={tile(i)} scale={s}>
            <Block size={[0.82, 0.6, 0.3]} color={hit ? hit[2] : C.LOW} glow={hit ? 0.85 : 0.15} r={0.08} />
            <Label text={String(i)} p={[0, 0, 0.35]} h={0.34} mono plain />
          </group>
        );
      })}
      {!share && t > q2 ? cur.map(([n, v, col], i) => {
        const p = tile(Math.floor(v));
        return (
          <group key={n}>
            <Ring p={[p[0], p[1], p[2] + 0.4]} r={0.46 + i * 0.07} color={col} w={0.05} />
            <Beam a={[(i - 1) * 1.9, -1.85, 0.5]} b={[p[0], p[1], p[2] + 0.4]} color={col} o={0.55} />
            <Label text={n} p={[(i - 1) * 1.9, -2.15, 0.6]} h={0.4} color={col} />
          </group>
        );
      }) : null}
      {!share && rew > 0.02 && t < q3 + 3 ? <Label text="⟲ REPLAY" p={[0, -2.9, 1]} h={0.55} color={C.HIGH} mono /> : null}
      {t > q2 + 0.8 && t < q3 ? <Label text="read ≠ delete" p={[0, -2.9, 1]} h={0.52} color={C.OK} mono /> : null}
      {share ? (
        <group>
          {[0, 1, 2, 3].map((w) => {
            const x = (w - 1.5) * 1.35;
            return (
              <group key={w}>
                <Block p={[x, -2.1, 0.5]} size={[1.05, 0.65, 0.6]} color={C.OK} glow={0.35} s={pop(t, q4 + w * 0.1)} />
                <Label text={`W${w + 1}`} p={[x, -2.1, 1.1]} h={0.34} mono plain />
                {[0, 1, 2].map((n) => <Flight key={n} t={t} at={q4 + 0.35 + n * 0.65 + w * 0.12} d={0.5} a={tile((n * 4 + w) % 18)} b={[x, -2.1, 0.5]} color={C.OK} s={0.75} arc={0.4} />)}
              </group>
            );
          })}
          <Label text="share group" p={[0, -2.9, 1]} h={0.5} color={C.OK} mono />
        </group>
      ) : null}
    </group>
  );
};

// ================= Pulsar: two floors
const Pulsar: React.FC<P> = ({t}) => {
  const q2 = cue('pulsar', 1), q3 = cue('pulsar', 2), q4 = cue('pulsar', 3), q5 = cue('pulsar', 4);
  const dead = t > q4 + 0.15;
  const take = ramp(t, q4 + 1.1, 0.5);
  const brokers: V3[] = [[-1.8, 0.85, 0], [0, 0.85, 0.3], [1.8, 0.85, 0]];
  const vault: V3[] = [[-1.8, -1.55, 0], [0, -1.55, 0.3], [1.8, -1.55, 0]];
  return (
    <group>
      {[0.15, -0.85].map((y, i) => <Block key={i} p={[0, y - (i ? 1.65 : 0), -0.3]} size={[5.4, 0.1, 1.8]} color={C.VIOLET} glow={0.25} s={pop(t, 0.3 + i * 0.2)} />)}
      {brokers.map((p, i) => (dead && i === 1 ? null : (
        <group key={i} position={[p[0], p[1] + Math.sin(t * 2 + i) * 0.1, p[2]]} scale={pop(t, 0.35 + i * 0.15)}>
          <mesh rotation={[0.4, t * 1.2 + i, 0]}><icosahedronGeometry args={[0.55, 0]} /><meshStandardMaterial color="#231a45" emissive={C.VIOLET} emissiveIntensity={t > q2 ? 0.55 : 0.15} flatShading /></mesh>
          <Ring r={0.78} color={C.VIOLET} rot={[1.4, t, 0]} />
        </group>
      )))}
      <Burst t={t} at={q4 + 0.15} p={brokers[1]} color={C.HIGH} seed="pb" n={55} spread={2.6} />
      {vault.map((p, i) => (
        <group key={i} position={p} scale={pop(t, 0.9 + i * 0.12)}>
          {[0, 1, 2].map((d) => (
            <mesh key={d} position={[0, d * 0.32 - 0.32, 0]}><cylinderGeometry args={[0.62, 0.62, 0.26, 28]} /><meshStandardMaterial color="#122a2a" emissive={C.OK} emissiveIntensity={t > q3 + d * 0.2 ? 0.45 : 0.1} metalness={0.5} roughness={0.3} /></mesh>
          ))}
        </group>
      ))}
      {brokers.map((p, i) => (dead && i === 1 ? null : <Beam key={i} a={p} b={vault[i]} color={C.VIOLET} o={0.45} grow={ramp(t, q3 + 0.4)} />))}
      {dead ? <><Beam a={brokers[2]} b={vault[1]} color={C.OK} w={0.07} grow={take} /><Flight t={t} at={q4 + 1.7} d={0.7} a={vault[1]} b={brokers[2]} color={C.OK} env /></> : null}
      {[0, 1, 2].map((i) => <Flight key={i} t={t} at={q3 + 0.5 + i * 0.3} d={0.7} a={brokers[i]} b={vault[(i + 1) % 3]} color={C.MID} env s={0.65} />)}
      <Label text="brokers: no data" p={[0, 1.75, 0.5]} h={0.42} color={C.VIOLET} mono o={ramp(t, q2) * (1 - ramp(t, q4 - 0.1))} />
      <Label text="data safe ✓" p={[0, 1.75, 0.8]} h={0.52} color={C.OK} mono o={ramp(t, q4 + 1.5) * (1 - ramp(t, q5))} />
      <Label text="BookKeeper: storage" p={[0, -2.95, 0.8]} h={0.42} color={C.OK} mono o={ramp(t, q3)} />
      <Label text="Queue + Stream" p={[0, 1.75, 0.8]} h={0.52} color={C.MID} mono o={ramp(t, q5)} />
    </group>
  );
};

const Verdict: React.FC<P> = ({t}) => (
  <group>
    {[C.MID, C.LOW, C.VIOLET].map((c, i) => <Ring key={c} p={[0, 0, -3]} r={3 + i * 0.9} color={c} rot={[1.1 + i * 0.3, t * (0.3 + i * 0.1), i]} o={0.4} />)}
  </group>
);

// ================= cliffhanger: the same payment twice
const Cliff: React.FC<P> = ({t}) => {
  const bank: V3 = [0, -1.8, 0];
  const second = t > 2.7;
  const q3 = cue('cliff', 2);
  const next = ramp(t, q3, 0.4);
  const coin = (at: number, x: number, d: number) => {
    const p = ramp(t, at, d);
    if (t < at - 0.2 || p >= 1) return null;
    return (
      <group position={mix([x, 3.2, 0.4], bank, p * p)} rotation={[0, t * 5, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.75, 0.75, 0.18, 36]} /><meshStandardMaterial color="#5a3d00" emissive={C.MID} emissiveIntensity={0.7} metalness={0.7} roughness={0.2} /></mesh>
        <Label text="999" p={[0, 0, 0.3]} h={0.55} mono plain />
        <Glow s={2.6} color={C.MID} o={0.5} />
      </group>
    );
  };
  return (
    <group visible={next < 0.7}>
      <Glow p={[0, -0.5, -1]} s={10} color={second ? C.HIGH : C.OK} o={0.3} />
      <Block p={bank} size={[2.8, 1.1, 1]} color={second ? C.HIGH : C.OK} glow={0.5} />
      <Label text="Bank" p={[0, -1.8, 1]} h={0.5} plain />
      {coin(0.2, -0.4, 1.2)}
      {coin(1.7, 0.4, 1.0)}
      <Label text="-999" p={[-1.3, -0.3, 0.8]} h={0.6} color={C.OK} mono o={ramp(t, 1.0)} />
      <Label text="-999 ??" p={[1.0, 0.5, 0.8]} h={0.6 * pop(t, 2.7)} color={C.HIGH} mono o={second ? 1 : 0} />
      <Burst t={t} at={2.7} p={[0, -1.2, 0.8]} color={C.HIGH} seed="dbl" n={60} />
      <Ring p={[0, -1.8, 0.8]} r={Math.max(0.01, (t - 2.7) * 6)} color={C.HIGH} o={second ? 1 - (t - 2.7) : 0} w={0.08} />
    </group>
  );
};

const TINT: Record<string, string> = {hook: C.HIGH, chain: C.LOW, crash: C.HIGH, broker: C.MID, why: C.OK, sqs: C.MID, kafka: C.LOW, pulsar: C.VIOLET, verdict: C.MID, cliff: C.HIGH};

export const World: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const time = frame / fps;
  const beat = beats.find((b) => time < b.end) ?? beats[beats.length - 1];
  const t = time - beat.start;
  const id = beat.id;
  const tint = TINT[id];
  return (
    <ThreeCanvas width={W} height={H} camera={{fov: 40, position: [0, 0, 14], near: 0.1, far: 100}} gl={{alpha: true, antialias: true}}>
      <Rig id={id} t={t} />
      <fog attach="fog" args={['#0a1020', 18, 45]} />
      <ambientLight intensity={0.9} />
      <directionalLight position={[4, 6, 8]} intensity={1.8} />
      <pointLight position={[-5, 2, 4]} intensity={60} color={tint} />
      <pointLight position={[5, -3, 3]} intensity={35} color={tint} />
      <Atmos t={time} color={tint} floor={id !== 'verdict'} />
      {/* content is lifted so it sits above the captions */}
      <group position={[0, id === 'hook' ? 1.15 : 1.4, 0]} scale={id === 'cliff' ? 0.75 : 0.8}>
        {id === 'hook' ? <Hook t={t} /> : null}
        {id === 'chain' ? <Chain t={t} /> : null}
        {id === 'crash' ? <Chain t={t} crash /> : null}
        {id === 'broker' ? <Broker t={t} /> : null}
        {id === 'why' ? <Why t={t} /> : null}
        {id === 'sqs' ? <Sqs t={t} /> : null}
        {id === 'kafka' ? <Kafka t={t} /> : null}
        {id === 'pulsar' ? <Pulsar t={t} /> : null}
        {id === 'verdict' ? <Verdict t={t} /> : null}
        {id === 'cliff' ? <Cliff t={t} /> : null}
      </group>
    </ThreeCanvas>
  );
};

