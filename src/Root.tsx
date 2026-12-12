import React from "react";
import { Composition } from "remotion";
import { Journey } from "./Journey";
import { FPS, H, TOTAL_FRAMES, W } from "./timeline";
import { CacheExplainer } from "./cache-explained/scenes/CacheExplainer";
import { projectConfig } from "./cache-explained/project.config";
import { RedisCacheReel } from "./redis-cache/scenes/RedisCacheReel";
import { Journey as CacheStampedeReel } from "./Cache-Stampede-reel/Journey";
import { Journey as ReelControllerRepoReel } from "./reel-controller-service-repo/Journey";
import { Journey as MessageBrokersArena } from "./message-brokers-arena/Journey";
import { FPS as ARENA_FPS, H as ARENA_H, W as ARENA_W, framesFor as arenaFramesFor } from "./message-brokers-arena/timeline";
import { Journey as MessageBrokersRebuild } from "./message-brokers-rebuild/Journey";
import { FPS as MBR_FPS, W as MBR_W, H as MBR_H, framesFor as mbrFramesFor } from "./message-brokers-rebuild/timeline";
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
      durationInFrames={4800}
      fps={60}
      width={1080}
      height={1920}
    />
    <Composition
      id="MessageBrokersArena"
      component={MessageBrokersArena}
      durationInFrames={arenaFramesFor(ARENA_FPS)}
      fps={ARENA_FPS}
      width={ARENA_W}
      height={ARENA_H}
    />
    <Composition
      id="MessageBrokersRebuild"
      component={MessageBrokersRebuild}
      durationInFrames={mbrFramesFor(MBR_FPS)}
      fps={MBR_FPS}
      width={MBR_W}
      height={MBR_H}
    />
  </>
);
