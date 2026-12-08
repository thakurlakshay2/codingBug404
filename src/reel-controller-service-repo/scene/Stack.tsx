import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {noise3D} from '@remotion/noise';
import {C, bs, clamp01} from '../timeline';
import {MONO} from '../fonts';
import {POS, V3} from '../camera';
import {Glow, Label, reveal} from './gfx';
import {BURSTS, CALLOUTS, EV, PULSES, SD, SH, SW, Slab, cs, monoTagOp, towerYs} from './flights';

const tint = (hex: string) => new THREE.Color(hex);

export const Lights: React.FC = () => (
  <>
    <ambientLight intensity={0.9} />
    <directionalLight position={[4, 8, 6]} intensity={2.2} />
    <pointLight position={[3, 3, 5]} intensity={60} distance={20} color={C.LOW} />
    <pointLight position={[-3, -2, 5]} intensity={60} distance={20} color={C.VIOLET} />
  </>
);

// ---------------------------------------------------------------- text on the front of a slab
const slabTexCache = new Map<string, THREE.CanvasTexture>();
function slabTex(text: string, color: string) {
  const key = text + '|' + color;
  const hit = slabTexCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 180;
  const g = c.getContext('2d')!;
  let size = 112;
  g.font = `700 ${size}px ${MONO}`;
  while (g.measureText(text).width > 960 && size > 40) {
    size -= 6;
    g.font = `700 ${size}px ${MONO}`;
  }
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  // white letters with a dark outline stay readable on every slab colour
  g.lineJoin = 'round';
  g.lineWidth = 16;
  g.strokeStyle = '#0b1224';
  g.strokeText(text, 512, 96);
  g.fillStyle = '#ffffff';
  g.fillText(text, 512, 96);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  slabTexCache.set(key, tex);
  return tex;
}

const pulseAmt = (slab: Slab, t: number) => {
  let a = 0;
  for (const p of PULSES) {
    if (p.slab !== slab) continue;
    const q = (t - p.at) / 0.8;
    if (q > 0 && q < 1) a = Math.max(a, Math.sin(Math.PI * q));
  }
  return a;
};

const SlabView: React.FC<{
  y: number;
  accent: string;
  text: string;
  color: THREE.Color;
  intensity: number;
  pulse: number;
  dim: number;
  ghost?: number;
  shake: V3;
  scale: number;
  edges: THREE.BufferGeometry;
}> = ({y, accent, text, color, intensity, pulse, dim, ghost = 0, shake, scale, edges}) => (
  <SlabBody y={y} accent={accent} text={text} color={color} intensity={intensity} pulse={pulse} dim={dim} ghost={ghost} shake={shake} scale={scale} edges={edges} />
);

const SlabBody: React.FC<{
  y: number;
  accent: string;
  text: string;
  color: THREE.Color;
  intensity: number;
  pulse: number;
  dim: number;
  ghost: number;
  shake: V3;
  scale: number;
  edges: THREE.BufferGeometry;
}> = ({y, accent, text, color, intensity, pulse, dim, ghost, shake, scale, edges}) => (
  <group position={[shake[0], y + shake[1], shake[2]]} scale={scale * (1 + 0.05 * pulse)}>
    <mesh>
      <boxGeometry args={[SW, SH, SD]} />
      <meshStandardMaterial
        color="#1a2543"
        metalness={0.6}
        roughness={0.35}
        emissive={color}
        emissiveIntensity={intensity * (1 - 0.8 * dim) + 0.55 * pulse}
        transparent
        opacity={(1 - 0.55 * dim) * (1 - ghost)}
      />
    </mesh>
    <lineSegments geometry={edges}>
      <lineBasicMaterial color={color} transparent opacity={(1 - 0.6 * dim) * (1 - ghost)} toneMapped={false} />
    </lineSegments>
    <mesh position={[0, 0, SD / 2 + 0.01]}>
      <planeGeometry args={[SW - 0.1, 0.5]} />
      <meshBasicMaterial map={slabTex(text, accent)} transparent opacity={(1 - 0.5 * dim) * (1 - ghost)} toneMapped={false} />
    </mesh>
    <Glow pos={[0, 0, -0.5]} color={'#' + color.getHexString()} size={4.2} opacity={(0.35 + 0.4 * pulse) * (1 - dim) * (1 - ghost)} />
  </group>
);

const Pipe: React.FC<{y0: number; y1: number; color: string; op: number}> = ({y0, y1, color, op}) => {
  if (op <= 0.01) return null;
  const len = Math.abs(y1 - y0);
  return (
    <group position={[0, (y0 + y1) / 2, 0]}>
      <mesh>
        <cylinderGeometry args={[0.05, 0.05, len, 10]} />
        <meshBasicMaterial color={color} transparent opacity={0.8 * op} toneMapped={false} />
      </mesh>
      <Glow pos={[0, 0, 0]} color={color} size={len * 1.1 + 0.3} opacity={0.25 * op} />
    </group>
  );
};

// ---------------------------------------------------------------- the whole tower
export const Tower: React.FC<{k: number}> = ({k}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(SW, SH, SD)), []);
  const shellEdges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(3.5, 2.35, 1.95)), []);
  const mockEdges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(1.2, 0.7, 0.9)), []);

  const intro = reveal(frame, 0.05, fps);
  const sp = reveal(frame, EV.split, fps); // springy 0 -> 1 (overshoots a little)
  const spC = clamp01(sp);
  // slab heights come from one shared function, so the label keep-out uses exactly the same numbers
  const {ctrl: ctrlY, svc: svcY, repo: repoY} = towerYs(t, fps);

  // stress, power-down and shake of the giant class
  const ramp = clamp01((t - EV.stress0) / (EV.crash - EV.stress0));
  const jolt = t >= EV.crash && t < EV.crash + 0.35 ? 0.25 * (1 - (t - EV.crash) / 0.35) : 0;
  const amp = t < EV.crash ? (t >= EV.stress0 ? 0.015 + 0.09 * ramp : 0) : jolt;
  const shake: V3 = amp > 0 ? [noise3D('shx', t * 18, 0, 0) * amp, noise3D('shy', t * 18, 1, 0) * amp, 0] : [0, 0, 0];
  const messCol = t < EV.crash ? tint(C.MID).lerp(tint(C.HIGH), ramp) : tint('#4a1a26');
  const intensity = t < EV.crash ? 0.35 + 0.5 * ramp : t < EV.split ? 0.1 : 0.1 + 0.45 * spC;
  const colorFor = (accent: string) => messCol.clone().lerp(tint(accent), clamp01(spC * 1.4));

  const real = t >= EV.split + 0.25;
  // the rule line inside the giant class shows the limit, and changes when the new limit lands
  const limitText = t >= cs('break', 0) + 2.3 ? 'limit: 50/day' : t >= cs('mess', 2) + 0.3 ? 'limit: 5/day' : 'rules';
  // the finished controller fades back while the camera looks at the repository
  const ctrlDim = 0.85 * clamp01((t - bs('repo')) / 0.5) * (1 - clamp01((t - bs('win')) / 0.5));
  const dim = clamp01((t - EV.dimStart) / 0.5) * (1 - clamp01((t - EV.dimEnd) / 0.5));

  // shell around the one giant class
  const shellOp = (1 - clamp01((t - EV.split) / 0.35)) * clamp01(intro);
  const shellScale = 1 + 0.5 * clamp01((t - EV.split) / 0.5);
  const shellCol = t < EV.crash ? tint(C.MID).lerp(tint(C.HIGH), ramp) : tint('#6a2a3a');

  // the hook title already says OrderController, so the tag appears from step 1
  const monoLabelOp = monoTagOp(t);

  // database
  const dbIn = reveal(frame, EV.dbShow, fps);
  const swapT = (t - EV.dbSwap) / 0.6;
  const swapScale = swapT > 0 && swapT < 1 ? 1 - 0.35 * Math.sin(Math.PI * swapT) : 1;

  // mock for the test
  const mkIn = reveal(frame, EV.mockShow, fps) * (1 - clamp01((t - (EV.outro0 - 0.2)) / 0.4));

  const pipeOp = clamp01((t - EV.split - 0.3) / 0.5);
  const dbPipeOp = clamp01((t - EV.dbShow - 0.2) / 0.5) * (1 - 0.6 * dim);

  const calloutY = (where: 'svc' | 'repo') => (where === 'svc' ? svcY - 0.56 : POS.repo[1] - 0.56);

  return (
    <group>
      {/* the giant class and, later, the three layers */}
      <SlabView y={ctrlY} accent={C.LOW} text={real ? 'OrderController' : 'http'} color={colorFor(C.LOW)} intensity={intensity} pulse={pulseAmt('ctrl', t)} dim={0} ghost={ctrlDim} shake={shake} scale={intro} edges={edges} />
      <SlabView y={svcY} accent={C.MID} text={real ? 'OrderService' : limitText} color={colorFor(C.MID)} intensity={intensity} pulse={pulseAmt('svc', t)} dim={0} shake={shake} scale={intro} edges={edges} />
      <SlabView y={repoY} accent={C.OK} text={real ? 'OrderRepository' : 'sql'} color={colorFor(C.OK)} intensity={intensity} pulse={pulseAmt('repo', t)} dim={dim} shake={shake} scale={intro} edges={edges} />

      {shellOp > 0.01 ? (
        <group position={[shake[0], svcY + shake[1], 0]} scale={shellScale}>
          <mesh>
            <boxGeometry args={[3.5, 2.35, 1.95]} />
            <meshBasicMaterial color={shellCol} transparent opacity={0.07 * shellOp} depthWrite={false} toneMapped={false} />
          </mesh>
          <lineSegments geometry={shellEdges}>
            <lineBasicMaterial color={shellCol} transparent opacity={0.85 * shellOp} toneMapped={false} />
          </lineSegments>
        </group>
      ) : null}

      <Label text="OrderController" color={t < EV.stress0 ? C.MID : C.HIGH} pos={[0, svcY + 1.2 + 0.25 * k, 0]} k={k} opacity={monoLabelOp} h={0.4} />

      {/* pipes between the layers */}
      <Pipe y0={ctrlY - SH / 2} y1={svcY + SH / 2} color={C.LOW} op={pipeOp * (1 - 0.8 * ctrlDim)} />
      <Pipe y0={svcY - SH / 2} y1={repoY + SH / 2} color={C.MID} op={pipeOp} />
      <Pipe y0={repoY - SH / 2} y1={POS.db[1] + 0.45} color={C.OK} op={dbPipeOp} />

      {/* database */}
      <group position={POS.db} scale={dbIn * swapScale}>
        <mesh>
          <cylinderGeometry args={[0.9, 0.9, 0.9, 28]} />
          <meshStandardMaterial color="#1a2543" metalness={0.6} roughness={0.35} emissive={C.VIOLET} emissiveIntensity={0.35 * (1 - 0.8 * dim)} transparent opacity={1 - 0.55 * dim} />
        </mesh>
        {[0.45, 0, -0.45].map((y, i) => (
          <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.9, 0.03, 8, 48]} />
            <meshBasicMaterial color={C.VIOLET} transparent opacity={1 - 0.6 * dim} toneMapped={false} />
          </mesh>
        ))}
        <Glow pos={[0, 0, -0.4]} color={C.VIOLET} size={4} opacity={0.5 * (1 - dim)} />
      </group>
      <Label text={t < EV.dbSwap + 0.3 ? 'DATABASE A' : 'DATABASE B'} color={C.VIOLET} pos={[0, POS.db[1] - 0.45 - 0.25 * k, 0.5]} k={k} opacity={clamp01(dbIn * 1.4) * (1 - dim) * (1 - clamp01((t - (EV.outro0 - 0.3)) / 0.4))} h={0.34} />

      {/* mock used in the test */}
      <group position={POS.mock} scale={mkIn}>
        <lineSegments geometry={mockEdges}>
          <lineBasicMaterial color={C.OK} toneMapped={false} />
        </lineSegments>
        <mesh>
          <boxGeometry args={[1.2, 0.7, 0.9]} />
          <meshBasicMaterial color={C.OK} transparent opacity={0.12} depthWrite={false} toneMapped={false} />
        </mesh>
        <Glow pos={[0, 0, 0]} color={C.OK} size={2.6} opacity={0.4} />
      </group>
      <Label text="MOCK" color={C.OK} pos={[POS.mock[0], POS.mock[1] - 0.35 - 0.3 - 0.05 * k, 0.5]} k={k} opacity={clamp01(mkIn)} h={0.32} />

      {/* timed callouts, always below their object */}
      {CALLOUTS.map((c, i) => {
        const o = clamp01((t - c.from) / 0.25) * (1 - clamp01((t - (c.to - 0.25)) / 0.25));
        return <Label key={i} text={c.text} color={c.color} pos={[0, calloutY(c.where), 0.9]} k={k} opacity={o} h={0.3} />;
      })}
    </group>
  );
};

// ---------------------------------------------------------------- expanding rings
export const Bursts: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  return (
    <>
      {BURSTS.map((sh, i) => {
        const p = (t - sh.at) / 1.4;
        if (p <= 0 || p >= 1) return null;
        const r = interpolate(p, [0, 1], [0.8, sh.max], {easing: Easing.out(Easing.cubic)});
        const pos = POS[sh.pos];
        return (
          <group key={i} position={[pos[0], pos[1], pos[2] + 0.4]}>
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
