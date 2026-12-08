import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {Easing, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {noise3D} from '@remotion/noise';
import {C, bs, clamp01} from '../timeline';
import {POS, cameraAt, V3} from '../camera';
import {Glow, Label, reveal} from './gfx';
import {FLIGHTS, REVEAL, Flight} from './flights';
import {SCREEN_H, SCREEN_W, drawPhone} from './phoneScreen';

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
    <Link a={POS.phone} b={POS.router} start={REVEAL.router} color={C.LOW} />
    <Link a={POS.router} b={POS.dns} start={REVEAL.dns} color={C.VIOLET} />
    <Link a={POS.dns} b={POS.server} start={REVEAL.server} color={C.MID} />
  </>
);

// ---------------------------------------------------------------- stations
// Name tags are hidden during the page-render close-up so they never fight the step chip.
const labelVis = (t: number) => {
  const hide = clamp01((t - (bs('render') - 0.2)) / 0.3) * (1 - clamp01((t - bs('outro')) / 0.3));
  return 1 - hide;
};
// Station name tag, sitting just above the top of the object.
const nameLabel = (k: number, text: string, color: string, top: number, s: number, vis = 1) => (
  <Label text={text} color={color} pos={[0, top + 0.45 * k, 0]} k={k} opacity={clamp01(s * 1.4) * vis} h={0.36} />
);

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
      <Glow pos={[0, 0, -0.3]} color={C.LOW} size={5.5} opacity={0.55} />
      {nameLabel(k, 'PHONE', C.LOW, 1.3, s, clamp01((t - bs('dns')) / 0.3) * labelVis(t))}
    </group>
  );
};

export const Router: React.FC<{k: number}> = ({k}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const s = reveal(frame, REVEAL.router, fps);
  const p = POS.router;
  const pulse = (off: number) => ((t * 0.8 + off) % 1);
  return (
    <group position={[p[0], p[1] + Math.sin(t * 1.2 + 1) * 0.06, p[2]]} rotation={[0, 0.25, 0]} scale={s}>
      <mesh position={[0, -0.25, 0]}>
        <boxGeometry args={[2.0, 0.3, 1.2]} />
        <meshStandardMaterial color="#1a2543" metalness={0.6} roughness={0.35} emissive={C.LOW} emissiveIntensity={0.15} />
      </mesh>
      {[-0.7, 0, 0.7].map((x, i) => (
        <mesh key={i} position={[x, 0.45, -0.2]} rotation={[0, 0, (i - 1) * 0.18]}>
          <cylinderGeometry args={[0.05, 0.05, 1.3, 10]} />
          <meshStandardMaterial color={C.LOW} emissive={C.LOW} emissiveIntensity={0.8} />
        </mesh>
      ))}
      {[0, 0.33, 0.66].map((o, i) => {
        const q = pulse(o);
        return (
          <mesh key={i} position={[0, 0.5 + q * 0.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.6 + q * 1.8, 0.025, 8, 56]} />
            <meshBasicMaterial color={C.LOW} transparent opacity={(1 - q) * 0.6} toneMapped={false} />
          </mesh>
        );
      })}
      <Glow pos={[0, 0.3, 0]} color={C.LOW} size={5} opacity={0.5} />
      {nameLabel(k, 'ROUTER', C.LOW, 1.2, s, labelVis(t))}
    </group>
  );
};

export const Dns: React.FC<{k: number}> = ({k}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const s = reveal(frame, REVEAL.dns, fps);
  const p = POS.dns;
  const ans = bs('dns') + 6.4;
  const ipShow = clamp01((t - ans) / 0.4) * (1 - clamp01((t - (ans + 3.2)) / 0.4));
  return (
    <group position={[p[0], p[1] + Math.sin(t * 1.1 + 2) * 0.06, p[2]]} rotation={[0, -0.3, 0]} scale={s}>
      {[0, 1, 2].map((i) => (
        <group key={i} position={[0, -0.5 + i * 0.5, 0]}>
          <mesh>
            <cylinderGeometry args={[1.0, 1.0, 0.34, 28]} />
            <meshStandardMaterial color="#1a2543" metalness={0.6} roughness={0.35} emissive={C.VIOLET} emissiveIntensity={0.18} />
          </mesh>
          <mesh position={[0, 0, 0.0]}>
            <torusGeometry args={[1.0, 0.03, 8, 48]} />
            <meshBasicMaterial color={C.VIOLET} toneMapped={false} />
          </mesh>
          <mesh position={[0.55, 0, 0.82]} rotation={[0, 0.5, 0]}>
            <boxGeometry args={[0.16, 0.1, 0.05]} />
            <meshBasicMaterial color={Math.sin(t * 6 + i * 2) > 0 ? C.OK : C.MID} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <Glow pos={[0, 0.2, 0]} color={C.VIOLET} size={5.5} opacity={0.5} />
      {nameLabel(k, 'DNS', C.VIOLET, 1.2, s, labelVis(t))}
      <Label text="google.com = 142.250.x.x" color={C.VIOLET} pos={[0, 1.2 + 1.25 * k, 0]} k={k} opacity={ipShow} h={0.34} />
    </group>
  );
};

export const Server: React.FC<{k: number}> = ({k}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const s = reveal(frame, REVEAL.server, fps);
  const p = POS.server;
  const hit = bs('http') + 2.4;
  const flash = t > hit && t < hit + 1.4 ? 1 : 0;
  return (
    <group position={[p[0], p[1] + Math.sin(t * 1.0 + 4) * 0.05, p[2]]} rotation={[0, 0.3, 0]} scale={s}>
      {[0, 1, 2, 3].map((i) => (
        <group key={i} position={[0, -0.9 + i * 0.62, 0]}>
          <mesh>
            <boxGeometry args={[1.6, 0.5, 1.1]} />
            <meshStandardMaterial color="#1a2543" metalness={0.65} roughness={0.3} emissive={flash ? C.MID : C.LINE} emissiveIntensity={flash ? 0.5 : 0.1} />
          </mesh>
          {[0, 1, 2, 3].map((j) => (
            <mesh key={j} position={[-0.55 + j * 0.2, 0, 0.56]}>
              <boxGeometry args={[0.1, 0.1, 0.03]} />
              <meshBasicMaterial color={Math.sin(t * (4 + j) + i * 1.7) > 0 ? C.OK : C.MID} toneMapped={false} />
            </mesh>
          ))}
        </group>
      ))}
      <Glow pos={[0, 0.3, 0]} color={C.MID} size={flash ? 8.5 : 6} opacity={flash ? 0.9 : 0.5} />
      {nameLabel(k, 'SERVER', C.MID, 1.8, s, labelVis(t))}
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
      {f.label ? (
        <Label text={f.label} color={f.color} pos={add(head, [0, 0.55 * size, 0])} k={k} opacity={fade} h={0.34} />
      ) : null}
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

// ---------------------------------------------------------------- HTTPS tunnel + lock
export const Tunnel: React.FC<{k: number}> = ({k}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const start = bs('tls') + 0.6;
  const p = clamp01((t - start) / 1.2);
  const endFade = 1 - clamp01((t - (bs('render') + 0.2)) / 1.0);
  const a = POS.phone;
  const b = POS.server;
  const {quat, len, mid} = useMemo(() => {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const dir = vb.clone().sub(va);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    return {quat: q, len: dir.length(), mid: va.clone().add(vb).multiplyScalar(0.5)};
  }, [a, b]);
  if (p <= 0) return null;
  const lockS = reveal(frame, start, fps) * Math.max(1, k * 0.9);
  return (
    <group>
      <mesh position={mid} quaternion={quat} scale={[p, 1, p]}>
        <cylinderGeometry args={[0.95, 0.95, len, 18, 32, true]} />
        <meshBasicMaterial color={C.OK} wireframe transparent opacity={0.28 * endFade} toneMapped={false} depthWrite={false} />
      </mesh>
      <group position={[mid.x, mid.y + 0.4, mid.z]} rotation={[0, t * 0.9, 0]} scale={lockS * endFade}>
        <mesh>
          <boxGeometry args={[1.1, 0.85, 0.5]} />
          <meshStandardMaterial color={C.OK} emissive={C.OK} emissiveIntensity={0.7} metalness={0.4} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.5, 0]}>
          <torusGeometry args={[0.32, 0.085, 12, 32, Math.PI]} />
          <meshStandardMaterial color="#d8fff0" emissive={C.OK} emissiveIntensity={0.5} metalness={0.6} roughness={0.2} />
        </mesh>
        <Glow pos={[0, 0.1, 0.3]} color={C.OK} size={4.2} opacity={0.65} />
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- burst when the page appears
export const Burst: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const shots: {at: number; color: string; max: number}[] = [
    {at: 2.5, color: C.MID, max: 1.8}, // Enter pressed
    {at: bs('render') + 3.4, color: C.OK, max: 5.5}, // page loaded
  ];
  return (
    <>
      {shots.map((sh, i) => {
        const p = (t - sh.at) / 1.4;
        if (p <= 0 || p >= 1) return null;
        const r = interpolate(p, [0, 1], [0.8, sh.max], {easing: Easing.out(Easing.cubic)});
        return (
          <group key={i} position={[POS.phone[0], POS.phone[1], POS.phone[2] + 0.3]}>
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
