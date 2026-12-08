import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {Easing, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {noise3D} from '@remotion/noise';
import {C, bs, clamp01} from '../timeline';
import {POS, cameraAt, V3} from '../camera';
import {Glow, Label, reveal} from './gfx';
import {FLIGHTS, Flight, fixedLabelState, labelClear, labelWorld, screenClear} from './flights';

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
      position={[0, -4.9, -20]}
      material-transparent={true}
      material-opacity={o}
      material-depthWrite={false}
    />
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
        <mesh position={head} rotation={[0.25, Math.sin(t * 2.2) * 0.9, 0]} scale={0.3 * size * fade}>
          <boxGeometry args={[1.5, 0.95, 0.12]} />
          <meshStandardMaterial color="#ffffff" emissive={f.color} emissiveIntensity={0.9} metalness={0.2} roughness={0.35} />
        </mesh>
      )}
      {f.label ? <FlightLabel f={f} k={k} head={head} size={size} raw={raw} fade={fade} t={t} fps={fps} /> : null}
    </group>
  );
};

// The label of a packet. Two placements:
//  - `f.lab`: fixed spot (centre of the gap between two slabs, beside the pipe). Visible while the packet is
//    in the open part of its trip.
//  - otherwise: follows the packet head, above or below it (`f.ldy`).
// In both cases the opacity is multiplied by labelClear(), so a label dissolves instead of sitting on slab text.
const FlightLabel: React.FC<{f: Flight; k: number; head: V3; size: number; raw: number; fade: number; t: number; fps: number}> = ({f, k, head, size, raw, fade, t, fps}) => {
  const text = f.label as string;
  if (f.lab) {
    const st = fixedLabelState(f, t, fps, k);
    return <Label text={text} color={f.color} pos={[st.x, st.y, 1.2]} k={k} opacity={st.op} h={f.lh ?? 0.34} />;
  }
  // fallback: follow the packet head
  const pos: V3 = [head[0], head[1] + (f.ldy ?? 1) * 0.55 * size, 1.2];
  const lw = labelWorld(text, k, 0.34);
  const op = fade * labelClear(pos[0], pos[1], lw.w, lw.h, t, fps, k) * screenClear(pos[0], pos[1], lw.w, lw.h, t);
  return <Label text={text} color={f.color} pos={pos} k={k} opacity={op} h={0.34} />;
};

export const Flights: React.FC<{k: number}> = ({k}) => (
  <>
    {FLIGHTS.map((f, i) => (
      <FlightView key={i} f={f} k={k} />
    ))}
  </>
);
