import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {Easing, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {noise3D} from '@remotion/noise';
import {C, clamp01} from '../timeline';
import {POS, cameraAt, V3} from '../camera';
import {Glow, Label, reveal} from './gfx';
import {FLIGHTS, REVEAL, Flight, StationId} from './flights';
import {SCREEN_H, SCREEN_W, drawPhone} from './phoneScreen';
import {EV, K, P, R, S, T, X, isDown, itemState, loadAt} from './events';

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const hex = (c: THREE.Color) => '#' + c.getHexString();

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

export const Lights: React.FC = () => (
  <>
    <ambientLight intensity={0.9} />
    <directionalLight position={[4, 8, 6]} intensity={2.2} />
    <pointLight position={[0, 3, 3]} intensity={60} distance={18} color={C.LOW} />
    <pointLight position={[-2, 3, -6]} intensity={90} distance={26} color={C.VIOLET} />
    <pointLight position={[2, 3, -12]} intensity={90} distance={26} color={C.MID} />
  </>
);

// ---------------------------------------------------------------- background
export const Stars: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const make = (seed: string, n: number, spreadX: number, spreadY: number) => {
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      arr[i * 3] = (random(seed + 'x' + i) - 0.5) * spreadX;
      arr[i * 3 + 1] = (random(seed + 'y' + i) - 0.5) * spreadY;
      arr[i * 3 + 2] = 14 - random(seed + 'z' + i) * 80;
    }
    return arr;
  };
  const near = useMemo(() => make('n', 700, 60, 34), []);
  const far = useMemo(() => make('f', 500, 90, 50), []);
  const dx = noise3D('sx', t * 0.15, 0, 0) * 1.2;
  const dy = noise3D('sy', t * 0.15, 3, 0) * 0.8;
  return (
    <>
      <points position={[dx, dy, 0]}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[near, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.09} color={C.LOW} transparent opacity={0.85} depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
      <points position={[-dx * 0.5, -dy * 0.5, 0]}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[far, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.16} color={C.VIOLET} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </>
  );
};

export const Floor: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const o = 0.2 + 0.05 * Math.sin((frame / fps) * 1.3);
  return (
    <gridHelper
      args={[200, 100, C.LOW, C.LINE]}
      position={[0, -4.2, -20]}
      material-transparent={true}
      material-opacity={o}
      material-depthWrite={false}
    />
  );
};

// ---------------------------------------------------------------- links between stations
// start = when the link draws in, endAt = when it fades away (optional)
const Link: React.FC<{a: V3; b: V3; start: number; color: string; endAt?: number}> = ({a, b, start, color, endAt}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const p = clamp01((t - start) / 0.9);
  const out = endAt === undefined ? 1 : 1 - clamp01((t - endAt) / 0.5);
  const obj = useMemo(() => {
    const mid = lerp3(a, b, 0.5);
    mid[1] += 0.9;
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3(...mid), new THREE.Vector3(...b));
    const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(48));
    const mat = new THREE.LineBasicMaterial({color, transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending});
    return new THREE.Line(geo, mat);
  }, [a, b, color]);
  (obj.material as THREE.LineBasicMaterial).opacity = 0.55 * p * out;
  return <primitive object={obj} />;
};

export const Links: React.FC = () => (
  <>
    {/* no cache yet: phone talks straight to the database */}
    <Link a={POS.phone} b={POS.db} start={REVEAL.db + 0.2} color={C.LOW} endAt={K + 0.6} />
    <Link a={POS.phone} b={POS.cache} start={REVEAL.cache} color={C.OK} />
    <Link a={POS.cache} b={POS.db} start={REVEAL.cache + 0.2} color={C.LOW} />
  </>
);

// ---------------------------------------------------------------- name tags
const nameLabel = (k: number, text: string, color: string, top: number, s: number, vis = 1) => (
  <Label text={text} color={color} pos={[0, top + 0.45 * k, 0]} k={k} opacity={clamp01(s * 1.4) * vis} h={0.36} />
);

// 0..1: how recently a packet landed on this station (used for little glow pulses)
const landing = (t: number, st: StationId) => {
  let m = 0;
  for (const f of FLIGHTS) {
    if (f.b !== st) continue;
    const d = t - f.t1;
    if (d >= 0 && d < 0.4) m = Math.max(m, 1 - d / 0.4);
  }
  return m;
};

// ---------------------------------------------------------------- stations
export const Phone: React.FC<{k: number}> = ({k}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const s = reveal(frame, REVEAL.phone, fps);
  const screen = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = SCREEN_W;
    canvas.height = SCREEN_H;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return {canvas, tex};
  }, []);
  drawPhone(screen.canvas.getContext('2d')!, t);
  screen.tex.needsUpdate = true;

  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(1.2, 2.4, 0.16)), []);
  const bob = Math.sin(t * 1.4) * 0.06;
  const yaw = Math.sin(t * 0.5) * 0.18;
  const p = POS.phone;
  const land = landing(t, 'phone');
  return (
    <group position={[p[0], p[1] + bob, p[2]]} rotation={[0, yaw, 0]} scale={s}>
      <mesh>
        <boxGeometry args={[1.2, 2.4, 0.16]} />
        <meshStandardMaterial color="#1a2543" metalness={0.7} roughness={0.3} emissive={C.LOW} emissiveIntensity={0.12} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={C.LOW} toneMapped={false} />
      </lineSegments>
      <mesh position={[0, 0, 0.085]}>
        <planeGeometry args={[1.08, 2.2]} />
        <meshBasicMaterial map={screen.tex} toneMapped={false} />
      </mesh>
      <Glow pos={[0, 0, -0.3]} color={C.LOW} size={5.5 + land * 1.2} opacity={0.55 + land * 0.2} />
      {nameLabel(k, 'PHONE', C.LOW, 1.3, s, clamp01((t - S) / 0.3) * (1 - clamp01((t - (K - 0.2)) / 0.3) * (1 - clamp01((t - (P - 0.2)) / 0.3))))}
    </group>
  );
};

// The shelf. Up to three items, each with a TTL ring that drains.
export const Cache: React.FC<{k: number}> = ({k}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const s = reveal(frame, REVEAL.cache, fps);
  const p = POS.cache;
  const cold = t >= EV.expireAt && t < EV.rebuilt;
  const tint = cold ? C.HIGH : C.OK;
  const land = landing(t, 'cache');
  const planks = [-0.45, 0.1, 0.65];
  const mat = (
    <meshStandardMaterial color="#1a2543" metalness={0.6} roughness={0.35} emissive={tint} emissiveIntensity={0.22 + land * 0.5} />
  );
  return (
    <group position={[p[0], p[1] + Math.sin(t * 1.2 + 1) * 0.06, p[2]]} rotation={[0, 0.25, 0]} scale={s}>
      {[-0.95, 0.95].map((x, i) => (
        <mesh key={i} position={[x, 0.05, 0]}>
          <boxGeometry args={[0.12, 1.9, 0.55]} />
          {mat}
        </mesh>
      ))}
      <mesh position={[0, 1.0, 0]}>
        <boxGeometry args={[2.0, 0.12, 0.55]} />
        {mat}
      </mesh>
      <mesh position={[0, -0.9, 0]}>
        <boxGeometry args={[2.0, 0.12, 0.55]} />
        {mat}
      </mesh>
      {planks.map((y, i) => (
        <mesh key={i} position={[0, y, 0]}>
          <boxGeometry args={[1.9, 0.06, 0.5]} />
          <meshStandardMaterial color={tint} emissive={tint} emissiveIntensity={0.35} metalness={0.3} roughness={0.4} />
        </mesh>
      ))}
      {planks.map((y, i) => {
        const it = itemState(i, t);
        if (it.scale < 0.01) return null;
        const c = it.stale ? C.HIGH : C.OK;
        const ringColor = it.ring > 0.5 ? C.OK : it.ring > 0.22 ? C.MID : C.HIGH;
        return (
          <group key={i} position={[0, y + 0.03 + 0.19 * it.scale, 0.02]}>
            <mesh scale={0.36 * it.scale} rotation={[0, t * 0.8 + i, 0]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.85} metalness={0.4} roughness={0.3} />
            </mesh>
            <mesh position={[0.62, 0.0, 0.2]} scale={Math.max(0.001, it.ring * it.scale)}>
              <torusGeometry args={[0.2, 0.035, 8, 36]} />
              <meshBasicMaterial color={ringColor} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
      <Glow pos={[0, 0.1, -0.2]} color={tint} size={5 + land * 1.6} opacity={0.5 + land * 0.3} />
      {nameLabel(k, 'CACHE', tint, 1.35, s)}
    </group>
  );
};

// The database: three discs, a load gauge on the right. Red and shaking under stampede, dark when down.
export const Db: React.FC<{k: number}> = ({k}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const s = reveal(frame, REVEAL.db, fps);
  const p = POS.db;
  const load = loadAt(t);
  const down = isDown(t);
  const stress = clamp01((load - 0.5) / 0.45);
  const base = down ? new THREE.Color('#4a3a52') : new THREE.Color(C.MID).lerp(new THREE.Color(C.HIGH), stress);
  const col = hex(base);
  const gauge = new THREE.Color(C.OK).lerp(new THREE.Color(C.MID), clamp01(load / 0.5)).lerp(new THREE.Color(C.HIGH), clamp01((load - 0.5) / 0.5));
  const shake = down ? 0 : stress * stress * 0.07 * Math.sin(t * 70);
  const land = landing(t, 'db');
  const gh = 1.8 * load;
  return (
    <group position={[p[0] + shake, p[1] + Math.sin(t * 1.1 + 2) * 0.05, p[2]]} rotation={[0, -0.3, 0]} scale={s}>
      {[0, 1, 2].map((i) => (
        <group key={i} position={[0, -0.55 + i * 0.55, 0]}>
          <mesh>
            <cylinderGeometry args={[0.9, 0.9, 0.42, 28]} />
            <meshStandardMaterial color="#1a2543" metalness={0.6} roughness={0.35} emissive={col} emissiveIntensity={down ? 0.03 : 0.2 + land * 0.4 + stress * 0.3} />
          </mesh>
          <mesh>
            <torusGeometry args={[0.9, 0.03, 8, 48]} />
            <meshBasicMaterial color={col} toneMapped={false} />
          </mesh>
          <mesh position={[0.5, 0, 0.74]} rotation={[0, 0.5, 0]}>
            <boxGeometry args={[0.16, 0.1, 0.05]} />
            <meshBasicMaterial color={down ? '#2a2f45' : Math.sin(t * (stress > 0.3 ? 14 : 6) + i * 2) > 0 ? (stress > 0.5 ? C.HIGH : C.OK) : C.MID} toneMapped={false} />
          </mesh>
        </group>
      ))}
      {/* load gauge */}
      <mesh position={[1.4, 0.0, 0]}>
        <boxGeometry args={[0.26, 1.9, 0.26]} />
        <meshBasicMaterial color={C.LINE} wireframe toneMapped={false} />
      </mesh>
      <mesh position={[1.4, -0.9 + gh / 2, 0]} scale={[1, Math.max(0.001, gh), 1]}>
        <boxGeometry args={[0.2, 1, 0.2]} />
        <meshBasicMaterial color={hex(gauge)} toneMapped={false} />
      </mesh>
      <Glow pos={[0, 0, 0]} color={col} size={(down ? 4.2 : 5.5) + stress * 2.5 + land * 1.0} opacity={down ? 0.28 : 0.5 + stress * 0.35} />
      {nameLabel(k, 'DATABASE', down ? C.HIGH : C.MID, 1.5, s)}
    </group>
  );
};

// ---------------------------------------------------------------- packets
const arcPos = (f: Flight, e: number): V3 => {
  const a = POS[f.a];
  const b = POS[f.b];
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
  const e = Easing.inOut(Easing.quad)(clamp01(raw));
  const head = arcPos(f, e);
  const size = (f.size ?? 1) * Math.max(1, k * 0.7);
  const fade = raw > 1 ? 1 - (raw - 1) / 0.12 : 1;
  const n = f.trail ?? 14;
  const trail = Array.from({length: n}, (_, i) => {
    const tt = clamp01(raw - (i + 1) * 0.03 * (14 / n));
    return {p: arcPos(f, Easing.inOut(Easing.quad)(tt)), a: (1 - i / n) * 0.55, s: (1 - i / (n + 2)) * 0.55 * size};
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
      {f.label ? <Label text={f.label} color={f.color} pos={add(head, [0, 0.55 * size, 0])} k={k} opacity={fade} h={0.34} /> : null}
    </group>
  );
};

export const Flights: React.FC<{k: number}> = ({k}) => (
  <>
    {FLIGHTS.map((f, i) => (
      <FlightView key={i} f={f} k={k} />
    ))}
  </>
);

// ---------------------------------------------------------------- timed world labels
type Callout = {text: string; color: string; at: 'cache' | 'db' | 'mid'; from: number; to: number};
const CALLOUTS: Callout[] = [
  {text: '50% hit = 50 ms', color: C.MID, at: 'cache', from: R + 5.6, to: R + 6.9},
  {text: '99% hit = 2 ms', color: C.OK, at: 'cache', from: R + 6.9, to: R + 8.4},
  {text: 'cache: 999', color: C.MID, at: 'cache', from: T + 0.4, to: EV.staleTag},
  {text: 'STALE: 999', color: C.HIGH, at: 'cache', from: EV.staleTag, to: EV.deleteAt},
  {text: 'db: 999', color: C.MID, at: 'db', from: T + 0.4, to: EV.dbChanged},
  {text: 'db: 799', color: C.OK, at: 'db', from: EV.dbChanged, to: T + 6.3},
  {text: '1: DB update', color: C.OK, at: 'db', from: T + 6.3, to: T + 7.8},
  {text: 'DB DOWN', color: C.HIGH, at: 'db', from: EV.downAt, to: EV.recoverAt + 0.2},
  {text: 'STAMPEDE!', color: C.HIGH, at: 'mid', from: P + 6.4, to: P + 9.0},
  {text: 'one rebuilds', color: C.OK, at: 'cache', from: X + 0.9, to: X + 3.4},
  {text: 'TTL + random', color: C.OK, at: 'cache', from: X + 7.6, to: X + 9.2},
];
export const Callouts: React.FC<{k: number}> = ({k}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  return (
    <>
      {CALLOUTS.map((c, i) => {
        const o = clamp01((t - c.from) / 0.25) * (1 - clamp01((t - (c.to - 0.25)) / 0.25));
        if (o <= 0.01) return null;
        const pos: V3 =
          c.at === 'cache'
            ? [POS.cache[0], POS.cache[1] - 1.1 - 0.5 * k, POS.cache[2]]
            : c.at === 'db'
              ? [POS.db[0], POS.db[1] - 1.1 - 0.5 * k, POS.db[2]]
              : [0, 1.6 + 0.5 * k, -6.3];
        return <Label key={i} text={c.text} color={c.color} pos={pos} k={k} opacity={o} h={0.36} />;
      })}
    </>
  );
};

// Requests waiting politely around the shelf while one request rebuilds
export const Crowd: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const from = X + 0.6;
  const to = EV.rebuilt + 0.1;
  const o = clamp01((t - from) / 0.4) * (1 - clamp01((t - (to - 0.2)) / 0.2));
  if (o <= 0.01) return null;
  const n = 10;
  const c = POS.cache;
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const a = t * 1.4 + (i * Math.PI * 2) / n;
        const pos: V3 = [c[0] + Math.cos(a) * 2.1, c[1] + 0.2 + Math.sin(a * 2 + i) * 0.25, c[2] + Math.sin(a) * 1.3 + 0.2];
        return (
          <group key={i}>
            <Glow pos={pos} color={C.MID} size={0.95} opacity={0.85 * o} />
            <Glow pos={pos} color="#ffffff" size={0.32} opacity={0.9 * o} />
          </group>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- expanding ring pulses
type Shot = {at: number; st: StationId; color: string; max: number};
const SHOTS: Shot[] = [
  {at: EV.refreshTap, st: 'phone', color: C.MID, max: 1.8},
  {at: EV.refreshTap + 0.4, st: 'phone', color: C.MID, max: 1.8},
  {at: S + 2.7, st: 'db', color: C.LOW, max: 2.2},
  {at: EV.hitLanded, st: 'phone', color: C.OK, max: 2.2},
  {at: EV.dbChanged, st: 'db', color: C.OK, max: 2.4},
  {at: EV.writeOrder, st: 'db', color: C.OK, max: 2.4},
  {at: EV.expireAt, st: 'cache', color: C.HIGH, max: 3.6},
  {at: EV.downAt, st: 'db', color: C.HIGH, max: 5.0},
  {at: EV.rebuilt, st: 'cache', color: C.OK, max: 3.8},
];
export const Burst: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  return (
    <>
      {SHOTS.map((sh, i) => {
        const p = (t - sh.at) / 1.4;
        if (p <= 0 || p >= 1) return null;
        const r = interpolate(p, [0, 1], [0.8, sh.max], {easing: Easing.out(Easing.cubic)});
        const c = POS[sh.st];
        return (
          <group key={i} position={[c[0], c[1], c[2] + 0.3]}>
            <mesh>
              <torusGeometry args={[r, 0.05, 8, 80]} />
              <meshBasicMaterial color={sh.color} transparent opacity={1 - p} toneMapped={false} />
            </mesh>
            <Glow pos={[0, 0, 0]} color={sh.color} size={r * 3} opacity={(1 - p) * 0.6} />
          </group>
        );
      })}
    </>
  );
};
