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
    <pointLight position={[-2, 3, -12]} intensity={90} distance={26} color={C.VIOLET} />
    <pointLight position={[2, 3, -26]} intensity={90} distance={26} color={C.MID} />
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


// v6 (Director: "specks in the air"): a few soft specks inside the corridor that drift slowly. They give parallax when the camera moves and stop
// a lone object from looking like a demo. Deterministic (random(seed), noise3D of time). 90 points; cost is negligible.
export const Dust: React.FC<{count?: number}> = ({count = 90}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const base = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (random('dx' + i) - 0.5) * 12;
      arr[i * 3 + 1] = (random('dy' + i) - 0.5) * 6;
      arr[i * 3 + 2] = 3 - random('dz' + i) * 22;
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
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
      </bufferGeometry>
      <pointsMaterial map={glowTex()} size={0.22} color={C.INK} transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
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

// ---------------------------------------------------------------- helpers
const smooth = (x: number) => {
  const c = clamp01(x);
  return c * c * (3 - 2 * c);
};
// 0 -> 1 over `up` seconds from a, back to 0 over `down` seconds from b
const env = (t: number, a: number, b: number, up = 0.35, down = 0.3) => smooth((t - a) / up) * (1 - smooth((t - b) / down));

// ---------------------------------------------------------------- links between stations
const Link: React.FC<{a: V3; b: V3; start: number; color: string}> = ({a, b, start, color}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = clamp01((frame / fps - start) / 0.9);
  const obj = useMemo(() => {
    const mid = lerp3(a, b, 0.5);
    mid[1] += 0.9;
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3(...mid), new THREE.Vector3(...b));
    const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(48));
    const mat = new THREE.LineBasicMaterial({color, transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending});
    return new THREE.Line(geo, mat);
  }, [a, b, color]);
  (obj.material as THREE.LineBasicMaterial).opacity = 0.55 * p;
  return <primitive object={obj} />;
};

export const Links: React.FC = () => (
  <>
    <Link a={POS.charger} b={POS.factory} start={REVEAL.factory} color={C.LOW} />
    <Link a={POS.factory} b={POS.notifier} start={REVEAL.notifier} color={C.VIOLET} />
    <Link a={POS.notifier} b={POS.core} start={REVEAL.core} color={C.MID} />
  </>
);

// A jittering wire between two points (the "tangled" direct calls of the Observer story)
const WireLine: React.FC<{a: V3; b: V3; color: string; opacity: number; jitter: number; seed: string}> = ({a, b, color, opacity, jitter, seed}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const obj = useMemo(() => {
    const mat = new THREE.LineBasicMaterial({color, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending});
    return new THREE.Line(new THREE.BufferGeometry(), mat);
  }, [color]);
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    const base = lerp3(a, b, u);
    const w = Math.sin(Math.PI * u);
    pts.push(new THREE.Vector3(base[0] + noise3D(seed + 'x', u * 3, t * 5, 0) * jitter * w, base[1] + 0.35 * w + noise3D(seed + 'y', u * 3, t * 5, 1) * jitter * w, base[2]));
  }
  obj.geometry.setFromPoints(pts);
  (obj.material as THREE.LineBasicMaterial).opacity = opacity;
  return <primitive object={obj} />;
};

// ---------------------------------------------------------------- stations

const SOCKET_COL = [C.MID, C.LOW, C.VIOLET];
const PAY_COL = [C.OK, C.LOW, C.VIOLET];

// How far chip i sits inside the charger's payment slot (0 parked, 1 in the slot)
const chipIn = (i: number, t: number) => {
  const tU = ev('pay.upi').t;
  const tC = ev('pay.card').t;
  const tW = ev('pay.wallet').t;
  const tB = ev('pay.bad').t;
  const tS = ev('pay.swap').t;
  const win: [number, number][][] = [
    [[tU, tC], [tS, tS + 0.34]],
    [[tC, tW], [tS + 0.34, tS + 0.68]],
    [[tW, tB], [tS + 0.68, tS + 1.02]],
  ];
  return Math.min(1, win[i].reduce((a, [x, y]) => a + env(t, x, y, 0.3, 0.25), 0));
};
export const chipPos = (i: number, t: number): V3 => {
  const c = POS.charger;
  const parked: V3 = [c[0] + 1.8, c[1] + 1.35 - 0.62 * i, c[2] + 0.15];
  const slot: V3 = [c[0], c[1] + 1.7, c[2] + 0.12];
  const k = chipIn(i, t);
  const q = lerp3(parked, slot, k);
  q[1] += Math.sin(Math.PI * k) * 0.35;
  return q;
};
export const chipShow = (t: number) => smooth((t - (ev('cam.pay').t + 0.2)) / 0.4) * (1 - smooth((t - bs('obs')) / 0.3));

export const Charger: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const s = 1; // the hero is on screen and lit from frame 0 (P7 rule 1)
  const p = POS.charger;
  const dropAt = ev('cable.drop').t;
  const drop = Easing.out(Easing.cubic)(clamp01((t - dropAt) / 0.7));
  const bad = env(t, ev('pay.bad').t, ev('pay.bad').t + 0.5, 0.05, 0.3);
  const pulse = Math.max(env(t, ev('hook.riser').t, ev('hook.riser').t + 1.1, 0.8, 0.2), env(t, ev('pay.glow').t, ev('pay.glow').end, 0.2, 0.4));
  const fill = 0.3 + 0.45 * (0.5 + 0.5 * Math.sin(t * 0.9));

  const screen = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 320;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return {canvas, tex};
  }, []);
  const g = screen.canvas.getContext('2d')!;
  g.fillStyle = '#0a1124';
  g.fillRect(0, 0, 256, 320);
  g.fillStyle = C.MID;
  g.beginPath();
  [[150, 24], [72, 170], [122, 170], [100, 290], [192, 126], [140, 126]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fill();
  g.fillStyle = C.LINE;
  g.fillRect(28, 296, 200, 14);
  g.fillStyle = C.OK;
  g.fillRect(28, 296, 200 * fill, 14);
  screen.tex.needsUpdate = true;

  const active = [0, 1, 2].map((i) => chipIn(i, t));
  const top = active.indexOf(Math.max(...active));
  const dockCol = bad > 0.15 ? C.HIGH : Math.max(...active) > 0.4 ? PAY_COL[top] : C.MID;
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(1.3, 2.3, 0.7)), []);
  const bob = Math.sin(t * 1.3) * 0.05;
  return (
    <group position={[p[0], p[1] + bob, p[2]]} rotation={[0, Math.sin(t * 0.5) * 0.16, 0]} scale={s}>
      <mesh>
        <boxGeometry args={[1.3, 2.3, 0.7]} />
        <meshStandardMaterial color="#1a2543" metalness={0.7} roughness={0.3} emissive={C.MID} emissiveIntensity={0.12 + 0.5 * pulse} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={C.MID} toneMapped={false} />
      </lineSegments>
      <mesh position={[0, 0.4, 0.36]}>
        <planeGeometry args={[1.0, 1.25]} />
        <meshBasicMaterial map={screen.tex} toneMapped={false} />
      </mesh>
      {/* payment dock on top */}
      <mesh position={[0, 1.38, 0]}>
        <boxGeometry args={[1.0, 0.2, 0.46]} />
        <meshStandardMaterial color="#1a2543" metalness={0.6} roughness={0.35} emissive={dockCol} emissiveIntensity={0.35 + 0.6 * bad} />
      </mesh>
      <mesh position={[0, 1.5, 0.0]}>
        <boxGeometry args={[0.86, 0.04, 0.34]} />
        <meshBasicMaterial color={dockCol} toneMapped={false} />
      </mesh>
      {/* three sockets and three cables (CCS2, Type 2, GB/T) */}
      {[-0.4, 0, 0.4].map((x, i) => (
        <group key={i} position={[x, -0.72, 0.36]}>
          <mesh>
            <torusGeometry args={[0.15, 0.04, 8, 24]} />
            <meshBasicMaterial color={SOCKET_COL[i]} toneMapped={false} />
          </mesh>
          <group rotation={[0, 0, Math.sin(t * 1.7 + i * 1.6) * 0.1 * drop]} scale={[1, Math.max(0.001, drop), 1]}>
            <mesh position={[0, -0.5, 0.05]}>
              <cylinderGeometry args={[0.045, 0.045, 1.0, 8]} />
              <meshStandardMaterial color="#2a3558" metalness={0.5} roughness={0.4} />
            </mesh>
            <mesh position={[0, -1.05, 0.05]}>
              <boxGeometry args={[0.2, 0.2, 0.16]} />
              <meshStandardMaterial color={SOCKET_COL[i]} emissive={SOCKET_COL[i]} emissiveIntensity={0.7} />
            </mesh>
          </group>
        </group>
      ))}
      <Glow pos={[0, 0.2, -0.4]} color={C.MID} size={5.2 + pulse * 2} opacity={0.5 + 0.25 * pulse} />
    </group>
  );
};

export const PayChips: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const show = chipShow(t);
  if (show < 0.01) return null;
  return (
    <>
      {[0, 1, 2].map((i) => {
        const q = chipPos(i, t);
        const lit = chipIn(i, t);
        return (
          <group key={i} position={q} rotation={[0, -0.25, 0]} scale={show}>
            <mesh>
              <boxGeometry args={[0.82, 0.48, 0.08]} />
              <meshStandardMaterial color="#1a2543" metalness={0.6} roughness={0.3} emissive={PAY_COL[i]} emissiveIntensity={0.35 + 0.6 * lit} />
            </mesh>
            <mesh position={[0, 0, 0.045]}>
              <planeGeometry args={[0.66, 0.3]} />
              <meshBasicMaterial color={PAY_COL[i]} toneMapped={false} transparent opacity={0.85} />
            </mesh>
            <Glow pos={[0, 0, -0.1]} color={PAY_COL[i]} size={1.9 + lit * 1.2} opacity={0.5 + 0.3 * lit} />
          </group>
        );
      })}
    </>
  );
};

export const Factory: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const s = reveal(frame, REVEAL.factory, fps);
  const p = POS.factory;
  const work = env(t, ev('fac.work').t, ev('fac.work').end, 0.15, 0.3);
  const stop = env(t, ev('fac.stop').t, ev('fac.stop').end, 0.1, 0.4);
  const outFlash = env(t, ev('conn.out').t, ev('conn.out').t + 0.5, 0.1, 0.3);
  const gear = t * (0.7 + 4.5 * work) + 3 * stop * Math.sin(t * 30);
  return (
    <group position={[p[0], p[1] + Math.sin(t * 1.1 + 2) * 0.06, p[2]]} rotation={[0, 0.3, 0]} scale={s}>
      <mesh position={[0, -0.35, 0]}>
        <boxGeometry args={[2.3, 0.95, 1.5]} />
        <meshStandardMaterial color="#1a2543" metalness={0.65} roughness={0.32} emissive={stop > 0.2 ? C.HIGH : C.LOW} emissiveIntensity={0.16 + 0.4 * work + 0.5 * stop} />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <coneGeometry args={[0.85, 0.75, 20, 1, true]} />
        <meshStandardMaterial color={C.LOW} emissive={C.LOW} emissiveIntensity={0.5} side={THREE.DoubleSide} transparent opacity={0.85} />
      </mesh>
      <mesh position={[0, 0.93, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.86, 0.04, 8, 36]} />
        <meshBasicMaterial color={C.LOW} toneMapped={false} />
      </mesh>
      {/* gear on the front */}
      <group position={[-0.55, -0.3, 0.78]} rotation={[0, 0, gear]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.38, 0.38, 0.14, 10]} />
          <meshStandardMaterial color={C.MID} emissive={C.MID} emissiveIntensity={0.5 + 0.5 * work} metalness={0.5} roughness={0.35} />
        </mesh>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <mesh key={i} position={[Math.cos((i / 8) * Math.PI * 2) * 0.46, Math.sin((i / 8) * Math.PI * 2) * 0.46, 0]} rotation={[0, 0, (i / 8) * Math.PI * 2]}>
            <boxGeometry args={[0.16, 0.12, 0.14]} />
            <meshStandardMaterial color={C.MID} emissive={C.MID} emissiveIntensity={0.6} />
          </mesh>
        ))}
      </group>
      {/* output chute */}
      <mesh position={[0.65, -0.65, 0.82]}>
        <boxGeometry args={[0.7, 0.22, 0.3]} />
        <meshStandardMaterial color="#1a2543" emissive={C.OK} emissiveIntensity={0.2 + 1.2 * outFlash} />
      </mesh>
      <Glow pos={[0, 0, 0]} color={C.LOW} size={5.4 + work * 1.5} opacity={0.5 + 0.3 * work} />
    </group>
  );
};

const RX_COL: Record<string, string> = {rxApp: C.LOW, rxSms: C.MID, rxWa: C.OK};
const RX_EV: Record<string, [string, string]> = {rxApp: ['ping.1', 'sub.1'], rxSms: ['ping.2', 'sub.2'], rxWa: ['ping.3', 'sub.3']};

const Receiver: React.FC<{id: 'rxApp' | 'rxSms' | 'rxWa'; i: number}> = ({id, i}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const p = POS[id];
  const s = reveal(frame, REVEAL.notifier + 0.15 + i * 0.1, fps);
  const [ping, sub] = RX_EV[id];
  const lit = Math.max(env(t, ev(ping).t, ev(ping).t + 0.4, 0.1, 0.35), env(t, ev(sub).end - 0.1, ev(sub).end + 0.7, 0.1, 0.5));
  return (
    <group position={[p[0], p[1] + Math.sin(t * 1.2 + i) * 0.07, p[2]]} rotation={[0, -0.35, 0]} scale={s * (1 + 0.12 * lit)}>
      <mesh>
        <boxGeometry args={[0.95, 0.62, 0.14]} />
        <meshStandardMaterial color="#1a2543" metalness={0.6} roughness={0.3} emissive={RX_COL[id]} emissiveIntensity={0.18 + 1.0 * lit} />
      </mesh>
      <mesh position={[0, 0, 0.08]}>
        <planeGeometry args={[0.75, 0.42]} />
        <meshBasicMaterial color={RX_COL[id]} toneMapped={false} transparent opacity={0.25 + 0.7 * lit} />
      </mesh>
      <Glow pos={[0, 0, -0.1]} color={RX_COL[id]} size={2.0 + lit * 1.6} opacity={0.35 + 0.5 * lit} />
    </group>
  );
};

export const Notifier: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const s = reveal(frame, REVEAL.notifier, fps);
  const p = POS.notifier;
  const n = ev('notify').t;
  const swing = t > n ? 0.4 * Math.exp(-2.6 * (t - n)) * Math.sin(20 * (t - n)) : 0;
  const full = env(t, ev('full').t, ev('full').t + 1.2, 0.15, 0.5);
  const col = full > 0.1 ? C.OK : C.VIOLET;
  const rings = [0, 0.28, 0.56].map((o) => (t - n - o) / 1.3);
  const wires = [
    {id: 'rxApp', ping: 'ping.1'},
    {id: 'rxSms', ping: 'ping.2'},
    {id: 'rxWa', ping: 'ping.3'},
  ];
  const top: V3 = [p[0], p[1] + 1.55, p[2]];
  const fadeOut = 1 - smooth((t - n) / 0.4);
  const tangle = env(t, ev('tangle').t, n, 0.5, 0.4);
  const rx = ['rxApp', 'rxSms', 'rxWa'] as const;
  return (
    <>
      <group position={[p[0], p[1] + Math.sin(t * 1.0 + 4) * 0.05, p[2]]} rotation={[0, -0.3, 0]} scale={s}>
        <mesh position={[0, -0.2, 0]}>
          <cylinderGeometry args={[0.14, 0.2, 2.2, 14]} />
          <meshStandardMaterial color="#1a2543" metalness={0.6} roughness={0.35} emissive={col} emissiveIntensity={0.2 + 0.9 * full} />
        </mesh>
        <mesh position={[0, -1.35, 0]}>
          <cylinderGeometry args={[0.6, 0.75, 0.22, 20]} />
          <meshStandardMaterial color="#1a2543" metalness={0.6} roughness={0.35} emissive={col} emissiveIntensity={0.25 + 0.8 * full} />
        </mesh>
        <group position={[0, 1.2, 0]} rotation={[0, 0, swing]}>
          <mesh position={[0, -0.1, 0]}>
            <cylinderGeometry args={[0.18, 0.72, 0.85, 26, 1, true]} />
            <meshStandardMaterial color={C.VIOLET} emissive={C.VIOLET} emissiveIntensity={0.7 + 0.6 * env(t, n, n + 0.6, 0.05, 0.6)} side={THREE.DoubleSide} metalness={0.4} roughness={0.35} />
          </mesh>
          <mesh position={[0, -0.55, 0]}>
            <sphereGeometry args={[0.16, 12, 12]} />
            <meshBasicMaterial color="#ffffff" toneMapped={false} />
          </mesh>
        </group>
        <mesh position={[0, 1.72, 0]}>
          <sphereGeometry args={[0.1, 10, 10]} />
          <meshBasicMaterial color={C.VIOLET} toneMapped={false} />
        </mesh>
        {rings.map((q, i) => (q > 0 && q < 1 ? (
          <mesh key={i} position={[0, 1.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.8 + q * 2.6, 0.03, 8, 56]} />
            <meshBasicMaterial color={C.VIOLET} transparent opacity={(1 - q) * 0.75} toneMapped={false} />
          </mesh>
        ) : null))}
        <Glow pos={[0, 0.9, 0]} color={col} size={5.2 + full * 2} opacity={0.5 + 0.3 * full} />
      </group>
      {rx.map((id, i) => (
        <Receiver key={id} id={id} i={i} />
      ))}
      {wires.map((w, i) => {
        const a = ev(w.ping).t;
        const on = smooth((t - a) / 0.3) * fadeOut;
        return on > 0.01 ? <WireLine key={w.id} a={top} b={POS[w.id]} color={C.LOW} opacity={0.75 * on} jitter={0.12 + 0.3 * tangle} seed={'w' + i} /> : null;
      })}
      {tangle > 0.01 &&
        [
          ['rxApp', 'rxSms'],
          ['rxSms', 'rxWa'],
          ['rxWa', 'rxApp'],
        ].map(([x, y], i) => <WireLine key={x + y} a={POS[x]} b={POS[y]} color={C.HIGH} opacity={0.85 * tangle * fadeOut} jitter={0.5 * tangle} seed={'c' + i} />)}
    </>
  );
};

const Crystal: React.FC<{color: string; pos: V3; scale: number; rot: number; broken: number; glow: number}> = ({color, pos, scale, rot, broken, glow}) => {
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.OctahedronGeometry(1, 0)), []);
  const crack = useMemo(() => {
    const pts = [[-0.25, 0.95, 0.55], [0.08, 0.45, 0.62], [-0.14, 0.02, 0.66], [0.2, -0.5, 0.6], [-0.02, -1.0, 0.5]].map((q) => new THREE.Vector3(...(q as V3)));
    const mat = new THREE.LineBasicMaterial({color: '#ffffff', toneMapped: false});
    return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat);
  }, []);
  if (scale < 0.01) return null;
  return (
    <group position={pos} scale={scale}>
      <group rotation={[0, rot, 0]} scale={[0.9, 1.45, 0.9]}>
        <mesh>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#1a2543" metalness={0.6} roughness={0.25} emissive={color} emissiveIntensity={0.55 + 0.4 * glow} />
        </mesh>
        <lineSegments geometry={edges}>
          <lineBasicMaterial color={color} toneMapped={false} />
        </lineSegments>
        {broken > 0.01 && <primitive object={crack} />}
      </group>
      <Glow pos={[0, 0, -0.3]} color={color} size={5 + glow * 2} opacity={0.5 + 0.3 * glow} />
    </group>
  );
};

export const Core: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const s = reveal(frame, REVEAL.core, fps);
  const p = POS.core;
  const dupT = ev('dup').t;
  const lockT = ev('lock').t;
  const fixedT = ev('fixed').t;
  const split = Easing.out(Easing.cubic)(clamp01((t - dupT) / 0.5));
  const glint = env(t, ev('core.glint').t, ev('core.glint').t + 0.6, 0.15, 0.4);
  const warn = env(t, ev('core.warn').t, ev('core.warn').t + 0.5, 0.05, 0.3);
  const brokenWin = t >= dupT && t < lockT ? 1 : 0;
  const heal = smooth((t - lockT) / 0.8);
  const col1 = brokenWin || warn > 0.35 ? C.HIGH : t >= lockT ? C.OK : C.MID;
  const shake = brokenWin ? Math.exp(-(t - dupT) * 1.1) * 0.16 : 0;
  const jx = Math.sin(t * 61) * shake;
  const jy = Math.cos(t * 47) * shake;
  const second = t < lockT ? split : 1 - smooth((t - lockT) / 0.6);
  const x1 = -0.95 * split * (1 - heal);
  const nullFlick = env(t, ev('both.null').t, ev('both.null').t + 0.5, 0.05, 0.2);
  const lockS = reveal(frame, lockT, fps) * (t >= lockT ? 1 : 0);
  const glowFixed = Math.max(env(t, fixedT, fixedT + 1.4, 0.2, 0.6), env(t, ev('fix.glint').t, ev('fix.glint').end, 0.15, 0.4));
  const base: V3 = [p[0], p[1] + Math.sin(t * 1.0 + 1) * 0.06, p[2]];
  return (
    <group scale={s}>
      <Crystal color={col1} pos={[base[0] + x1 + jx, base[1] + jy, base[2]]} scale={1 + 0.06 * nullFlick + 0.05 * glint} rot={t * 0.6 + 2.5 * glint} broken={brokenWin} glow={glowFixed + nullFlick + glint + warn} />
      {second > 0.01 && <Crystal color={C.HIGH} pos={[base[0] + 1.9 * split - jx, base[1] - jy, base[2]]} scale={second} rot={-t * 0.5} broken={brokenWin} glow={0} />}
      {lockS > 0.01 && (
        <group position={[base[0] + x1, base[1] + 0.2, base[2] + 1.3]} rotation={[0, Math.sin(t * 0.9) * 0.25, 0]} scale={lockS}>
          <mesh>
            <boxGeometry args={[1.0, 0.78, 0.46]} />
            <meshStandardMaterial color={C.OK} emissive={C.OK} emissiveIntensity={0.7} metalness={0.4} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.46, 0]}>
            <torusGeometry args={[0.3, 0.08, 12, 32, Math.PI]} />
            <meshStandardMaterial color="#d8fff0" emissive={C.OK} emissiveIntensity={0.5} metalness={0.6} roughness={0.2} />
          </mesh>
          <Glow pos={[0, 0.1, 0.3]} color={C.OK} size={3.8} opacity={0.6} />
        </group>
      )}
      {lockS > 0.01 && (
        <mesh position={[base[0] + x1, base[1], base[2]]} rotation={[Math.PI / 2, t * 0.5, 0]} scale={lockS}>
          <torusGeometry args={[2.0, 0.03, 8, 70]} />
          <meshBasicMaterial color={C.OK} transparent opacity={0.55} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
};

// ---------------------------------------------------------------- packets
export const arcPos = (f: Flight, e: number): V3 => {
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
  const trail = Array.from({length: 14}, (_, i) => {
    const tt = clamp01(raw - (i + 1) * 0.03);
    return {p: arcPos(f, Easing.inOut(Easing.quad)(tt)), a: (1 - i / 14) * 0.55, s: (1 - i / 16) * 0.55 * size};
  });
  return (
    <group>
      {trail.map((tr, i) => (
        <Glow key={i} pos={tr.p} color={f.color} size={tr.s * 1.2} opacity={tr.a * fade} />
      ))}
      <Glow pos={head} color={f.color} size={1.8 * size} opacity={0.9 * fade} />
      {f.cube ? (
        <mesh position={head} rotation={[t * 3, t * 2, 0]} scale={0.34 * size * fade}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={C.OK} emissive={C.OK} emissiveIntensity={0.9} metalness={0.4} roughness={0.3} />
        </mesh>
      ) : (
        <mesh position={head} rotation={[t * 4, t * 3, 0]} scale={0.26 * size * fade}>
          <icosahedronGeometry args={[1, 0]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </mesh>
      )}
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

// ---------------------------------------------------------------- rings at the big moments
export const Burst: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const shots: {at: number; color: string; max: number; pos: V3}[] = [
    {at: ev('plugs').t, color: C.MID, max: 1.3, pos: POS.charger}, // the three plug types appear
    {at: ev('conn.land').t, color: C.OK, max: 2.0, pos: POS.charger}, // the right connector clicks in
    {at: ev('full').t, color: C.OK, max: 3.4, pos: POS.notifier}, // charge is full
    {at: ev('dup').t, color: C.HIGH, max: 6.2, pos: POS.core}, // signature moment: a second instance
    {at: ev('fixed').t, color: C.OK, max: 5.0, pos: POS.core}, // one instance again
  ];
  return (
    <>
      {shots.map((sh, i) => {
        const p = (t - sh.at) / 1.4;
        if (p <= 0 || p >= 1) return null;
        const r = interpolate(p, [0, 1], [0.8, sh.max], {easing: Easing.out(Easing.cubic)});
        return (
          <group key={i} position={[sh.pos[0], sh.pos[1], sh.pos[2] + 0.3]}>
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
