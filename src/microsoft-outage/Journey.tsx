import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {H, W} from './timeline';
import {FontGate} from './fonts';
import {Hall} from './scene/Hall';
import {Lens} from './Lens';
import {Overlay} from './Overlay';

export const Journey: React.FC = () => (
  <FontGate>
    <AbsoluteFill style={{background: 'radial-gradient(120% 70% at 50% 30%, #17234a 0%, #0c1220 50%, #070b18 100%)'}}>
      <ThreeCanvas width={W} height={H} camera={{fov: 50, near: 0.1, far: 200, position: [0, 17, 15]}}>
        <fog attach="fog" args={['#0a1022', 18, 44]} />
        <Hall />
      </ThreeCanvas>
      <Lens />
      <Overlay />
    </AbsoluteFill>
  </FontGate>
);
