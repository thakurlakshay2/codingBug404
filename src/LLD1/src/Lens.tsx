import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {LENS} from './timeline';

// v6 (from Director's `lens`): a soft vignette and a fine moving grain over the 3D picture, under all text. Pure function of the frame.
// Set per reel with "lens": {"vignette": 0.42, "grain": 0.05} in script.json (0 turns a part off). Never covers subtitles, tags or chips.
const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .9 0'/></filter><rect width='256' height='256' filter='url(%23n)'/></svg>\")";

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
