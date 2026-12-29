import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {C, H, W, bs, clamp01, ev} from './timeline';
import {cameraAt} from './camera';
import {FontGate} from './fonts';
import {
  BankDots,
  Burst,
  CameraRig,
  Checker,
  Dust,
  Flights,
  Floor,
  Lights,
  Maker,
  OtpGate,
  Stars,
  ThirdKey,
  Vault,
} from './scene/World';
import {Tags} from './Tags';
import {Lens} from './Lens';
import {Captions, Cta, Flash, HookTitle, Shade, StepChip, TopicBar} from './Overlay';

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
      <Dust />
      <Floor />
      <BankDots />
      <Vault k={k} />
      <Maker k={k} />
      <Checker k={k} />
      <OtpGate k={k} />
      <ThirdKey />
      <Flights k={k} />
      <Burst />
    </>
  );
};

// Sky tint (Untested lever, mood only): navy to a dark crimson from the break until the seal. Saturation stays low so the subtitles keep their contrast.
const Sky: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const a = clamp01((t - bs('break')) / 1.2) * (1 - clamp01((t - ev('refund').t) / 2.0));
  const mixc = (x: number, y: number) => Math.round(x + (y - x) * a);
  const top = `rgb(${mixc(0x16, 0x3a)},${mixc(0x22, 0x14)},${mixc(0x4a, 0x2a)})`;
  const mid = `rgb(${mixc(0x0c, 0x1e)},${mixc(0x12, 0x0c)},${mixc(0x20, 0x16)})`;
  return <AbsoluteFill style={{background: `radial-gradient(120% 70% at 50% 28%, ${top} 0%, ${mid} 48%, ${C.BG2} 100%)`}} />;
};

export const Journey: React.FC = () => {
  return (
    <FontGate>
      <AbsoluteFill style={{background: C.BG2}}>
        <Sky />
        <ThreeCanvas width={W} height={H} camera={{fov: 50, near: 0.1, far: 200, position: [0, 0.3, 5.4]}}>
          <Scene />
        </ThreeCanvas>
        <Lens />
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
