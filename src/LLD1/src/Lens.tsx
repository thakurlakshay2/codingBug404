import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {LENS} from './timeline';

// v6 (from Director's `lens`): a soft vignette and a fine moving grain over the 3D picture, under all text. Pure function of the frame.
// Set per reel with "lens": {"vignette": 0.42, "grain": 0.05} in script.json (0 turns a part off). Never covers subtitles, tags or chips.
const GRAIN = Array.from({length: 48}, (_, i) => {
  const x = Math.floor(random(`grain-x-${i}`) * 256);
  const y = Math.floor(random(`grain-y-${i}`) * 256);
  const color = random(`grain-color-${i}`) > 0.5 ? '255,255,255' : '0,0,0';
  return `radial-gradient(circle at ${x}px ${y}px, rgba(${color},.8) .5px, transparent 1px)`;
}).join(',');

export const Lens: React.FC = () => {
  const frame = useCurrentFrame();
  const gx = Math.floor(random('gx' + frame) * 256);
  const gy = Math.floor(random('gy' + frame) * 256);
  return (
    <>
      {LENS.vignette > 0 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(120% 85% at 50% 42%, rgba(2,4,10,0) 52%, rgba(2,4,10,${LENS.vignette}) 100%)`,
            pointerEvents: 'none',
          }}
        />
      )}
      {LENS.grain > 0 && (
        <AbsoluteFill
          style={{
            backgroundImage: GRAIN,
            backgroundSize: '256px 256px',
            backgroundPosition: `${gx}px ${gy}px`,
            opacity: LENS.grain,
            mixBlendMode: 'soft-light',
            pointerEvents: 'none',
          }}
        />
      )}
    </>
  );
};
