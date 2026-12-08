import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {C, H, W} from './timeline';
import {cameraAt} from './camera';
import {FontGate} from './fonts';
import {
  Burst,
  CameraRig,
  Dns,
  Flights,
  Floor,
  Lights,
  Links,
  Phone,
  Router,
  Server,
  Stars,
  Tunnel,
} from './scene/World';
import {Captions, Cta, Flash, HookTitle, Shade, StepChip} from './Overlay';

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
      <Links />
      <Phone k={k} />
      <Router k={k} />
      <Dns k={k} />
      <Server k={k} />
      <Tunnel k={k} />
      <Flights k={k} />
      <Burst />
    </>
  );
};

export const Journey: React.FC = () => {
  return (
    <FontGate>
      <AbsoluteFill
        style={{
          background: `radial-gradient(120% 70% at 50% 28%, #16224a 0%, ${C.BG} 48%, ${C.BG2} 100%)`,
        }}
      >
        <ThreeCanvas width={W} height={H} camera={{fov: 50, near: 0.1, far: 200, position: [0, 0.3, 5.4]}}>
          <Scene />
        </ThreeCanvas>
        <Shade />
        <HookTitle />
        <StepChip />
        <Cta />
        <Captions />
        <Flash />
      </AbsoluteFill>
    </FontGate>
  );
};
