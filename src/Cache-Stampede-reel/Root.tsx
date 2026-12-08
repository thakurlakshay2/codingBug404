import React from "react";
import { Composition } from "remotion";
import { Journey } from "./Journey";
import { FPS, H, TOTAL_FRAMES, W } from "./timeline";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Journey"
    component={Journey}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={W}
    height={H}
  />
);
