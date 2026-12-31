import React from 'react';
import {Composition} from 'remotion';
import {Journey} from './Journey';
import {FPS, H, PREVIEW_FPS, W, framesFor} from './timeline';

// Everything is timed in seconds, so the same scene renders at any frame rate.
// Journey = master (60 fps; render with --scale=2 for 2160 x 3840). Preview = 30 fps for quick checks.
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Journey" component={Journey} durationInFrames={framesFor(FPS)} fps={FPS} width={W} height={H} />
    <Composition id="Preview" component={Journey} durationInFrames={framesFor(PREVIEW_FPS)} fps={PREVIEW_FPS} width={W} height={H} />
  </>
);
