import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {MONO, SANS} from '../fonts';
import {C, beats, clamp01} from '../timeline';

export type V3 = [number, number, number];
export const ease = (x: number) => { x = clamp01(x); return x * x * (3 - 2 * x); };
export const ramp = (t: number, a: number, d = 0.5) => ease((t - a) / d);
// overshooting pop, 0 -> 1
export const pop = (t: number, a: number, d = 0.55) => { const x = clamp01((t - a) / d); const k = 2.2; return x <= 0 ? 0 : 1 + (k + 1) * Math.pow(x - 1, 3) + k * Math.pow(x - 1, 2); };
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const mix = (a: V3, b: V3, p: number, arc = 0): V3 => [lerp(a[0], b[0], p), lerp(a[1], b[1], p) + Math.sin(p * Math.PI) * arc, lerp(a[2], b[2], p) + Math.sin(p * Math.PI) * arc * 0.6];
// start of cue i, in seconds from the start of its beat
export const cue = (id: string, i: number) => beats.find((b) => b.id === id)!.cues.slice(0, i).reduce((s, c) => s + c[1], 0);

let glowTex: THREE.Texture | null = null;
const getGlow = () => {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c);
  return glowTex;
};

export const Glow: React.FC<{p?: V3; s: number; color: string; o?: number}> = ({p = [0, 0, 0], s, color, o = 1}) => (
  <sprite position={p} scale={[s, s, 1]}>
    <spriteMaterial map={getGlow()} color={color} opacity={o} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
  </sprite>
);

// text pill drawn on a canvas, h = world height
export const Label: React.FC<{text: string; p: V3; h?: number; color?: string; bg?: string; o?: number; mono?: boolean; plain?: boolean}> = ({text, p, h = 0.55, color = C.INK, bg = 'rgba(11,17,32,.92)', o = 1, mono, plain}) => {
  const {tex, ratio} = useMemo(() => {
    const c = document.createElement('canvas'); const g = c.getContext('2d')!;
    const font = `${mono ? 700 : 800} 76px ${mono ? MONO : SANS}`;
    g.font = font; const w = Math.ceil(g.measureText(text).width) + 76;
    c.width = w; c.height = 128; g.font = font;
    if (!plain) {
      g.fillStyle = bg; g.beginPath(); g.roundRect(4, 4, w - 8, 120, 60); g.fill();
      g.strokeStyle = color; g.globalAlpha = 0.65; g.lineWidth = 5; g.stroke(); g.globalAlpha = 1;
    }
    g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, 68);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return {tex: t, ratio: w / 128};
  }, [text, color, bg, mono, plain]);
  if (o <= 0.01) return null;
  return (
    <sprite position={p} scale={[h * ratio, h, 1]} renderOrder={20}>
      <spriteMaterial map={tex} transparent opacity={o} depthTest={false} depthWrite={false} toneMapped={false} />
    </sprite>
  );
};

// glossy rounded block with glowing edges
export const Block: React.FC<{p?: V3; size: V3; color: string; r?: number; glow?: number; o?: number; rot?: V3; s?: number; body?: string}> = ({p = [0, 0, 0], size, color, r = 0.18, glow = 0.18, o = 1, rot = [0, 0, 0], s = 1, body = '#17223d'}) => {
  const [w, h, d] = size;
  const geo = useMemo(() => new RoundedBoxGeometry(w, h, d, 4, r), [w, h, d, r]);
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(w * 0.985, h * 0.985, d * 1.01)), [w, h, d]);
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh geometry={geo}>
        <meshStandardMaterial color={body} emissive={color} emissiveIntensity={glow} metalness={0.45} roughness={0.35} transparent={o < 1} opacity={o} />
      </mesh>
      <lineSegments geometry={edges}><lineBasicMaterial color={color} transparent opacity={0.75 * o} /></lineSegments>
    </group>
  );
};

export const Envelope: React.FC<{p: V3; s?: number; color?: string; rot?: number; o?: number}> = ({p, s = 1, color = C.MID, rot = 0, o = 1}) => {
  const flap = useMemo(() => new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.38, 0.24, 0.07), new THREE.Vector3(0, -0.02, 0.07), new THREE.Vector3(0.38, 0.24, 0.07)]), []);
  return (
    <group position={p} scale={s} rotation={[0, 0, rot]}>
      <mesh><boxGeometry args={[0.78, 0.5, 0.1]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.55} transparent={o < 1} opacity={o} /></mesh>
      <lineLoop geometry={flap}><lineBasicMaterial color="#3a2600" /></lineLoop>
      <Glow s={1.5} color={color} o={0.35 * o} />
    </group>
  );
};

// glowing orb with a trail along an arc from a to b
export const Flight: React.FC<{t: number; at: number; d: number; a: V3; b: V3; color: string; arc?: number; s?: number; env?: boolean}> = ({t, at, d, a, b, color, arc = 0.6, s = 1, env}) => {
  const x = (t - at) / d;
  if (x < 0 || x > 1.25) return null;
  return (
    <group>
      {Array.from({length: 14}, (_, i) => {
        const q = x - i * 0.028;
        if (q < 0 || q > 1) return null;
        return <Glow key={i} p={mix(a, b, ease(q), arc)} s={(0.75 - i * 0.045) * s} color={color} o={0.75 - i * 0.05} />;
      })}
      {x <= 1 ? (env ? <Envelope p={mix(a, b, ease(x), arc)} s={0.85 * s} color={color} /> : (
        <mesh position={mix(a, b, ease(x), arc)}><sphereGeometry args={[0.16 * s, 20, 20]} /><meshBasicMaterial color="#ffffff" /></mesh>
      )) : <Ring p={b} r={0.3 + (x - 1) * 5} color={color} o={1 - (x - 1) * 4} />}
    </group>
  );
};

export const Ring: React.FC<{p?: V3; r: number; color: string; o?: number; w?: number; rot?: V3; arc?: number}> = ({p = [0, 0, 0], r, color, o = 1, w = 0.035, rot = [0, 0, 0], arc = Math.PI * 2}) =>
  o <= 0.01 ? null : (
    <mesh position={p} rotation={rot}>
      <torusGeometry args={[r, w, 10, 72, arc]} />
      <meshBasicMaterial color={color} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </mesh>
  );

export const Beam: React.FC<{a: V3; b: V3; color: string; o?: number; w?: number; grow?: number}> = ({a, b, color, o = 1, w = 0.025, grow = 1}) => {
  if (grow <= 0.01 || o <= 0.01) return null;
  const A = new THREE.Vector3(...a);
  const B = A.clone().lerp(new THREE.Vector3(...b), grow);
  const dir = B.clone().sub(A);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return (
    <mesh position={A.clone().add(B).multiplyScalar(0.5)} quaternion={q}>
      <cylinderGeometry args={[w, w, dir.length(), 8]} />
      <meshBasicMaterial color={color} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} />
    </mesh>
  );
};
