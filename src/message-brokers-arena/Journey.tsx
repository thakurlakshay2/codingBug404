import React from 'react';
import * as THREE from 'three';
import {RoundedBox} from '@react-three/drei';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {FontGate, MONO, SANS} from './fonts';
import {C, TOPIC, beats, cues, at, clamp01} from './timeline';

type V3 = [number, number, number];
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const mix3 = (a: V3, b: V3, p: number): V3 => [mix(a[0], b[0], p), mix(a[1], b[1], p), mix(a[2], b[2], p)];
const ease = (p: number) => Easing.inOut(Easing.cubic)(clamp01(p));
const phaseAt = (t: number) => beats.find((b) => t >= b.start && t < b.end) ?? beats[beats.length - 1];
const beatProgress = (t: number, id: string) => {
  const b = beats.find((x) => x.id === id);
  return b ? clamp01((t - b.start) / Math.max(0.001, b.dur)) : 0;
};

// ---------------------------------------------------------------------------
// 3D material language: dark anodised metal, bevels, inset glass, machined rims.
// Lane hues are edge identifiers only; they never replace semantic status colours.
// ---------------------------------------------------------------------------
const Metal: React.FC<{color?: string; emissive?: string; intensity?: number; roughness?: number}> = ({
  color = '#18243a', emissive = '#000000', intensity = 0, roughness = 0.3,
}) => (
  <meshPhysicalMaterial color={color} metalness={0.78} roughness={roughness} clearcoat={0.85} clearcoatRoughness={0.18} emissive={emissive} emissiveIntensity={intensity} />
);

const Edge: React.FC<{color: string; opacity?: number}> = ({color, opacity = 1}) => (
  <meshBasicMaterial color={color} transparent={opacity < 1} opacity={opacity} toneMapped={false} />
);

const Lights: React.FC = () => (
  <>
    <ambientLight intensity={0.55} />
    <directionalLight position={[5, 8, 7]} intensity={3.0} color="#dce9ff" />
    <directionalLight position={[-7, 3, -5]} intensity={2.0} color="#648bff" />
    <pointLight position={[-4, 4, 4]} color={C.ACCENT} intensity={38} distance={18} />
    <pointLight position={[4, -2, 3]} color={C.VIOLET} intensity={25} distance={16} />
    <pointLight position={[0, 5, -6]} color="#ffffff" intensity={18} distance={22} />
  </>
);

const CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const t = frame / fps;
  const id = phaseAt(t).id;
  const keys: Record<string, {pos: V3; look: V3}> = {
    hook: {pos: [3.2, 1.5, 10.5], look: [0, 0.05, 0]},
    why: {pos: [0.5, 1.4, 12.8], look: [0, 0, 0]},
    arena: {pos: [0, 3.4, 14.8], look: [0, 0, 0]},
    kafka: {pos: [3.0, 2.2, 11.4], look: [0, 0, 0]},
    pulsar: {pos: [-0.4, 2.3, 12.5], look: [0, 0, 0]},
    sqs: {pos: [2.2, 2.2, 11.8], look: [0, 0, 0]},
    verdict: {pos: [0, 2.6, 15.5], look: [0, 0, 0]},
    keeper: {pos: [0, 2.5, 17], look: [0, 0, 0]},
    ask: {pos: [0, 2.5, 17], look: [0, 0, 0]},
  };
  const idx = Math.max(0, beats.findIndex((b) => b.id === id));
  const prior = keys[beats[Math.max(0, idx - 1)]?.id ?? id] ?? keys.why;
  const target = keys[id] ?? keys.why;
  const p = ease(beatProgress(t, id) * 1.8);
  const drift = Math.sin(t * 0.42) * 0.10;
  const pos = mix3(prior.pos, target.pos, p);
  const look = mix3(prior.look, target.look, p);
  camera.position.set(pos[0] + drift, pos[1] + Math.sin(t * 0.31) * 0.035, pos[2]);
  camera.lookAt(look[0], look[1], look[2]);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  return null;
};

// A small machined platform gives each hero object a contact shadow cue and scale.
const Plinth: React.FC<{position?: V3; width?: number; depth?: number; color?: string}> = ({
  position = [0, -1.72, 0], width = 3.2, depth = 2.1, color = C.ACCENT,
}) => (
  <group position={position}>
    <mesh position={[0, -0.56, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, depth / width, 1]}>
      <circleGeometry args={[width * 0.46, 48]} />
      <meshBasicMaterial color="#000000" transparent opacity={0.34} depthWrite={false} />
    </mesh>
    <RoundedBox args={[width, 0.22, depth]} radius={0.12} smoothness={5} position={[0, 0, 0]}>
      <Metal color="#101a2b" roughness={0.24} />
    </RoundedBox>
    <RoundedBox args={[width * 0.94, 0.045, depth * 0.94]} radius={0.04} smoothness={4} position={[0, 0.135, 0]}>
      <Edge color={color} opacity={0.82} />
    </RoundedBox>
    <mesh position={[0, -0.15, 0]}>
      <boxGeometry args={[width * 0.72, 0.10, depth * 0.72]} />
      <meshStandardMaterial color="#050a13" metalness={0.9} roughness={0.25} />
    </mesh>
  </group>
);

const Packet: React.FC<{position: V3; color?: string; scale?: number; rotation?: V3; opacity?: number}> = ({
  position, color = C.MID, scale = 1, rotation = [0.2, 0.5, 0.1], opacity = 1,
}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <RoundedBox args={[0.52, 0.42, 0.34]} radius={0.075} smoothness={5}>
      <meshPhysicalMaterial color="#dce7f8" metalness={0.68} roughness={0.2} clearcoat={1} emissive={color} emissiveIntensity={0.35} transparent={opacity < 1} opacity={opacity} />
    </RoundedBox>
    <RoundedBox args={[0.36, 0.27, 0.035]} radius={0.035} smoothness={4} position={[0, 0, 0.19]}>
      <meshPhysicalMaterial color={color} metalness={0.42} roughness={0.16} emissive={color} emissiveIntensity={1.5} transparent={opacity < 1} opacity={opacity} />
    </RoundedBox>
    <mesh position={[0, 0, 0.24]}>
      <sphereGeometry args={[0.045, 16, 16]} />
      <meshBasicMaterial color="#ffffff" toneMapped={false} transparent opacity={opacity} />
    </mesh>
  </group>
);

const PacketFlight: React.FC<{a: V3; b: V3; start: number; end: number; color?: string; arc?: number; side?: number; scale?: number}> = ({
  a, b, start, end, color = C.MID, arc = 0.65, side = 0, scale = 0.78,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const raw = (t - start) / Math.max(0.001, end - start);
  if (raw < 0 || raw > 1.12) return null;
  const p = ease(raw);
  const base = mix3(a, b, p);
  const lift = Math.sin(Math.PI * p);
  const pos: V3 = [base[0] + side * lift, base[1] + arc * lift, base[2] + 0.1 * lift];
  const fade = raw > 1 ? 1 - (raw - 1) / 0.12 : 1;
  return (
    <group>
      {[4, 3, 2, 1].map((n) => {
        const q = ease(clamp01(raw - n * 0.035));
        const trailBase = mix3(a, b, q);
        const trailLift = Math.sin(Math.PI * q);
        return (
          <mesh key={n} position={[trailBase[0] + side * trailLift, trailBase[1] + arc * trailLift, trailBase[2]]} scale={0.10 + (5 - n) * 0.025}>
            <sphereGeometry args={[1, 16, 16]} />
            <meshBasicMaterial color={color} transparent opacity={0.13 * fade} depthWrite={false} toneMapped={false} />
          </mesh>
        );
      })}
      <Packet position={pos} color={color} scale={scale * fade} rotation={[t * 1.8, t * 2.5, t * 1.2]} />
    </group>
  );
};

// ---------------------------------------------------------------------------
// Hero props — recognisable silhouettes, layered construction and actual depth.
// ---------------------------------------------------------------------------
const ServerRack: React.FC<{load: number; damaged?: boolean}> = ({load, damaged = false}) => {
  const frame = useCurrentFrame();
  const shake = damaged ? Math.sin(frame * 1.9) * 0.045 * load : 0;
  return (
    <group position={[0, -0.05, 0]} rotation={[0, 0, shake]}>
      <RoundedBox args={[2.55, 3.25, 1.35]} radius={0.16} smoothness={7}>
        <Metal color="#18263c" roughness={0.22} />
      </RoundedBox>
      <RoundedBox args={[2.25, 2.95, 0.12]} radius={0.09} smoothness={5} position={[0, 0, 0.72]}>
        <meshPhysicalMaterial color="#080f1c" metalness={0.48} roughness={0.18} clearcoat={1} />
      </RoundedBox>
      {[-1.05, -0.35, 0.35, 1.05].map((y, i) => (
        <group key={i} position={[0, y, 0.82]}>
          <RoundedBox args={[1.95, 0.48, 0.16]} radius={0.055} smoothness={4}>
            <Metal color="#24334b" roughness={0.26} />
          </RoundedBox>
          {Array.from({length: 9}, (_, k) => (
            <mesh key={k} position={[-0.78 + k * 0.19, 0, 0.092]}>
              <boxGeometry args={[0.085, 0.22, 0.025]} />
              <meshStandardMaterial color="#091321" metalness={0.25} roughness={0.4} />
            </mesh>
          ))}
          <mesh position={[0.78, 0, 0.11]}>
            <sphereGeometry args={[0.055, 14, 14]} />
            <meshBasicMaterial color={damaged && load > 0.72 ? C.HIGH : C.OK} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <RoundedBox args={[0.13, 2.68, 0.05]} radius={0.04} smoothness={4} position={[-1.12, 0, 0.91]}>
        <Edge color={C.HIGH} opacity={0.82} />
      </RoundedBox>
      <RoundedBox args={[0.13, 2.68, 0.05]} radius={0.04} smoothness={4} position={[1.12, 0, 0.91]}>
        <Edge color={C.HIGH} opacity={0.82} />
      </RoundedBox>
      <mesh position={[1.34, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.0, 2.6]} />
        <meshStandardMaterial color="#24334b" metalness={0.72} roughness={0.28} side={THREE.DoubleSide} />
      </mesh>
      <group position={[1.48, -1.18, 0.25]}>
        <mesh><boxGeometry args={[0.07, 1.8, 0.07]} /><meshBasicMaterial color="#3a4b65" /></mesh>
        <mesh position={[0, -0.9 + load * 0.9, 0.04]} scale={[1, Math.max(0.06, load), 1]}>
          <boxGeometry args={[0.12, 1, 0.08]} />
          <meshBasicMaterial color={damaged ? C.HIGH : C.OK} toneMapped={false} />
        </mesh>
      </group>
      <Plinth position={[0, -1.82, 0]} width={3.15} depth={1.9} color={damaged ? C.HIGH : C.ACCENT} />
    </group>
  );
};

const Terminal: React.FC<{position: V3; color: string; active?: boolean}> = ({position, color, active = true}) => (
  <group position={position}>
    <RoundedBox args={[1.3, 0.92, 0.42]} radius={0.1} smoothness={5} position={[0, 0.42, 0]}>
      <Metal color="#1a2a40" />
    </RoundedBox>
    <RoundedBox args={[1.06, 0.65, 0.055]} radius={0.045} smoothness={4} position={[0, 0.44, 0.24]}>
      <meshPhysicalMaterial color="#06101e" metalness={0.35} roughness={0.14} emissive={color} emissiveIntensity={active ? 0.24 : 0.04} />
    </RoundedBox>
    {[0, 1, 2].map((i) => (
      <RoundedBox key={i} args={[0.66 - i * 0.12, 0.055, 0.018]} radius={0.02} smoothness={3} position={[-0.12, 0.62 - i * 0.16, 0.28]}>
        <Edge color={color} opacity={active ? 0.95 - i * 0.18 : 0.28} />
      </RoundedBox>
    ))}
    <mesh position={[0, -0.12, 0]}><cylinderGeometry args={[0.08, 0.12, 0.38, 24]} /><Metal color="#63748e" /></mesh>
    <RoundedBox args={[0.92, 0.12, 0.64]} radius={0.05} smoothness={4} position={[0, -0.34, 0]}><Metal color="#283a54" /></RoundedBox>
  </group>
);

const BrokerCore: React.FC<{buffer: number; t: number}> = ({buffer, t}) => (
  <group position={[0, 0, 0]}>
    <RoundedBox args={[2.15, 2.05, 1.25]} radius={0.22} smoothness={8}>
      <meshPhysicalMaterial color="#14253b" metalness={0.82} roughness={0.18} clearcoat={1} emissive={C.ACCENT} emissiveIntensity={0.12} />
    </RoundedBox>
    <RoundedBox args={[1.78, 1.68, 0.08]} radius={0.14} smoothness={6} position={[0, 0, 0.68]}>
      <meshPhysicalMaterial color="#071321" metalness={0.4} roughness={0.12} clearcoat={1} />
    </RoundedBox>
    {Array.from({length: 12}, (_, i) => {
      const x = -0.57 + (i % 3) * 0.57;
      const y = 0.51 - Math.floor(i / 3) * 0.34;
      const on = i < Math.round(buffer * 12);
      return (
        <group key={i} position={[x, y, 0.76]}>
          <RoundedBox args={[0.39, 0.22, 0.075]} radius={0.035} smoothness={4}>
            <meshPhysicalMaterial color={on ? '#b7fff1' : '#192b3e'} emissive={on ? C.ACCENT : '#000000'} emissiveIntensity={on ? 1.3 : 0.02} metalness={0.35} roughness={0.16} />
          </RoundedBox>
        </group>
      );
    })}
    {[0, 1].map((i) => (
      <mesh key={i} rotation={[Math.PI / 2, 0, t * 0.2 + i * Math.PI]} position={[0, 0, 0.08 - i * 0.12]}>
        <torusGeometry args={[1.22 + i * 0.08, 0.025, 10, 72]} />
        <meshBasicMaterial color={C.ACCENT} transparent opacity={0.65} toneMapped={false} />
      </mesh>
    ))}
    <Plinth position={[0, -1.22, 0]} width={2.8} depth={1.9} color={C.ACCENT} />
  </group>
);

const Consumer: React.FC<{position: V3; color: string; t: number; speed: number}> = ({position, color, t, speed}) => (
  <group position={position}>
    <RoundedBox args={[1.45, 1.05, 0.72]} radius={0.14} smoothness={6}>
      <Metal color="#17263b" emissive={color} intensity={0.08} />
    </RoundedBox>
    <RoundedBox args={[1.18, 0.73, 0.06]} radius={0.07} smoothness={5} position={[0, 0.02, 0.39]}>
      <meshPhysicalMaterial color="#06111e" metalness={0.35} roughness={0.14} emissive={color} emissiveIntensity={0.16} />
    </RoundedBox>
    {[0, 1, 2, 3].map((i) => (
      <RoundedBox key={i} args={[0.13, 0.14 + 0.35 * Math.abs(Math.sin(t * speed + i)), 0.04]} radius={0.025} smoothness={3} position={[-0.35 + i * 0.23, -0.2, 0.44]}>
        <Edge color={color} opacity={0.95} />
      </RoundedBox>
    ))}
    <mesh position={[0, -0.63, 0]}><cylinderGeometry args={[0.10, 0.13, 0.28, 24]} /><Metal color="#65748a" /></mesh>
    <RoundedBox args={[1.12, 0.1, 0.7]} radius={0.04} smoothness={4} position={[0, -0.79, 0]}><Metal color="#293a52" /></RoundedBox>
  </group>
);

const LogRail: React.FC<{t: number}> = ({t}) => (
  <group>
    {[0, 1, 2].map((row) => (
      <group key={row} position={[0, 0.88 - row * 0.88, 0]}>
        <RoundedBox args={[6.5, 0.54, 0.78]} radius={0.12} smoothness={6}>
          <Metal color="#14243a" />
        </RoundedBox>
        <RoundedBox args={[6.16, 0.07, 0.06]} radius={0.025} smoothness={3} position={[0, 0.27, 0.42]}>
          <Edge color={C.KAFKA} opacity={0.95} />
        </RoundedBox>
        {Array.from({length: 8}, (_, i) => {
          const active = i < 3 + ((Math.floor(beatProgress(t, 'kafka') * 5) + row) % 5);
          return (
            <group key={i} position={[-2.72 + i * 0.78, 0.03, 0.05]}>
              <RoundedBox args={[0.62, 0.36, 0.48]} radius={0.055} smoothness={4}>
                <meshPhysicalMaterial color={active ? '#244b73' : '#263349'} metalness={0.68} roughness={0.24} emissive={active ? C.KAFKA : '#000000'} emissiveIntensity={active ? 0.22 : 0.01} />
              </RoundedBox>
              <mesh position={[0, 0, 0.27]}><sphereGeometry args={[0.045, 12, 12]} /><meshBasicMaterial color={active ? C.KAFKA : '#56647b'} toneMapped={false} /></mesh>
            </group>
          );
        })}
      </group>
    ))}
    <mesh position={[mix(-2.8, 2.8, beatProgress(t, 'kafka')), 0, 0.65]}>
      <boxGeometry args={[0.055, 2.45, 0.045]} />
      <meshBasicMaterial color="#ffffff" toneMapped={false} />
    </mesh>
    <Plinth position={[0, -1.62, 0]} width={7.1} depth={1.55} color={C.KAFKA} />
  </group>
);

const StorageDrum: React.FC<{position: V3; t: number; index: number}> = ({position, t, index}) => (
  <group position={position}>
    <mesh><cylinderGeometry args={[0.58, 0.64, 1.25, 48, 1, false]} /><Metal color="#20213d" emissive={C.PULSAR} intensity={0.13} /></mesh>
    {[-0.48, 0, 0.48].map((y, i) => (
      <mesh key={i} position={[0, y, 0]}>
        <torusGeometry args={[0.61, 0.045, 10, 48]} />
        <meshStandardMaterial color="#b49bff" metalness={0.72} roughness={0.2} emissive={C.PULSAR} emissiveIntensity={0.35} />
      </mesh>
    ))}
    <mesh position={[0, 0.64, 0]}><cylinderGeometry args={[0.58, 0.58, 0.08, 48]} /><Metal color="#45446c" /></mesh>
    {[0, 1, 2, 3].map((i) => (
      <mesh key={i} position={[0, -0.34 + i * 0.21, 0.58]}>
        <boxGeometry args={[0.55, 0.045, 0.025]} /><meshBasicMaterial color={C.PULSAR} toneMapped={false} />
      </mesh>
    ))}
    <mesh position={[0, 0.77 + Math.sin(t * 1.4 + index) * 0.045, 0]}>
      <sphereGeometry args={[0.075, 18, 18]} /><meshBasicMaterial color={C.PULSAR} toneMapped={false} />
    </mesh>
  </group>
);

const BrokerNode: React.FC<{position: V3; t: number; index: number}> = ({position, t, index}) => (
  <group position={position}>
    <RoundedBox args={[1.28, 0.78, 0.68]} radius={0.12} smoothness={6}>
      <Metal color="#1c2540" emissive={C.PULSAR} intensity={0.18} />
    </RoundedBox>
    <RoundedBox args={[0.94, 0.48, 0.06]} radius={0.06} smoothness={4} position={[0, 0, 0.37]}>
      <meshPhysicalMaterial color="#0a1120" emissive={C.PULSAR} emissiveIntensity={0.38} roughness={0.16} />
    </RoundedBox>
    {[0, 1, 2].map((i) => (
      <mesh key={i} position={[-0.25 + i * 0.25, 0, 0.42]}>
        <sphereGeometry args={[0.055 + (i === index ? 0.012 : 0), 14, 14]} />
        <meshBasicMaterial color={C.PULSAR} toneMapped={false} />
      </mesh>
    ))}
    <mesh position={[0, 0.53 + Math.sin(t * 1.5 + index) * 0.035, 0]}>
      <torusGeometry args={[0.32, 0.018, 8, 40]} /><meshBasicMaterial color={C.PULSAR} toneMapped={false} />
    </mesh>
  </group>
);

const SqsChamber: React.FC<{t: number}> = ({t}) => {
  const p = clamp01((t - at('sqs', 3, 0.18)) / 2.35);
  const hidden = p > 0.24 && p < 0.72;
  const acked = p >= 0.9;
  const standardCue = t >= at('sqs', 1, 0) && t < at('sqs', 2, 0);
  const fifoCue = t >= at('sqs', 2, 0) && t < at('sqs', 3, 0);
  return (
    <group>
      <RoundedBox args={[5.6, 1.15, 1.2]} radius={0.18} smoothness={7} position={[-0.45, -0.48, 0]}>
        <Metal color="#182337" />
      </RoundedBox>
      <RoundedBox args={[5.28, 0.12, 0.86]} radius={0.06} smoothness={4} position={[-0.45, 0.14, 0.04]}>
        <meshPhysicalMaterial color="#30394a" metalness={0.82} roughness={0.22} />
      </RoundedBox>
      {Array.from({length: 5}, (_, i) => (
        <mesh key={i} position={[-2.25 + i * 0.9, 0.22, -0.52]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.12, 24]} /><meshStandardMaterial color="#7b8799" metalness={0.85} roughness={0.25} />
        </mesh>
      ))}
      {Array.from({length: 5}, (_, i) => {
        const isTarget = i === 2;
        const opacity = isTarget && hidden ? 0.12 : isTarget && acked ? 0 : 1;
        return <Packet key={i} position={[-2.2 + i * 0.88, 0.58, 0.1]} color={C.MID} scale={0.58} opacity={opacity} rotation={[0.12, 0.2 + i * 0.12, 0]} />;
      })}
      {standardCue && <Packet position={[0.92, 0.66, 0.62]} color={C.MID} scale={0.54} opacity={0.28} rotation={[0.08, 0.8, 0]} />}
      {fifoCue && (
        <group>
          {[0, 1].map((group) => (
            <group key={group} position={[-0.45, 0.28, group === 0 ? -0.34 : 0.36]}>
              <RoundedBox args={[4.5, 0.07, 0.12]} radius={0.035} smoothness={3}><Edge color={C.MID} opacity={0.82} /></RoundedBox>
              {[0, 1, 2].map((i) => <Packet key={i} position={[-1.35 + i * 1.28, 0.22, 0.02]} color={C.MID} scale={0.34} rotation={[0.04, 0.1, 0]} />)}
            </group>
          ))}
        </group>
      )}
      {hidden && (
        <mesh position={[-0.45, 0.65, 0.12]}>
          <torusGeometry args={[0.55, 0.035, 10, 48]} /><meshBasicMaterial color={C.MID} transparent opacity={0.8} toneMapped={false} />
        </mesh>
      )}
      <group position={[2.8, -0.15, 0.1]}>
        <Terminal position={[0.35, 0.05, 0]} color={C.MID} active={!hidden} />
      </group>
      <Plinth position={[-0.25, -1.25, 0]} width={6.2} depth={1.8} color={C.MID} />
    </group>
  );
};

const TrafficCrowd: React.FC<{t: number}> = ({t}) => (
  <group>
    {Array.from({length: 26}, (_, i) => {
      const x = -4.5 + (i % 7) * 1.45;
      const y = 2.55 - Math.floor(i / 7) * 0.68 + Math.sin(t * 1.2 + i) * 0.035;
      return (
        <group key={i} position={[x, y, -1.8]}>
          <mesh position={[0, 0.12, 0]}><sphereGeometry args={[0.12, 16, 16]} /><meshStandardMaterial color="#b7c6dc" metalness={0.22} roughness={0.34} /></mesh>
          <RoundedBox args={[0.22, 0.34, 0.12]} radius={0.055} smoothness={4} position={[0, -0.14, 0]}><Metal color="#34435b" /></RoundedBox>
          <mesh position={[0.12, -0.08, 0.08]}><boxGeometry args={[0.11, 0.16, 0.04]} /><meshBasicMaterial color={C.MID} toneMapped={false} /></mesh>
        </group>
      );
    })}
  </group>
);

const MiniKafka: React.FC = () => (
  <group>
    {[0, 1, 2].map((row) => (
      <group key={row} position={[0, 0.25 - row * 0.28, 0]}>
        <RoundedBox args={[1.48, 0.18, 0.58]} radius={0.05} smoothness={4}><Metal color="#14243a" /></RoundedBox>
        {[0, 1, 2, 3].map((i) => <RoundedBox key={i} args={[0.23, 0.12, 0.28]} radius={0.025} smoothness={3} position={[-0.48 + i * 0.32, 0.12, 0]}><Metal color="#244466" emissive={C.KAFKA} intensity={0.22} /></RoundedBox>)}
      </group>
    ))}
  </group>
);

const MiniSqs: React.FC = () => (
  <group>
    <RoundedBox args={[1.5, 0.78, 0.75]} radius={0.12} smoothness={5}><Metal color="#172337" /></RoundedBox>
    <RoundedBox args={[1.25, 0.08, 0.54]} radius={0.04} smoothness={3} position={[0, 0.43, 0]}><Edge color={C.MID} /></RoundedBox>
    {[-0.42, 0, 0.42].map((x, i) => <Packet key={i} position={[x, 0.08, 0.42]} color={C.MID} scale={0.34} />)}
  </group>
);

const ArenaLane: React.FC<{index: number; t: number}> = ({index, t}) => {
  const color = [C.KAFKA, C.PULSAR, C.MID][index];
  const x = [-2.85, 0, 2.85][index];
  return (
    <group position={[x, -0.05, 0]}>
      <RoundedBox args={[2.35, 0.2, 3.8]} radius={0.12} smoothness={6} rotation={[0.12, 0, 0]}>
        <Metal color="#111c2e" />
      </RoundedBox>
      <mesh position={[0, 0.13, 0]}><boxGeometry args={[2.18, 0.035, 3.55]} /><meshBasicMaterial color={color} toneMapped={false} /></mesh>
      {index === 0 && Array.from({length: 4}, (_, i) => (
        <RoundedBox key={i} args={[0.42, 0.38, 0.44]} radius={0.06} smoothness={4} position={[-0.62 + (i % 2) * 0.8, 0.42, -1.2 + Math.floor(i / 2) * 1.45]}><Metal color="#244466" emissive={C.KAFKA} intensity={0.15} /></RoundedBox>
      ))}
      {index === 1 && (
        <group position={[0, 0.45, 0]}>
          <BrokerNode position={[0, 0, -0.6]} t={t} index={0} />
          <StorageDrum position={[0, -1.1, 0.7]} t={t} index={0} />
        </group>
      )}
      {index === 2 && <group position={[0, 0.52, 0]}><MiniSqs /></group>}
      <mesh position={[0, 0.35, 1.68]}>
        <torusGeometry args={[0.26, 0.025, 8, 36]} /><meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
    </group>
  );
};

const World: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const id = phaseAt(t).id;
  const hook = id === 'hook';
  const why = id === 'why';
  const arena = id === 'arena';
  const kafka = id === 'kafka';
  const pulsar = id === 'pulsar';
  const sqs = id === 'sqs';
  const verdict = id === 'verdict';
  const showBackplate = id === 'keeper' || id === 'ask';
  return (
    <>
      <CameraRig />
      <fog attach="fog" args={['#0a1020', 14, 42]} />
      <Lights />
      <mesh position={[0, -2.55, -1.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[40, 40]} /><meshStandardMaterial color="#0b1423" metalness={0.28} roughness={0.48} />
      </mesh>
      {hook && (
        <>
          <TrafficCrowd t={t} />
          <ServerRack load={0.22 + 0.78 * beatProgress(t, 'hook')} damaged />
          {Array.from({length: 20}, (_, i) => {
            const row = Math.floor(i / 5);
            const col = i % 5;
            const cueIndex = i < 10 ? 0 : 1;
            const localIndex = i % 10;
            const start = at('hook', cueIndex, 0.12 + localIndex * 0.15);
            return <PacketFlight key={i} a={[-4.3 + col * 2.0, 2.7 - row * 0.35, -0.8]} b={[-0.35 + (i % 3) * 0.32, -0.12 + (i % 2) * 0.12, 0.9]} start={start} end={at('hook', cueIndex, 0.72 + localIndex * 0.15)} color={i % 5 === 0 ? C.HIGH : C.LOW} arc={0.28 + (i % 3) * 0.11} side={(i % 2 ? 1 : -1) * 0.12} scale={0.56} />;
          })}
        </>
      )}
      {why && (
        <>
          <group position={[-3.65, 0.05, 0]}><Terminal position={[0, 0, 0]} color={C.OK} /></group>
          <BrokerCore buffer={0.28 + 0.72 * beatProgress(t, 'why')} t={t} />
          {[-1.1, 0, 1.1].map((y, i) => <Consumer key={i} position={[3.35, y, 0]} color={[C.KAFKA, C.PULSAR, C.MID][i]} t={t} speed={0.9 + i * 0.4} />)}
          {Array.from({length: 9}, (_, i) => {
            const start = at('why', 0, 0.12 + i * 0.18);
            const end1 = at('why', 0, 0.65 + i * 0.18);
            const secondStart = at('why', 1, 0.12 + i * 0.18);
            const end2 = at('why', 1, 0.72 + i * 0.18);
            const lane = i % 3;
            return <React.Fragment key={i}><PacketFlight a={[-2.65, 0.25, 0.25]} b={[-1.1, 0.2, 0.7]} start={start} end={end1} color={C.ACCENT} scale={0.48} /><PacketFlight a={[1.2, 0.2, 0.72]} b={[3.05, [-1.1, 0, 1.1][lane], 0.45]} start={secondStart} end={end2} color={[C.KAFKA, C.PULSAR, C.MID][lane]} scale={0.48} side={0.12 * (lane - 1)} /></React.Fragment>;
          })}
        </>
      )}
      {arena && (
        <>
          <PacketFlight a={[0, 2.2, 1.0]} b={[0, 1.2, 0.3]} start={at('arena', 0, 0.25)} end={at('arena', 0, 0.78)} color={C.ACCENT} scale={0.95} />
          {[0, 1, 2].map((i) => <ArenaLane key={i} index={i} t={t} />)}
          {[0, 1, 2].map((i) => <PacketFlight key={i} a={[0, 1.15, 0.35]} b={[[ -2.85, 0.4, 0.6], [0, 0.4, 0.6], [2.85, 0.4, 0.6]][i] as V3} start={at('arena', 0, 1.18 + i * 0.18)} end={at('arena', 0, 1.78 + i * 0.18)} color={[C.KAFKA, C.PULSAR, C.MID][i]} scale={0.62} side={i - 1} />)}
        </>
      )}
      {kafka && (
        <>
          <LogRail t={t} />
          {Array.from({length: 8}, (_, i) => <PacketFlight key={i} a={[-3.1 + i * 0.15, 1.9, 1.3]} b={[-2.65 + i * 0.76, 0.92 - (i % 3) * 0.88, 0.45]} start={at('kafka', 1, 0.2 + i * 0.25)} end={at('kafka', 1, 0.62 + i * 0.25)} color={C.LOW} scale={0.5} side={i % 2 ? 0.16 : -0.16} />)}
          {beatProgress(t, 'kafka') > 0.68 && <PacketFlight a={[2.8, 0.88, 1.05]} b={[-2.8, 0.88, 1.05]} start={at('kafka', 2, 0.35)} end={at('kafka', 2, 1.9)} color={C.ACCENT} scale={0.72} arc={0.22} />}
        </>
      )}
      {pulsar && (
        <>
          {[-2.25, 0, 2.25].map((x, i) => <BrokerNode key={i} position={[x, 1.18, 0.1]} t={t} index={i} />)}
          {[-2.25, 0, 2.25].map((x, i) => <StorageDrum key={i} position={[x, -1.08, 0.15]} t={t} index={i} />)}
          {[-2.25, 0, 2.25].map((x, i) => <PacketFlight key={i} a={[x, 0.72, 0.55]} b={[x, -0.45, 0.55]} start={at('pulsar', 1, 0.2 + i * 0.35)} end={at('pulsar', 1, 0.82 + i * 0.35)} color={C.VIOLET} scale={0.58} arc={0.12} />)}
          <Plinth position={[0, -2.0, 0]} width={7.4} depth={1.8} color={C.VIOLET} />
        </>
      )}
      {sqs && (
        <>
          <SqsChamber t={t} />
          <PacketFlight a={[-4.1, 2.0, 0.4]} b={[-2.5, 0.7, 0.4]} start={at('sqs', 3, 0.25)} end={at('sqs', 3, 0.9)} color={C.MID} scale={0.65} />
          <PacketFlight a={[-0.45, 0.65, 0.3]} b={[2.5, 0.2, 0.3]} start={at('sqs', 3, 1.45)} end={at('sqs', 3, 2.55)} color={C.OK} scale={0.6} />
        </>
      )}
      {verdict && (
        <>
          {[-2.8, 0, 2.8].map((x, i) => (
            <group key={i} position={[x, 0, 0]}>
              <Plinth position={[0, -1.62, 0]} width={2.25} depth={2.0} color={[C.KAFKA, C.PULSAR, C.MID][i]} />
              {i === 0 ? <group position={[0, 0.45, 0]}><MiniKafka /></group> : i === 1 ? <group position={[0, 0.35, 0]} scale={0.7}><BrokerNode position={[0, 0.3, 0]} t={t} index={1} /><StorageDrum position={[0, -0.9, 0]} t={t} index={1} /></group> : <group position={[0, 0.4, 0]}><MiniSqs /></group>}
            </group>
          ))}
        </>
      )}
      {showBackplate && (
        <group position={[0, 0, -1.8]}>
          {[-3, 0, 3].map((x, i) => <mesh key={i} position={[x, -0.2, 0]}><cylinderGeometry args={[0.65, 0.82, 0.28, 48]} /><meshStandardMaterial color="#1a2940" metalness={0.8} roughness={0.24} /></mesh>)}
        </group>
      )}
    </>
  );
};

// ---------------------------------------------------------------------------
// Screen-space layout: topic/title, 3D stage, subtitles and UI safe area never
// share the same vertical band. The 3D stage is physically clipped to its zone.
// ---------------------------------------------------------------------------
const TopicHeader: React.FC = () => (
  <div style={{position: 'absolute', top: 90, left: 40, right: 40, display: 'flex', justifyContent: 'center', zIndex: 5}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 14, border: `1px solid ${C.LINE}`, borderRadius: 40, background: 'rgba(20,28,48,.92)', padding: '10px 24px', boxShadow: '0 12px 38px rgba(0,0,0,.28)'}}>
      <span style={{fontFamily: MONO, color: C.BG, background: C.ACCENT, borderRadius: 28, padding: '7px 15px', fontSize: 21, fontWeight: 800}}>TOPIC</span>
      <span style={{fontFamily: SANS, color: C.INK, fontSize: 34, fontWeight: 800, letterSpacing: 0.2, whiteSpace: 'nowrap'}}>{TOPIC}</span>
    </div>
  </div>
);

const SceneLabel: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const beat = phaseAt(frame / fps);
  const title: Record<string, string> = {
    hook: 'YOUR DATABASE IS DROWNING',
    why: 'PUT A BUFFER IN THE MIDDLE',
    arena: 'ONE EVENT. THREE DESIGNS.',
    kafka: 'KAFKA: APPEND. RETAIN. REPLAY.',
    pulsar: 'PULSAR: BROKER ≠ STORAGE',
    sqs: 'SQS: RECEIVE. HIDE. ACKNOWLEDGE.',
    verdict: 'NO UNIVERSAL WINNER',
    keeper: 'THE ARCHITECTURE CHEAT SHEET',
    ask: 'WHAT DOES YOUR TEAM USE?',
  };
  const desc: Record<string, string> = {
    hook: 'Sale-day traffic overwhelms one database',
    why: 'Producers and consumers stop depending on each other',
    arena: 'The same order event takes three different paths',
    kafka: 'A retained log lets consumers move by offset',
    pulsar: 'Brokers dispatch; BookKeeper stores the data',
    sqs: 'Visibility timeout is not message deletion',
    verdict: 'Pick for the workload and operating model',
    keeper: 'Save this before your next system-design review',
    ask: 'Which one is running in your stack?',
  };
  return (
    <div style={{position: 'absolute', left: 48, right: 48, top: 218, textAlign: 'center', zIndex: 5}}>
      <div style={{fontFamily: MONO, color: C.ACCENT, fontSize: 20, letterSpacing: 3, marginBottom: 10}}>BACKEND SYSTEMS / FIELD GUIDE</div>
      <div style={{fontFamily: SANS, color: C.INK, fontSize: 43, lineHeight: 1.03, fontWeight: 800, textShadow: '0 4px 18px rgba(0,0,0,.75)'}}>{title[beat.id]}</div>
      <div style={{fontFamily: SANS, color: C.MUTED, fontSize: 25, lineHeight: 1.15, marginTop: 12}}>{desc[beat.id]}</div>
    </div>
  );
};

const CaptionTrack: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const cue = cues.find((c) => t >= c.start && t < c.end);
  if (!cue) return null;
  const enter = spring({frame: frame - cue.start * fps, fps, config: {damping: 17, stiffness: 110}});
  const opacity = interpolate(t, [cue.end - 0.14, cue.end], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 68, right: 68, top: 1160, height: 300, display: 'flex', alignContent: 'center', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', gap: '7px 24px', textAlign: 'center', fontFamily: SANS, fontSize: 58, lineHeight: 1.12, fontWeight: 800, color: C.INK, textShadow: '0 5px 18px rgba(0,0,0,.95)', opacity, transform: `translateY(${(1 - enter) * 22}px)`}}>
      {cue.words.map((w, i) => {
        const active = t >= w.t0 && t < w.t1;
        const past = t >= w.t1;
        return <span key={i} style={{display: 'inline-block', color: w.hl ? cue.accent : C.INK, opacity: past || active ? 1 : 0.52, transform: active ? 'scale(1.08)' : 'scale(1)'}}>{w.text}</span>;
      })}
    </div>
  );
};

const FooterShade: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: 'linear-gradient(180deg, rgba(7,11,24,.16) 0%, transparent 19%, transparent 57%, rgba(7,11,24,.86) 76%, #070b18 100%)'}} />
);

const ScoreboardCard: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (phaseAt(t).id !== 'verdict') return null;
  const activeCue = cues.find((cue) => cue.beat === 'verdict' && t >= cue.start && t < cue.end);
  const activeIndex = activeCue?.cueIndex ?? 0;
  const rows: [string, string, string][] = [
    ['KAFKA', 'EVENT LOG + REPLAY', C.KAFKA],
    ['PULSAR', 'FLEXIBLE MESSAGING', C.PULSAR],
    ['SQS', 'MANAGED AWS QUEUE', C.MID],
  ];
  return (
    <div style={{position: 'absolute', left: 120, right: 120, top: 405, padding: '28px 34px', borderRadius: 30, border: `1px solid ${C.LINE}`, background: 'rgba(10,17,31,.97)', boxShadow: '0 28px 88px rgba(0,0,0,.58)', zIndex: 7}}>
      <div style={{fontFamily: MONO, color: C.MUTED, fontSize: 19, letterSpacing: 2, marginBottom: 14}}>FIT BY WORKLOAD</div>
      {rows.map(([name, detail, color], i) => {
        const lit = activeIndex >= i + 1;
        const p = spring({frame: frame - at('verdict', i, 0) * fps, fps, config: {damping: 18, stiffness: 105}});
        return (
          <div key={name} style={{display: 'flex', alignItems: 'center', gap: 18, padding: '18px 14px', marginTop: i === 0 ? 0 : 8, borderRadius: 18, background: lit ? 'rgba(255,255,255,.055)' : 'rgba(255,255,255,.015)', border: `1px solid ${lit ? color : C.LINE}`, opacity: lit ? p : 0.46}}>
            <div style={{width: 11, height: 54, borderRadius: 8, background: color, boxShadow: lit ? `0 0 20px ${color}` : 'none'}} />
            <div style={{flex: 1}}>
              <div style={{fontFamily: MONO, color, fontSize: 23, fontWeight: 800, letterSpacing: 1.5}}>{name}</div>
              <div style={{fontFamily: SANS, color: C.INK, fontSize: 27, fontWeight: 700, marginTop: 4}}>{detail}</div>
            </div>
            <div style={{fontFamily: MONO, color: lit ? color : C.MUTED, fontSize: 19, fontWeight: 700}}>{lit ? 'MATCH' : '—'}</div>
          </div>
        );
      })}
    </div>
  );
};

const DecisionCard: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (phaseAt(t).id !== 'keeper') return null;
  const p = spring({frame: frame - at('keeper', 0, 0) * fps, fps, config: {damping: 18, stiffness: 88}});
  return (
    <div style={{position: 'absolute', left: 92, right: 92, top: 440, padding: '34px 38px', borderRadius: 32, border: `1px solid ${C.LINE}`, background: 'rgba(10,17,31,.97)', boxShadow: '0 30px 100px rgba(0,0,0,.6)', opacity: p, transform: `translateY(${(1 - p) * 28}px)`, zIndex: 7}}>
      {[
        ['KAFKA', 'Retained event log · replay by offset', C.KAFKA],
        ['PULSAR', 'Messaging + streaming · split storage', C.PULSAR],
        ['AMAZON SQS', 'Managed queue · AWS-native workloads', C.MID],
      ].map(([name, detail, color], i) => (
        <div key={String(name)} style={{display: 'flex', alignItems: 'center', gap: 22, padding: '22px 0', borderBottom: i === 2 ? 'none' : `1px solid ${C.LINE}`}}>
          <div style={{width: 13, height: 68, borderRadius: 10, background: String(color), boxShadow: `0 0 22px ${String(color)}`}} />
          <div>
            <div style={{fontFamily: MONO, color: String(color), fontSize: 25, fontWeight: 700, letterSpacing: 2}}>{String(name)}</div>
            <div style={{fontFamily: SANS, color: C.INK, fontSize: 29, fontWeight: 600, marginTop: 7}}>{String(detail)}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

const AskCard: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (phaseAt(t).id !== 'ask') return null;
  const p = spring({frame: frame - at('ask', 0, 0) * fps, fps, config: {damping: 16, stiffness: 100}});
  return (
    <div style={{position: 'absolute', left: 95, right: 95, top: 510, textAlign: 'center', zIndex: 7, opacity: p, transform: `translateY(${(1 - p) * 24}px)`}}>
      <div style={{display: 'flex', justifyContent: 'center', gap: 16}}>
        {[
          ['KAFKA', C.KAFKA], ['PULSAR', C.PULSAR], ['SQS', C.MID],
        ].map(([label, color]) => <div key={String(label)} style={{border: `2px solid ${String(color)}`, background: 'rgba(20,28,48,.96)', color: String(color), borderRadius: 24, padding: '18px 25px', fontFamily: MONO, fontWeight: 800, fontSize: 27, boxShadow: `0 12px 36px rgba(0,0,0,.35)`}}>{String(label)}</div>)}
      </div>
      <div style={{marginTop: 56, display: 'inline-block', border: `1px solid ${C.ACCENT}`, borderRadius: 22, padding: '17px 25px', background: 'rgba(20,28,48,.94)', color: C.ACCENT, fontFamily: MONO, fontSize: 22, letterSpacing: 1}}>NEXT: RABBITMQ VS KAFKA</div>
    </div>
  );
};

export const Journey: React.FC = () => (
  <FontGate>
    <AbsoluteFill style={{background: `radial-gradient(120% 70% at 50% 28%, #102b3a 0%, ${C.BG} 48%, ${C.BG2} 100%)`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 360, height: 760, overflow: 'hidden'}}>
        <ThreeCanvas width={1080} height={760} camera={{fov: 38, near: 0.1, far: 100, position: [0, 0, 13]}}>
          <World />
        </ThreeCanvas>
      </div>
      <FooterShade />
      <TopicHeader />
      <SceneLabel />
      <ScoreboardCard />
      <DecisionCard />
      <AskCard />
      <CaptionTrack />
    </AbsoluteFill>
  </FontGate>
);
