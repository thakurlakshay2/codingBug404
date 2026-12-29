import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {Easing, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {noise3D} from '@remotion/noise';
import {C, bs, clamp01, ev} from '../timeline';
import {POS, cameraAt, V3} from '../camera';
import {Glow, glowTex, reveal} from './gfx';
import {FLIGHTS, REVEAL, Flight} from './flights';

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const ease = Easing.inOut(Easing.quad);
const win = (t: number, t0: number, dur: number) => clamp01((t - t0) / dur); // 0 -> 1 over a window

// ---------------------------------------------------------------- state of the story (all from events)
// The checker is "turned" from the signature on until the seal. The OTP gate is cracked from otp.crack until the seal.
export const storyAt = (t: number) => {
  const flip = ev('checker.flip').t;
  const seal = ev('seal').t;
  const crack = ev('otp.crack').t;
  const turned = t >= flip && t < seal;
  const cracked = t >= crack && t < seal;
  const flipP = win(t, flip, 0.5);
  const sealP = win(t, seal, 0.8);
  // money level: 1 = full, falls at drain and spill, comes back at refund.land
  const drain = ev('drain');
  const spill = ev('spill');
  const refund = ev('refund');
  let level = 1;
  if (t >= drain.t) level = 1 - 0.85 * ease(win(t, drain.t, (drain.dur ?? 1)));
  return {turned, cracked, flipP, sealP, drainP: ease(win(t, drain.t, (drain.dur ?? 1))), spillP: win(t, spill.t, (spill.dur ?? 1)), refundP: ease(win(t, refund.t, (refund.dur ?? 1))), level};
};

// ---------------------------------------------------------------- camera
export const CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const camera = useThree((s) => s.camera);
  const {pos, look} = cameraAt(frame / fps);
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(look[0], look[1], look[2]);
  camera.updateMatrixWorld();
  return null;
};

export const Lights: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const st = storyAt(frame / fps);
  const warn = st.turned ? 1 : 0;
  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight position={[4, 8, 6]} intensity={2.2} />
      <pointLight position={[0, 3, 4]} intensity={60} distance={18} color={warn ? C.HIGH : C.LOW} />
      <pointLight position={[-2, 3, -6]} intensity={80} distance={22} color={C.VIOLET} />
      <pointLight position={[2, 2, 2]} intensity={50} distance={14} color={C.OK} />
    </>
  );
};

// ---------------------------------------------------------------- background
export const Stars: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const make = (seed: string, n: number, sx: number, sy: number) => {
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      arr[i * 3] = (random(seed + 'x' + i) - 0.5) * sx;
      arr[i * 3 + 1] = (random(seed + 'y' + i) - 0.5) * sy;
      arr[i * 3 + 2] = 14 - random(seed + 'z' + i) * 70;
    }
    return arr;
  };
  const near = useMemo(() => make('n', 600, 60, 34), []);
  const far = useMemo(() => make('f', 400, 90, 50), []);
  const dx = noise3D('sx', t * 0.15, 0, 0) * 1.2;
  const dy = noise3D('sy', t * 0.15, 3, 0) * 0.8;
  return (
    <>
      <points position={[dx, dy, 0]}>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[near, 3]} /></bufferGeometry>
        <pointsMaterial size={0.09} color={C.LOW} transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
      <points position={[-dx * 0.5, -dy * 0.5, 0]}>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[far, 3]} /></bufferGeometry>
        <pointsMaterial size={0.16} color={C.VIOLET} transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </>
  );
};

export const Dust: React.FC<{count?: number}> = ({count = 90}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const base = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (random('dx' + i) - 0.5) * 12;
      arr[i * 3 + 1] = (random('dy' + i) - 0.5) * 6;
      arr[i * 3 + 2] = 3 - random('dz' + i) * 12;
    }
    return arr;
  }, [count]);
  const pos = new Float32Array(base);
  for (let i = 0; i < count; i++) {
    pos[i * 3] += noise3D('ux' + i, t * 0.12, 0, 0) * 0.9;
    pos[i * 3 + 1] += noise3D('uy' + i, t * 0.12, 1, 0) * 0.7 + Math.sin(t * 0.3 + i) * 0.08;
  }
  return (
    <points>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[pos, 3]} /></bufferGeometry>
      <pointsMaterial map={glowTex()} size={0.22} color={C.INK} transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
};

export const Floor: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const st = storyAt(t);
  const o = 0.2 + 0.05 * Math.sin(t * 1.3);
  return (
    <gridHelper
      args={[200, 100, st.turned ? C.HIGH : C.LOW, C.LINE]}
      position={[0, -2.2, 0]}
      material-transparent={true}
      material-opacity={o}
      material-depthWrite={false}
    />
  );
};

// ---------------------------------------------------------------- the 57-bank ring (an effect, not a station: 28 dots, cap 120)
const N_DOTS = 28;
export const DOTS: V3[] = Array.from({length: N_DOTS}, (_, i) => {
  if (i === 0) return POS.tgtA as unknown as V3;
  if (i === 1) return POS.tgtB as unknown as V3;
  const a = random('dot-a' + i) * Math.PI; // back half of the ring only, so no dot ever sits next to the camera
  const r = 6.5 + random('dot-r' + i) * 3.5;
  return [Math.cos(a) * r, -1.2 + random('dot-y' + i) * 3.6, -Math.sin(a) * r - 1.0] as V3;
});

export const BankDots: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const s = ev('scatter');
  const show = ease(win(t, s.t - 0.4, 0.6));
  const tg = ev('targets').t;
  const tgP = win(t, tg, 0.3) * (1 - win(t, tg + 1.0, 0.3));
  const fr = win(t, ev('freeze').t, 0.8);
  const land = Math.max(0, 1 - Math.abs(t - ev('scatter.land').t - 0.15) / 0.35); // dots flash as the red packets arrive
  if (show <= 0.01) return null;
  return (
    <>
      {DOTS.map((p, i) => {
        const hot = i < 2;
        const frozen = !hot && random('fz' + i) < 0.4;
        const col = hot && tgP > 0.01 ? C.MID : frozen && fr > 0.1 ? '#9fd8ff' : '#3f6fae';
        const sc = (hot ? 1.5 : 1) * show * (1 + (hot ? 0.5 * tgP : 0) + 0.6 * land);
        return (
          <group key={i} position={p} scale={sc}>
            <mesh rotation={[0.5 + i, 0.4, 0]} scale={0.16}>
              <octahedronGeometry args={[1, 0]} />
              <meshBasicMaterial color={col} toneMapped={false} />
            </mesh>
            {hot || (frozen && fr > 0.1) ? <Glow pos={[0, 0, 0]} color={col} size={hot ? 2.2 : 0.9} opacity={hot ? 0.5 + 0.3 * tgP : 0.3} /> : null}
          </group>
        );
      })}
    </>
  );
};

// Small packets. Wave 1 (scatter) and wave 2 (spill) go out red, the refund wave comes back green.
const Swarm: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const waves: {ev: string; n: number; out: boolean; color: string; skip?: number}[] = [
    {ev: 'scatter', n: N_DOTS, out: true, color: C.HIGH},
    {ev: 'spill', n: 14, out: true, color: C.HIGH, skip: 3},
    {ev: 'refund', n: 12, out: false, color: C.OK},
  ];
  const nodes: React.ReactNode[] = [];
  for (const w of waves) {
    const e = ev(w.ev);
    for (let i = 0; i < w.n; i++) {
      const di = (i * (w.skip ?? 1) + 2) % N_DOTS;
      const lag = random(w.ev + i) * 0.45 * (e.dur ?? 1);
      const raw = (t - (e.t + lag)) / ((e.dur ?? 1) * 0.55);
      if (raw <= 0 || raw >= 1.1) continue;
      const k = ease(clamp01(raw));
      const from = w.out ? (POS.vault as unknown as V3) : DOTS[di];
      const to = w.out ? DOTS[di] : (POS.vault as unknown as V3);
      const p = add(lerp3(from, to, k), [0, Math.sin(Math.PI * k) * 1.2, 0]);
      const fade = raw > 1 ? 1 - (raw - 1) / 0.1 : 1;
      nodes.push(
        <group key={w.ev + i} position={p} scale={fade}>
          <mesh rotation={[t * 3, t * 2, 0]} scale={0.14}>
            <boxGeometry args={[1, 1, 1]} />
            <meshBasicMaterial color={w.color} toneMapped={false} />
          </mesh>
          <Glow pos={[0, 0, 0]} color={w.color} size={0.9} opacity={0.7} />
        </group>,
      );
    }
  }
  return <>{nodes}</>;
};

// ---------------------------------------------------------------- stations
const SLABS = 6;
export const Vault: React.FC<{k: number}> = ({k}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const s = 0.92 + 0.08 * reveal(frame, REVEAL.vault, fps); // the hero is lit and visible on frame 0 (P7 rule 1)
  const st = storyAt(t);
  const p = POS.vault;
  const openT = ev('vault.open').t;
  const openP = ease(win(t, openT, 0.9));
  const door = openP * 1.6;
  // red while money is leaving: the hook teaser, then the break; the explainer beats in between show the vault as it should be
  const hurt = (t >= ev('drain').t && t < ev('cam.mc').t) || (t >= ev('otp.crack').t && t < ev('refund.land').t);
  const shake = hurt && t - ev('spill').t > 0 && t - ev('spill').t < 1.2 ? Math.sin(t * 60) * 0.05 : 0;
  const body = hurt ? C.HIGH : C.OK;
  const hit = ev('fir').t;
  const fir = t > hit && t < hit + 1.2 ? 1 : 0;
  const refundLand = ev('refund.land').t;
  const rs = ev('hook.riser');
  const riser = clamp01((t - rs.t) / (rs.dur ?? 1)) * (t < rs.end + 0.6 ? 1 : 0); // glow swells while the question hangs
  const back = t >= refundLand ? 1 : 0;
  // money slabs: how many are on the stack comes from the level (they leave one by one in the drain, return in the refund)
  const phase1 = st.drainP * (1 - win(t, ev('cam.mc').t, 0.8)); // the hook's loss is rewound when the explainer starts
  const gone = SLABS * Math.max(phase1, st.spillP * (1 - 0.85 * st.refundP));
  return (
    <group position={[p[0] + shake, p[1] + Math.sin(t * 1.0) * 0.05, p[2]]} scale={s * 1.0}>
      <mesh>
        <boxGeometry args={[2.0, 1.7, 1.6]} />
        <meshStandardMaterial color="#1a2543" metalness={0.7} roughness={0.3} emissive={back || !hurt ? C.OK : body} emissiveIntensity={0.22 + 0.4 * fir} />
      </mesh>
      <lineSegments geometry={useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(2.0, 1.7, 1.6)), [])}>
        <lineBasicMaterial color={hurt ? C.HIGH : C.OK} toneMapped={false} />
      </lineSegments>
      <mesh position={[0, 0, 0.82]} rotation={[0, 0, door]}>
        <torusGeometry args={[0.55, 0.07, 10, 36]} />
        <meshBasicMaterial color={hurt ? C.HIGH : C.OK} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.84]} rotation={[0, 0, door]}>
        <boxGeometry args={[0.08, 0.9, 0.04]} />
        <meshBasicMaterial color={C.INK} toneMapped={false} />
      </mesh>
      {Array.from({length: SLABS}, (_, i) => {
        const idx = SLABS - 1 - i; // top slab leaves first
        const left = clamp01(gone - i);
        const lift = left * (2.2 + i * 0.35);
        const op = 1 - left;
        if (op < 0.02) return null;
        return (
          <group key={i} position={[0, 1.15 + idx * 0.17 + lift, 0]} scale={op}>
            <mesh>
              <boxGeometry args={[1.5, 0.12, 0.9]} />
              <meshStandardMaterial color={C.MID} emissive={C.MID} emissiveIntensity={0.7} metalness={0.5} roughness={0.3} />
            </mesh>
          </group>
        );
      })}
      <Glow pos={[0, 0.2, 0]} color={hurt ? C.HIGH : C.OK} size={6.5 + 3 * fir + 2.5 * riser} opacity={0.45 + 0.3 * fir + 0.25 * riser} />
    </group>
  );
};

// A person: capsule body, sphere head, a floating key. role = 'maker' | 'checker'
const Person: React.FC<{role: 'maker' | 'checker'; k: number}> = ({role, k}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const pop = reveal(frame, REVEAL[role], fps);
  const st = storyAt(t);
  const p = POS[role];
  const isCk = role === 'checker';
  const base = isCk ? C.VIOLET : C.LOW;
  const turned = isCk && st.turned;
  const col = turned ? C.HIGH : base;
  const okAt = ev('ck.ok').t;
  const okP = isCk ? win(t, okAt, 0.9) * (1 - win(t, okAt + 0.9, 0.4)) : 0;
  const gl = ev('two.glow').t;
  const glowP = win(t, gl, 0.3) * (1 - win(t, gl + 1.0, 0.3));
  const flipPulse = isCk ? Math.max(0, 1 - Math.abs(t - ev('checker.flip').t - 0.2) / 0.4) : 0;
  const sealed = t >= ev('seal').t;
  const sealCol = sealed ? C.OK : col;
  const lean = Math.sin(t * 1.3 + (isCk ? 1 : 0)) * 0.05;
  const key = useMemo(() => new THREE.TorusGeometry(0.2, 0.05, 8, 24), []);
  return (
    <group position={[p[0], p[1] + Math.sin(t * 1.2 + (isCk ? 2 : 0)) * 0.05, p[2]]} rotation={[0, isCk ? -0.45 : 0.45, lean]} scale={pop}>
      <mesh position={[0, -0.1, 0]}>
        <capsuleGeometry args={[0.38, 0.8, 6, 14]} />
        <meshStandardMaterial color="#1a2543" metalness={0.5} roughness={0.35} emissive={sealCol} emissiveIntensity={0.25 + 0.5 * glowP + 0.8 * okP + 0.9 * flipPulse} />
      </mesh>
      <mesh position={[0, 0.78, 0]}>
        <sphereGeometry args={[0.3, 20, 16]} />
        <meshStandardMaterial color="#223058" metalness={0.5} roughness={0.35} emissive={sealCol} emissiveIntensity={0.3 + 0.6 * glowP + 0.9 * flipPulse} />
      </mesh>
      <mesh position={[0, -0.82, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.7, 0.03, 8, 40]} />
        <meshBasicMaterial color={sealCol} toneMapped={false} />
      </mesh>
      {/* the key this person holds */}
      <group position={[isCk ? -0.75 : 0.75, 0.35 + Math.sin(t * 2 + (isCk ? 1 : 0)) * 0.08, 0.1]} rotation={[0, t * 1.2, 0]}>
        <mesh geometry={key}><meshBasicMaterial color={sealCol} toneMapped={false} /></mesh>
        <mesh position={[0, -0.4, 0]}><boxGeometry args={[0.07, 0.6, 0.07]} /><meshBasicMaterial color={sealCol} toneMapped={false} /></mesh>
        <mesh position={[0.07, -0.55, 0]}><boxGeometry args={[0.16, 0.07, 0.07]} /><meshBasicMaterial color={sealCol} toneMapped={false} /></mesh>
      </group>
      {okP > 0.01 ? (
        <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]} scale={1 + 2.2 * okP}>
          <torusGeometry args={[0.7, 0.04, 8, 48]} />
          <meshBasicMaterial color={C.OK} transparent opacity={1 - okP} toneMapped={false} />
        </mesh>
      ) : null}
      <Glow pos={[0, 0.2, -0.3]} color={sealCol} size={4.2 + 2 * flipPulse} opacity={0.4 + 0.3 * glowP + 0.4 * flipPulse} />
    </group>
  );
};
export const Maker: React.FC<{k: number}> = ({k}) => <Person role="maker" k={k} />;
export const Checker: React.FC<{k: number}> = ({k}) => <Person role="checker" k={k} />;

// OTP gate: an amber ring made of two halves. When cracked the halves turn red and drift apart; the seal turns them green.
export const OtpGate: React.FC<{k: number}> = ({k}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const s = reveal(frame, REVEAL.otp, fps);
  const st = storyAt(t);
  const p = POS.otp;
  const crackT = ev('otp.crack').t;
  const split = st.cracked ? ease(win(t, crackT, 0.6)) * 0.3 : 0;
  const col = st.cracked ? C.HIGH : t >= ev('seal').t ? C.OK : C.MID;
  const jitter = st.cracked && t - crackT < 0.8 ? Math.sin(t * 70) * 0.04 : 0;
  const bits = useMemo(() => Array.from({length: 6}, (_, i) => i), []);
  if (s < 0.01) return null;
  return (
    <group position={[p[0] + jitter, p[1] + Math.sin(t * 1.1 + 1) * 0.06, p[2]]} scale={s}>
      <group position={[0, 0, 0]} rotation={[0, 0, st.cracked ? 0.3 : t * 0.5]}>
        <mesh position={[-split, split * 0.4, 0]}>
          <torusGeometry args={[0.8, 0.08, 10, 40, Math.PI]} />
          <meshBasicMaterial color={col} toneMapped={false} />
        </mesh>
        <mesh position={[split, -split * 0.4, 0]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.8, 0.08, 10, 40, Math.PI]} />
          <meshBasicMaterial color={col} toneMapped={false} />
        </mesh>
      </group>
      {bits.map((i) => {
        const a = (i / 6) * Math.PI * 2 + t * 1.4;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0]} scale={0.1}>
            <boxGeometry args={[1, 1, 1]} />
            <meshBasicMaterial color={col} toneMapped={false} />
          </mesh>
        );
      })}
      <Glow pos={[0, 0, -0.2]} color={col} size={4.6} opacity={0.5} />
    </group>
  );
};

// The third key (admin): a red key that hangs over the checker once the lesson names it.
export const ThirdKey: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const e = ev('third');
  const p = reveal(frame, e.t, fps);
  if (t < e.t) return null;
  const c = POS.checker;
  const y = c[1] + 2.2 + Math.sin(t * 2) * 0.1;
  return (
    <group position={[c[0], y, c[2]]} rotation={[0, t * 1.5, 0]} scale={p * 1.6}>
      <mesh><torusGeometry args={[0.2, 0.05, 8, 24]} /><meshBasicMaterial color={C.HIGH} toneMapped={false} /></mesh>
      <mesh position={[0, -0.4, 0]}><boxGeometry args={[0.07, 0.6, 0.07]} /><meshBasicMaterial color={C.HIGH} toneMapped={false} /></mesh>
      <mesh position={[0.07, -0.55, 0]}><boxGeometry args={[0.16, 0.07, 0.07]} /><meshBasicMaterial color={C.HIGH} toneMapped={false} /></mesh>
      <Glow pos={[0, -0.2, 0]} color={C.HIGH} size={3.2} opacity={0.7} />
    </group>
  );
};

// ---------------------------------------------------------------- named packets
export const arcPos = (f: Flight, e: number): V3 => {
  const a = POS[f.a] as unknown as V3;
  const b = POS[f.b] as unknown as V3;
  const base = lerp3(a, b, e);
  const bump = Math.sin(Math.PI * e);
  return add(base, [(f.side ?? 0) * bump, (f.arc ?? 1) * bump, 0]);
};

const FlightView: React.FC<{f: Flight; k: number}> = ({f, k}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const raw = (t - f.t0) / (f.t1 - f.t0);
  if (raw <= 0 || raw >= 1.12) return null;
  const e = ease(clamp01(raw));
  const head = arcPos(f, e);
  const size = (f.size ?? 1) * Math.max(1, k * 0.7);
  const fade = raw > 1 ? 1 - (raw - 1) / 0.12 : 1;
  const trail = Array.from({length: 14}, (_, i) => {
    const tt = clamp01(raw - (i + 1) * 0.03);
    return {p: arcPos(f, ease(tt)), a: (1 - i / 14) * 0.55, s: (1 - i / 16) * 0.55 * size};
  });
  return (
    <group>
      {trail.map((tr, i) => (
        <Glow key={i} pos={tr.p} color={f.color} size={tr.s * 1.2} opacity={tr.a * fade} />
      ))}
      <Glow pos={head} color={f.color} size={1.8 * size} opacity={0.9 * fade} />
      <mesh position={head} rotation={[t * 4, t * 3, 0]} scale={0.26 * size * fade}>
        <icosahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </mesh>
    </group>
  );
};

export const Flights: React.FC<{k: number}> = ({k}) => (
  <>
    {FLIGHTS.map((f, i) => (
      <FlightView key={i} f={f} k={k} />
    ))}
    <Swarm />
  </>
);

// ---------------------------------------------------------------- ring bursts: FIR stamp (blue), seal (green)
export const Burst: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const shots: {at: number; color: string; max: number; pos: V3}[] = [
    {at: ev('fir').t, color: C.LOW, max: 3.6, pos: POS.vault as unknown as V3},
    {at: ev('seal').t, color: C.OK, max: 5.5, pos: POS.vault as unknown as V3},
    {at: ev('checker.flip').t, color: C.HIGH, max: 4.2, pos: POS.checker as unknown as V3},
  ];
  return (
    <>
      {shots.map((sh, i) => {
        const p = (t - sh.at) / 1.2;
        if (p <= 0 || p >= 1) return null;
        const r = interpolate(p, [0, 1], [0.6, sh.max], {easing: Easing.out(Easing.cubic)});
        return (
          <group key={i} position={[sh.pos[0], sh.pos[1], sh.pos[2] + 0.3]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh>
              <torusGeometry args={[r, 0.05, 8, 80]} />
              <meshBasicMaterial color={sh.color} transparent opacity={1 - p} toneMapped={false} />
            </mesh>
            <Glow pos={[0, 0, 0]} color={sh.color} size={r * 2.6} opacity={(1 - p) * 0.5} />
          </group>
        );
      })}
    </>
  );
};

export {glowTex, bs};
