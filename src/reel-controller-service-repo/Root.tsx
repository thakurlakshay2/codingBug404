import React from 'react';
import {Composition} from 'remotion';
import {Journey} from './Journey';
import {FPS, H, PREVIEW_FPS, W, framesFor} from './timeline';

// Everything is timed in seconds, so the same scene renders at any frame rate.
// Journey and Journey30 use the 1080 x 1920 design canvas; render at 2x for 2160 x 3840 output.
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Journey" component={Journey} durationInFrames={framesFor(FPS)} fps={FPS} width={W} height={H} />
    <Composition id="Journey30" component={Journey} durationInFrames={framesFor(PREVIEW_FPS)} fps={PREVIEW_FPS} width={W} height={H} />
    <Composition id="Preview" component={Journey} durationInFrames={framesFor(PREVIEW_FPS)} fps={60} width={2160} height={3920} />
  </>
);
