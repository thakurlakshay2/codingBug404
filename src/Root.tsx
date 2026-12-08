import React from "react";
import { Composition } from "remotion";
import { Journey } from "./Journey";
import { FPS, H, TOTAL_FRAMES, W } from "./timeline";
import { CacheExplainer } from "./cache-explained/scenes/CacheExplainer";
import { projectConfig } from "./cache-explained/project.config";
import { RedisCacheReel } from "./redis-cache/scenes/RedisCacheReel";
import { Journey as CacheStampedeReel } from "./Cache-Stampede-reel/Journey";
import { Journey as ReelControllerRepoReel } from "./reel-controller-service-repo/Journey";
import {
  PREVIEW_FPS,
  framesFor,
} from "./reel-controller-service-repo/timeline";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Journey"
      component={Journey}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={W}
      height={H}
    />
    <Composition
      id={projectConfig.compositionId}
      component={CacheExplainer}
      durationInFrames={projectConfig.durationInFrames}
      fps={projectConfig.fps}
      width={projectConfig.width}
      height={projectConfig.height}
    />
    <Composition
      id="RedisCacheExplainedVerticalV1"
      component={RedisCacheReel}
      durationInFrames={1950}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="CacheStampede"
      component={CacheStampedeReel}
      durationInFrames={1950}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="ReelControllerRepo"
      component={ReelControllerRepoReel}
      durationInFrames={framesFor(PREVIEW_FPS)}
      fps={60}
      width={1080}
      height={1920}
    />
  </>
);
