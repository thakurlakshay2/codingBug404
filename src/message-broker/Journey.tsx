import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, beats} from './timeline';
import {FontGate} from './fonts';
import {World} from './scene/World';
import {Captions, Chip, Fx, TopicBar} from './Overlay';

const SKY: Record<string, string> = {hook: '#4a1430', chain: '#16224a', crash: '#3d0f22', broker: '#3d2c10', why: '#0f3a30', sqs: '#3a280c', kafka: '#102a52', pulsar: '#2a1c55', verdict: '#1b2347', cliff: '#3d0f22'};

export const Journey: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const beat = beats.find((b) => f / fps < b.end) ?? beats[beats.length - 1];
  return (
    <AbsoluteFill style={{background: `radial-gradient(120% 70% at 50% 34%, ${SKY[beat.id]} 0%, ${C.BG} 55%, ${C.BG2} 100%)`}}>
      <FontGate>
        <World />
        <AbsoluteFill style={{background: 'linear-gradient(to bottom, transparent 59%, rgba(7,11,24,.82) 65%, rgba(7,11,24,.95) 100%)'}} />
        <Fx />
        <Captions />
        <Chip />
        <TopicBar />
      </FontGate>
    </AbsoluteFill>
  );
};
