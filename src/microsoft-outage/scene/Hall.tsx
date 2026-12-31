// The server hall: instanced racks whose state is a pure function of time.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {useThree} from '@react-three/fiber';
import {camAt, HERO} from '../cam';
import {clamp01, ev} from '../timeline';

const COLS = 11, ROWS = 17, N = COLS * ROWS;
const hash = (i: number) => { const x = Math.sin(i * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x); };
const RACKS = Array.from({length: N}, (_, i) => {
  const c = i % COLS, r = Math.floor(i / COLS);
  return {x: (c - (COLS - 1) / 2) * 1.3, z: 5 - r * 1.25, hit: hash(i) < 0.68, rank: hash(i + 500), r};
});
const GREEN = new THREE.Color('#2fe39a'), RED = new THREE.Color('#ff3355'), DIM = new THREE.Color('#1b2440'), VIO = new THREE.Color('#b49bff'), AMB = new THREE.Color('#ffc24a');

export function rackState(i: number, t: number): {col: THREE.Color; glow: number} {
  const k = RACKS[i];
  let col = GREEN, glow = 0.8 + 0.2 * Math.sin(t * 3 + k.rank * 20);
  const first = ev('down.first').t;
  const wave = ev('wave.dark').t;
  // cold open: the hall is already failing, then we rewind to "before"
  if (t < ev('cam.swoop').t && k.hit && t > ev('crack').t + Math.hypot(k.x, k.z + 4) * 0.07) { col = RED; }
  if (t >= first && t < ev('cam.follow').t && k.hit && k.rank < 0.2 && t > first + k.rank * 3) col = RED;
  if (t >= wave && k.hit && t > wave + (5 - k.z) * 0.06) {
    col = RED; glow = 0.35 + 0.65 * Math.max(0, Math.sin(t * 4 - k.z));
    // recovery: a few by hand (7% then a third), then nearly all, then every one
    const fix = ev('fix.hand').t, green = ev('green.wave').t;
    let done = 0;
    if (t > fix) done = 0.07 * clamp01((t - fix) / 1.2);
    if (t > green) done = 0.07 + 0.93 * clamp01((t - green) / 2.8);
    if (k.rank < done) { col = GREEN; glow = 1; }
  }
  // staged rollout in the outro: one small batch of rows at a time
  [1, 2, 3].forEach((n) => { const e = ev(`batch.${n}`); if (t > e.t && t < e.t + 0.9 && k.r >= (n - 1) * 3 + 1 && k.r < n * 3 + 1) col = VIO; });
  return {col, glow};
}

export const Hall: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const {camera} = useThree();
  const body = useRef<THREE.InstancedMesh>(null), led = useRef<THREE.InstancedMesh>(null), top = useRef<THREE.InstancedMesh>(null), halo = useRef<THREE.InstancedMesh>(null);
  const glowTex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d')!;
    const gr = g.createRadialGradient(64, 64, 2, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);

  useLayoutEffect(() => {
    const {p, l} = camAt(t);
    camera.position.set(...p);
    camera.lookAt(...l);
    camera.updateMatrixWorld();
    const o = new THREE.Object3D(), c = new THREE.Color();
    const dive = clamp01((t - ev('cam.dive').t) / 1.0) * (1 - clamp01((t - ev('cam.rise').t) / 0.8));
    RACKS.forEach((k, i) => {
      const s = rackState(i, t);
      // clear space around the opened server during the close-up
      const near = Math.abs(k.x - HERO[0]) < 2 && k.z > HERO[2] - 1.6 ? 1 - dive : 1;
      const h = 1.3 * Math.max(0.02, near);
      o.rotation.set(0, 0, 0);
      o.position.set(k.x, h / 2, k.z); o.scale.set(0.85 * near + 0.001, h, 0.7 * near + 0.001); o.updateMatrix(); body.current!.setMatrixAt(i, o.matrix);
      o.position.set(k.x, h + 0.02, k.z); o.scale.set(0.7 * near + 0.001, 0.04, 0.55 * near + 0.001); o.updateMatrix(); top.current!.setMatrixAt(i, o.matrix);
      top.current!.setColorAt(i, c.copy(s.col).multiplyScalar(0.55 * s.glow));
      for (let j = 0; j < 3; j++) {
        o.position.set(k.x, h * (0.3 + j * 0.23), k.z + 0.36 * near); o.scale.set(0.66 * near * (0.5 + hash(i * 3 + j) * 0.5) + 0.001, 0.055, 0.02); o.updateMatrix(); led.current!.setMatrixAt(i * 3 + j, o.matrix);
        led.current!.setColorAt(i * 3 + j, c.copy(s.col).multiplyScalar(s.glow));
      }
      o.position.set(k.x, 0.015, k.z); o.rotation.set(-Math.PI / 2, 0, 0); o.scale.set(2.1 * near + 0.001, 2.1 * near + 0.001, 1); o.updateMatrix(); halo.current!.setMatrixAt(i, o.matrix);
      halo.current!.setColorAt(i, c.copy(s.col).multiplyScalar(0.32 * s.glow));
    });
    for (const m of [body.current!, led.current!, top.current!, halo.current!]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  });

  // scan wall
  const ss = ev('scan.start').t, se = ev('scan.stop').t;
  const scanZ = -15 + clamp01((t - ss) / 7) * 20;
  const scanA = clamp01((t - ss) / 0.4) * (1 - clamp01((t - se) / 0.8)) * (1 - 0.85 * clamp01((t - ev('cam.dive').t) / 0.6) * (1 - clamp01((t - ev('cam.rise').t) / 0.6)));
  // the opened server, its agent and the sleeping bug
  const hero = clamp01((t - ev('cam.dive').t + 0.3) / 0.6) * (1 - clamp01((t - ev('cam.rise').t) / 0.6));
  const wake = clamp01((t - ev('bug.wake').t) / 0.5);
  const dead = clamp01((t - ev('wave.dark').t) / 0.4);
  const beat = 1 + 0.16 * Math.max(0, Math.sin(t * 7)) * (1 - dead);
  const bugOn = t > ev('bug.wake').t - 0.9 && t < ev('cam.rise').t + 0.5;
  const ring = (t - ev('crack').t) / 1.4;

  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[6, 12, 8]} intensity={1.5} color="#9fc0ff" />
      <pointLight position={[0, 6, -8]} intensity={60} color="#4a63ff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -5]}><planeGeometry args={[80, 80]} /><meshStandardMaterial color="#080d1c" roughness={0.6} metalness={0.4} /></mesh>
      <gridHelper args={[80, 62, '#22305c', '#131c38']} position={[0, 0, -5]} />
      <instancedMesh ref={body} args={[undefined, undefined, N]} frustumCulled={false}><boxGeometry /><meshStandardMaterial color="#1c2644" roughness={0.45} metalness={0.55} /></instancedMesh>
      <instancedMesh ref={top} args={[undefined, undefined, N]} frustumCulled={false}><boxGeometry /><meshBasicMaterial toneMapped={false} /></instancedMesh>
      <instancedMesh ref={led} args={[undefined, undefined, N * 3]} frustumCulled={false}><boxGeometry /><meshBasicMaterial toneMapped={false} /></instancedMesh>
      <instancedMesh ref={halo} args={[undefined, undefined, N]} frustumCulled={false}><planeGeometry /><meshBasicMaterial map={glowTex} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></instancedMesh>
      {scanA > 0.01 && (
        <group position={[0, 0, scanZ]}>
          <mesh position={[0, 1.4, 0]}><planeGeometry args={[15.5, 2.8]} /><meshBasicMaterial color={VIO} transparent opacity={0.22 * scanA} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
          {[0.05, 2.8].map((y) => <mesh key={y} position={[0, y, 0]}><boxGeometry args={[15.5, 0.07, 0.07]} /><meshBasicMaterial color={VIO} transparent opacity={scanA} toneMapped={false} /></mesh>)}
        </group>
      )}
      {hero > 0.01 && (
        <group position={HERO} scale={hero}>
          <mesh><boxGeometry args={[1.5, 1.9, 0.9]} /><meshBasicMaterial color="#4a63ff" wireframe transparent opacity={0.35} /></mesh>
          {[-0.62, 0.62].map((y) => <mesh key={y} position={[0, y, 0]}><boxGeometry args={[1.3, 0.16, 0.7]} /><meshStandardMaterial color="#2a3864" metalness={0.6} roughness={0.35} /></mesh>)}
          <mesh position={[0, 0.12, 0]} scale={beat * (1 - 0.35 * dead)} rotation={[t * 0.7, t, 0]}><icosahedronGeometry args={[0.2, 1]} /><meshStandardMaterial color={dead > 0.5 ? DIM : GREEN} emissive={dead > 0.5 ? DIM : GREEN} emissiveIntensity={0.35} flatShading /></mesh>
          {[0, 1].map((n) => <mesh key={n} position={[0, 0.12, 0]} rotation={[1.2 + n * 0.9, t * (n ? -0.9 : 0.7), 0]}><torusGeometry args={[0.34 + n * 0.08, 0.008, 8, 60]} /><meshBasicMaterial color={dead > 0.5 ? DIM : GREEN} toneMapped={false} /></mesh>)}
          {Array.from({length: 26}, (_, j) => { const ph = (j / 26 * 3 + t * 1.6) % 1; const spike = (ph > 0.45 && ph < 0.55 ? Math.sin((ph - 0.45) * 62.8) * 0.16 : 0) * (1 - dead); return <mesh key={j} position={[-0.625 + j * 0.05, 0.56 + spike, 0.4]}><boxGeometry args={[0.04, 0.018, 0.018]} /><meshBasicMaterial color={dead > 0.5 ? RED : GREEN} toneMapped={false} /></mesh>; })}
        </group>
      )}
      {bugOn && (
        <group position={[HERO[0] + 0.02, HERO[1] - 0.36, HERO[2] + 0.3]} scale={0.4 + 0.55 * wake - 0.15 * dead} rotation={[0, Math.sin(t * 9) * 0.3 * wake, 0]}>
          <mesh scale={[1, 0.75, 1.15]}><sphereGeometry args={[0.2, 20, 14]} /><meshBasicMaterial color={wake > 0.1 ? RED : DIM} toneMapped={false} /></mesh>
          {[-0.07, 0.07].map((x) => <mesh key={x} position={[x, 0.05, 0.22]} scale={[1, 0.1 + 0.9 * wake, 1]}><sphereGeometry args={[0.045, 10, 8]} /><meshBasicMaterial color={AMB} toneMapped={false} /></mesh>)}
          {[-1, 0, 1].flatMap((j) => [-1, 1].map((sd) => <mesh key={`${j}${sd}`} position={[sd * 0.23, -0.04, j * 0.12]} rotation={[0, 0, sd * (0.9 + 0.25 * Math.sin(t * 14 + j) * wake)]}><cylinderGeometry args={[0.014, 0.014, 0.2]} /><meshBasicMaterial color={wake > 0.1 ? RED : DIM} toneMapped={false} /></mesh>))}
        </group>
      )}
      {ring > 0 && ring < 1 && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 1.5, -4]} scale={1 + ring * 13}><ringGeometry args={[0.93, 1, 80]} /><meshBasicMaterial color={RED} transparent opacity={1 - ring} depthWrite={false} toneMapped={false} /></mesh>
      )}
    </>
  );
};
