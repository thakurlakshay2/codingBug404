import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {Easing, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {noise3D} from '@remotion/noise';
import {C, bs, clamp01, ev} from '../timeline';
import {FLOOR_IDS, POS, StationId, TOWER_X, cameraAt, floorY, V3} from '../camera';
import {Glow, reveal} from './gfx';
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
    <pointLight position={[1, 2, 7]} intensity={70} distance={22} color={C.LOW} />
    <pointLight position={[1, 7, 7]} intensity={90} distance={24} color={C.VIOLET} />
    <pointLight position={[-4, 1, 5]} intensity={50} distance={16} color={C.MID} />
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
      arr[i * 3 + 1] = 4 + (random(seed + 'y' + i) - 0.5) * spreadY;
      arr[i * 3 + 2] = 14 - random(seed + 'z' + i) * 80;
    }
    return arr;
  };
  const near = useMemo(() => make('n', 700, 60, 44), []);
  const far = useMemo(() => make('f', 500, 90, 60), []);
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
      position={[0, -1.3, -20]}
      material-transparent={true}
      material-opacity={o}
      material-depthWrite={false}
    />
  );
};

// ---------------------------------------------------------------- story state (shared with Tags and Journey)
export type FloorState = 'idle' | 'pass' | 'fail';
export const floorState = (n: number, t: number): FloorState => {
  if (n === 6 && t >= ev('break').t && t < ev('pass.6').t) return 'fail';
  return t >= ev(`pass.${n}`).t ? 'pass' : 'idle';
};
export const stateColor = (s: FloorState) => (s === 'pass' ? C.OK : s === 'fail' ? C.HIGH : C.LOW);
export const failing = (t: number) => t >= ev('break').t && t < ev('fix').t;

// ---------------------------------------------------------------- the date beam (phone clock -> floor 6)
export const DateBeam: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const a: V3 = [POS.phone[0], POS.phone[1] + 1.2, POS.phone[2]];
  const b: V3 = POS.f6;
  const obj = useMemo(() => {
    const mid = lerp3(a, b, 0.5);
    mid[1] += 0.8;
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3(...mid), new THREE.Vector3(...b));
    const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(48));
    const mat = new THREE.LineBasicMaterial({color: C.HIGH, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending});
    return {line: new THREE.Line(geo, mat), curve};
  }, []);
  const start = ev('beam').t;
  const fixT = ev('fix').t;
  const draw = clamp01((t - start) / 0.9);
  const fade = 1 - clamp01((t - (fixT + 1.2)) / 1.0);
  const color = t >= fixT ? C.OK : C.HIGH;
  const mat = obj.line.material as THREE.LineBasicMaterial;
  mat.color.set(color);
  mat.opacity = 0.8 * draw * fade;
  if (draw <= 0 || fade <= 0) return null;
  return (
    <group>
      <primitive object={obj.line} />
      {[0, 1, 2].map((i) => {
        const q = (t * 0.7 + i / 3) % 1;
        const pt = obj.curve.getPoint(Math.min(1, q * draw + 0.0));
        return <Glow key={i} pos={[pt.x, pt.y, pt.z]} color={color} size={0.9} opacity={0.8 * draw * fade} />;
      })}
    </group>
  );
};

// ---------------------------------------------------------------- phone
export const Phone: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const s = reveal(frame, REVEAL.phone, fps) * (1 - clamp01((t - ev('cam.cta').t) / 0.6));
  const screen = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = SCREEN_W;
    canvas.height = SCREEN_H;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return {canvas, tex};
  }, []);
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(1.2, 2.4, 0.16)), []);
  if (s <= 0.01) return null;
  drawPhone(screen.canvas.getContext('2d')!, t);
  screen.tex.needsUpdate = true;

  const bob = Math.sin(t * 1.4) * 0.06;
  const yaw = 0.5 + Math.sin(t * 0.5) * 0.12;
  const col = failing(t) ? C.HIGH : t >= ev('fix').t ? C.OK : C.LOW;
  const p = POS.phone;
  return (
    <group position={[p[0], p[1] + bob, p[2]]} rotation={[0, yaw, 0]} scale={s}>
      <mesh>
        <boxGeometry args={[1.2, 2.4, 0.16]} />
        <meshStandardMaterial color="#1a2543" metalness={0.7} roughness={0.3} emissive={col} emissiveIntensity={0.14} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={col} toneMapped={false} />
      </lineSegments>
      <mesh position={[0, 0, 0.085]}>
        <planeGeometry args={[1.08, 2.2]} />
        <meshBasicMaterial map={screen.tex} toneMapped={false} />
      </mesh>
      <Glow pos={[0, 0, -0.3]} color={col} size={5.5} opacity={0.5} />
    </group>
  );
};

// ---------------------------------------------------------------- the tower
const Prop: React.FC<{n: number; t: number; col: string}> = ({n, t, col}) => {
  const base = 0; // the caller lifts this group onto the slab
  if (n === 1) {
    return (
      <group position={[0, base, 0]}>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.6, 8]} />
          <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.8} />
        </mesh>
        {[0, 0.33, 0.66].map((o, i) => {
          const q = (t * 0.8 + o) % 1;
          return (
            <mesh key={i} position={[0, 0.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.15 + q * 0.9, 0.02, 8, 40]} />
              <meshBasicMaterial color={col} transparent opacity={(1 - q) * 0.7} toneMapped={false} />
            </mesh>
          );
        })}
      </group>
    );
  }
  if (n === 2) {
    return (
      <group position={[0, base + 0.3, 0.2]} rotation={[0, Math.sin(t * 0.8) * 0.3, 0]}>
        <mesh>
          <boxGeometry args={[1.1, 0.62, 0.05]} />
          <meshStandardMaterial color="#dfe8ff" emissive={col} emissiveIntensity={0.25} />
        </mesh>
        <mesh position={[-0.33, 0.04, 0.04]}>
          <boxGeometry args={[0.28, 0.32, 0.03]} />
          <meshBasicMaterial color="#27324f" />
        </mesh>
        {[0.12, -0.05].map((y, i) => (
          <mesh key={i} position={[0.17, y, 0.04]}>
            <boxGeometry args={[0.5, 0.07, 0.03]} />
            <meshBasicMaterial color="#27324f" />
          </mesh>
        ))}
      </group>
    );
  }
  if (n === 3) {
    return (
      <group position={[0, base, 0]}>
        <mesh position={[0, 0.22, 0]}>
          <boxGeometry args={[0.8, 0.44, 0.7]} />
          <meshStandardMaterial color="#dfe8ff" emissive={col} emissiveIntensity={0.2} />
        </mesh>
        <mesh position={[0, 0.6, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[0.7, 0.38, 4]} />
          <meshStandardMaterial color={C.MID} emissive={C.MID} emissiveIntensity={0.5} />
        </mesh>
      </group>
    );
  }
  if (n === 4) {
    const q = (t * 0.6) % 1;
    return (
      <group position={[0, base, 0]}>
        <mesh position={[0, 0.2, 0]}>
          <boxGeometry args={[1.0, 0.4, 0.65]} />
          <meshStandardMaterial color="#dfe8ff" emissive={col} emissiveIntensity={0.2} />
        </mesh>
        <mesh position={[0, 0.405, 0]}>
          <boxGeometry args={[1.0, 0.012, 0.12]} />
          <meshBasicMaterial color={C.MID} toneMapped={false} />
        </mesh>
        <Glow pos={[-0.7 + q * 1.4, 0.55, 0.4]} color={C.MID} size={0.5} opacity={0.9} />
      </group>
    );
  }
  if (n === 5) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 4);
    return (
      <group position={[0, base + 0.28, 0]}>
        {[-0.9, 0.9].map((x, i) => (
          <mesh key={i} position={[x, 0, 0]}>
            <sphereGeometry args={[0.22, 16, 12]} />
            <meshStandardMaterial color="#dfe8ff" emissive={col} emissiveIntensity={0.3} />
          </mesh>
        ))}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 1.6, 8]} />
          <meshBasicMaterial color={col} transparent opacity={0.4 + 0.5 * pulse} toneMapped={false} />
        </mesh>
      </group>
    );
  }
  if (n === 6) {
    return (
      <group position={[0, base + 0.2, 0]} rotation={[0, Math.sin(t * 0.7) * 0.4, 0]}>
        <mesh>
          <boxGeometry args={[0.7, 0.46, 0.3]} />
          <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.6} metalness={0.4} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <torusGeometry args={[0.2, 0.06, 10, 24, Math.PI]} />
          <meshStandardMaterial color="#d8fff0" emissive={col} emissiveIntensity={0.4} metalness={0.6} roughness={0.2} />
        </mesh>
      </group>
    );
  }
  const lit = t >= ev('loaded').t;
  return (
    <group position={[0, base + 0.3, 0]}>
      <mesh>
        <boxGeometry args={[1.5, 0.6, 0.06]} />
        <meshStandardMaterial color="#0b1224" emissive={lit ? C.OK : col} emissiveIntensity={lit ? 0.7 : 0.25} />
      </mesh>
      {lit &&
        [0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[-0.5 + i * 0.25, -0.2 + 0.2 * Math.abs(Math.sin(t * 5 + i * 1.3)), 0.05]}>
            <boxGeometry args={[0.14, 0.3 + 0.2 * Math.abs(Math.sin(t * 5 + i * 1.3)), 0.03]} />
            <meshBasicMaterial color={C.INK} toneMapped={false} />
          </mesh>
        ))}
    </group>
  );
};

const FloorView: React.FC<{n: number}> = ({n}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const id = FLOOR_IDS[n - 1];
  const s = reveal(frame, REVEAL[id], fps);
  const st = floorState(n, t);
  const col = stateColor(st);
  const since = t - ev('break').t;
  const shake = n === 6 && since > 0 && since < 1.2 ? Math.sin(t * 70) * 0.09 * Math.exp(-since * 3) : 0;
  const flicker = n === 6 && since > 0 && since < 1.4 ? 0.5 + 0.5 * Math.sin(t * 34) : 0;
  const p = POS[id];
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(3.2, 0.3, 1.8)), []);
  // before its reveal a floor is only a faint outline, so the hook already shows seven empty floors
  if (s <= 0.01)
    return (
      <lineSegments geometry={edges} position={[p[0], p[1], p[2]]}>
        <lineBasicMaterial color={C.LOW} transparent opacity={0.3} toneMapped={false} />
      </lineSegments>
    );
  return (
    <group position={[p[0] + shake, p[1], p[2]]} scale={s}>
      <mesh>
        <boxGeometry args={[3.2, 0.3, 1.8]} />
        <meshStandardMaterial color="#1a2543" metalness={0.6} roughness={0.35} emissive={col} emissiveIntensity={st === 'idle' ? 0.14 : 0.35 + flicker * 0.6} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={col} toneMapped={false} />
      </lineSegments>
      <group position={[0, 0.15, 0]} scale={0.6}>
        <Prop n={n} t={t} col={col} />
      </group>
      <Glow pos={[0, 0.1, 0.5]} color={col} size={st === 'idle' ? 3.8 : 5} opacity={st === 'idle' ? 0.32 : 0.5 + flicker * 0.3} />
    </group>
  );
};

export const Tower: React.FC = () => {
  const corners: [number, number][] = [[-1.5, -0.8], [1.5, -0.8], [-1.5, 0.8], [1.5, 0.8]];
  return (
    <>
      {corners.map(([dx, dz], i) => (
        <mesh key={i} position={[TOWER_X + dx, (floorY(1) + floorY(7)) / 2, dz]}>
          <cylinderGeometry args={[0.025, 0.025, floorY(7) - floorY(1) + 0.6, 6]} />
          <meshBasicMaterial color={C.LOW} transparent opacity={0.2} toneMapped={false} />
        </mesh>
      ))}
      {[1, 2, 3, 4, 5, 6, 7].map((n) => (
        <FloorView key={n} n={n} />
      ))}
    </>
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
  </>
);

// ---------------------------------------------------------------- encapsulation drop (outro): a packet falls and gains a wrapper on every floor
const SHELL_COLORS = [C.LOW, C.VIOLET, C.MID, C.OK, C.LOW, C.VIOLET, C.MID];
export const DropPacket: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const t0 = ev('drop').t;
  const stops = [7, 6, 5, 4, 3, 2, 1].map((n) => ({n, t: ev(`shell.${n}`).t, y: floorY(n) + 0.3}));
  const tEnd = stops[6].t + 0.6;
  if (t < t0 || t > tEnd + 0.4) return null;
  let y: number;
  if (t <= stops[0].t) y = interpolate(t, [t0, stops[0].t], [floorY(7) + 1.5, stops[0].y], {extrapolateRight: 'clamp', easing: Easing.out(Easing.quad)});
  else if (t >= stops[6].t) y = interpolate(t, [stops[6].t, tEnd], [stops[6].y, stops[6].y - 0.5], {extrapolateRight: 'clamp'});
  else {
    let i = 0;
    for (let k = 0; k < 6; k++) if (t >= stops[k].t) i = k;
    y = interpolate(t, [stops[i].t, stops[i + 1].t], [stops[i].y, stops[i + 1].y], {easing: Easing.inOut(Easing.quad)});
  }
  const fade = 1 - clamp01((t - tEnd) / 0.4);
  const shells = stops.filter((s) => t >= s.t);
  const x = TOWER_X;
  const z = 1.3;
  return (
    <group position={[x, y, z]}>
      <Glow pos={[0, 0, 0]} color={C.MID} size={3.0} opacity={0.9 * fade} />
      <mesh rotation={[t * 4, t * 3, 0]} scale={0.3 * fade}>
        <icosahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </mesh>
      {shells.map((s, i) => {
        const age = clamp01((t - s.t) / 0.25);
        const r = (0.55 + i * 0.14) * (0.4 + 0.6 * age);
        return (
          <mesh key={s.n} rotation={[Math.PI / 2 + 0.5 * Math.sin(t * 2 + i), 0.5 * Math.cos(t * 2 + i), 0]}>
            <torusGeometry args={[r, 0.03, 8, 48]} />
            <meshBasicMaterial color={SHELL_COLORS[i]} transparent opacity={0.95 * fade} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---------------------------------------------------------------- rings: a check ring at every pass, a red one at the break
export const Burst: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const shots: {at: number; color: string; max: number; pos: V3}[] = [
    ...[1, 2, 3, 4, 5, 6, 7].map((n) => ({at: ev(`pass.${n}`).t, color: C.OK, max: n === 7 ? 3.2 : 2.0, pos: POS[FLOOR_IDS[n - 1]]})),
    {at: ev('break').t, color: C.HIGH, max: 3.6, pos: POS.f6},
    {at: ev('fix').t, color: C.OK, max: 2.2, pos: POS.phone},
  ];
  return (
    <>
      {shots.map((sh, i) => {
        const p = (t - sh.at) / 1.2;
        if (p <= 0 || p >= 1) return null;
        const r = interpolate(p, [0, 1], [0.7, sh.max], {easing: Easing.out(Easing.cubic)});
        return (
          <group key={i} position={[sh.pos[0], sh.pos[1], sh.pos[2]]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[r, 0.05, 8, 80]} />
              <meshBasicMaterial color={sh.color} transparent opacity={1 - p} toneMapped={false} />
            </mesh>
            <Glow pos={[0, 0, 0]} color={sh.color} size={r * 2.4} opacity={(1 - p) * 0.5} />
          </group>
        );
      })}
    </>
  );
};
