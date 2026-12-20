import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {C, H, W, clamp01, ev} from './timeline';
import {cameraAt} from './camera';
import {FontGate} from './fonts';
import {Burst, CameraRig, DateBeam, DropPacket, Flights, Floor, Lights, Phone, Stars, Tower} from './scene/World';
import {Tags} from './Tags';
import {Captions, Cta, Flash, HookTitle, Shade, StepChip, TopicBar} from './Overlay';

const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  // world-space labels grow as the camera pulls back so they stay readable
  const k = Math.max(1, cameraAt(frame / fps).dist / 9);
  return (
    <>
      <CameraRig />
      <fog attach="fog" args={['#0a1020', 30, 90]} />
      <Lights />
      <Stars />
      <Floor />
      <Tower />
      <Phone />
      <DateBeam />
      <Flights k={k} />
      <DropPacket />
      <Burst />
    </>
  );
};

// Sky mood (Untested lever, fallback: fixed navy): crimson at the break, back to navy after the fix.
const mixHex = (a: string, b: string, m: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * m).toString(16).padStart(2, '0')).join('');
};

export const Journey: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const m = clamp01((t - ev('break').t) / 0.5) * (1 - clamp01((t - ev('fix').t) / 1.2));
  const inner = mixHex('#16224a', '#4a1228', m);
  const mid = mixHex(C.BG, '#1d0b16', m);
  return (
    <FontGate>
      <AbsoluteFill
        style={{
          background: `radial-gradient(120% 70% at 50% 28%, ${inner} 0%, ${mid} 48%, ${C.BG2} 100%)`,
        }}
      >
        <ThreeCanvas width={W} height={H} camera={{fov: 50, near: 0.1, far: 200, position: [0, 0.3, 5.4]}}>
          <Scene />
        </ThreeCanvas>
        <Shade />
        <Tags />
        <TopicBar />
        <HookTitle />
        <StepChip />
        <Cta />
        <Captions />
        <Flash />
      </AbsoluteFill>
    </FontGate>
  );
};
