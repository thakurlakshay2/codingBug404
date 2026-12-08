import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {C, H, W, clamp01} from './timeline';
import {cameraAt} from './camera';
import {FontGate} from './fonts';
import {CameraRig, Flights, Floor, Stars} from './scene/World';
import {Bursts, Lights, Tower} from './scene/Stack';
import {EV} from './scene/flights';
import {Captions, Cta, Flash, HookTitle, Shade, StepChip, TopicBar} from './Overlay';

const hex = (n: number) => Math.round(n).toString(16).padStart(2, '0');
const mixHex = (a: string, b: string, p: number) => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => ((pa >> s) & 255) + (((pb >> s) & 255) - ((pa >> s) & 255)) * clamp01(p);
  return '#' + hex(ch(16)) + hex(ch(8)) + hex(ch(0));
};

// Mood layer (Untested lever "sky tint"): navy -> crimson while the class strains,
// dark after it crashes, teal once it is split, warm at the end. Token colours never change.
const skyCenter = (t: number) => {
  const base = '#16224a';
  if (t < EV.crash) return mixHex(base, '#3a1428', (t - EV.stress0) / (EV.crash - EV.stress0));
  let c = mixHex('#3a1428', '#1a0e1c', (t - EV.crash) / 0.4);
  if (t >= EV.split) c = mixHex('#1a0e1c', '#0f3a47', (t - EV.split) / 1.5);
  if (t >= EV.outro0) c = mixHex('#0f3a47', '#3a2f1a', (t - EV.outro0) / 1.5);
  return c;
};

const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  // world-space labels grow as the camera pulls back so they stay readable
  const k = Math.max(1, cameraAt(frame / fps).dist / 9);
  return (
    <>
      <CameraRig />
      <fog attach="fog" args={['#0a1020', 16, 62]} />
      <Lights />
      <Stars />
      <Floor />
      <Tower k={k} />
      <Flights k={k} />
      <Bursts />
    </>
  );
};

export const Journey: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const center = skyCenter(frame / fps);
  return (
    <FontGate>
      <AbsoluteFill
        style={{
          background: `radial-gradient(120% 70% at 50% 28%, ${center} 0%, ${C.BG} 48%, ${C.BG2} 100%)`,
        }}
      >
        <ThreeCanvas width={W} height={H} camera={{fov: 50, near: 0.1, far: 200, position: [0, 0.3, 5.4]}}>
          <Scene />
        </ThreeCanvas>
        <Shade />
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
