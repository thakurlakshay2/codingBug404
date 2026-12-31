import React from "react";
import { Composition } from "remotion";
import { Journey } from "./Journey";
import { FPS, H, TOTAL_FRAMES, W } from "./timeline";
import { CacheExplainer } from "./cache-explained/scenes/CacheExplainer";
import { projectConfig } from "./cache-explained/project.config";
import { RedisCacheReel } from "./redis-cache/scenes/RedisCacheReel";
import { Journey as CacheStampedeReel } from "./Cache-Stampede-reel/Journey";
import { Journey as ReelControllerRepoReel } from "./reel-controller-service-repo/Journey";
import { Journey as OSIModelJourney } from "./osi/Journey";
import {
  FPS as OSI_FPS,
  H as OSI_H,
  PREVIEW_FPS as OSI_PREVIEW_FPS,
  W as OSI_W,
  framesFor as osiFramesFor,
} from "./osi/timeline";
import { Journey as LLD1Journey } from "./LLD1/src/Journey";
import {
  FPS as LLD1_FPS,
  H as LLD1_H,
  PREVIEW_FPS as LLD1_PREVIEW_FPS,
  W as LLD1_W,
  framesFor as lld1FramesFor,
} from "./LLD1/src/timeline";
import { Journey as MessageBrokerJourney } from "./message-broker/Journey";
import {
  FPS as MESSAGE_BROKER_FPS,
  H as MESSAGE_BROKER_H,
  PREVIEW_FPS as MESSAGE_BROKER_PREVIEW_FPS,
  W as MESSAGE_BROKER_W,
  framesFor as messageBrokerFramesFor,
} from "./message-broker/timeline";
import { Journey as MaharashtraHackJourney } from "./maharashtra-hack/Journey";
import {
  FPS as MAHARASHTRA_HACK_FPS,
  H as MAHARASHTRA_HACK_H,
  PREVIEW_FPS as MAHARASHTRA_HACK_PREVIEW_FPS,
  W as MAHARASHTRA_HACK_W,
  framesFor as maharashtraHackFramesFor,
} from "./maharashtra-hack/timeline";
import {
  PREVIEW_FPS,
  framesFor,
} from "./reel-controller-service-repo/timeline";
import { Journey as MicrosoftOutageJourney } from "./microsoft-outage/Journey";
import {
  FPS as MICROSOFT_OUTAGE_FPS,
  H as MICROSOFT_OUTAGE_H,
  PREVIEW_FPS as MICROSOFT_OUTAGE_PREVIEW_FPS,
  W as MICROSOFT_OUTAGE_W,
  framesFor as microsoftOutageFramesFor,
} from "./microsoft-outage/timeline";
import {AIChild} from "./ai-child/Journey";
import {
  AI_CHILD_FPS,
  AI_CHILD_PREVIEW_FPS,
  AI_CHILD_H,
  AI_CHILD_W,
  aiChildFramesFor,
} from "./ai-child/timeline";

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
    <Composition
      id="OSIModel"
      component={OSIModelJourney}
      durationInFrames={osiFramesFor(OSI_FPS)}
      fps={OSI_FPS}
      width={OSI_W}
      height={OSI_H}
    />
    <Composition
      id="OSIModelPreview"
      component={OSIModelJourney}
      durationInFrames={osiFramesFor(OSI_PREVIEW_FPS)}
      fps={OSI_PREVIEW_FPS}
      width={OSI_W}
      height={OSI_H}
    />
    <Composition
      id="LLD1"
      component={LLD1Journey}
      durationInFrames={lld1FramesFor(LLD1_FPS)}
      fps={LLD1_FPS}
      width={LLD1_W}
      height={LLD1_H}
    />
    <Composition
      id="MessageBroker"
      component={MessageBrokerJourney}
      durationInFrames={messageBrokerFramesFor(MESSAGE_BROKER_FPS)}
      fps={MESSAGE_BROKER_FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="MaharashtraHack"
      component={MaharashtraHackJourney}
      durationInFrames={maharashtraHackFramesFor(MAHARASHTRA_HACK_FPS)}
      fps={MAHARASHTRA_HACK_FPS}
      width={MAHARASHTRA_HACK_W}
      height={MAHARASHTRA_HACK_H}
    />
    <Composition
      id="MaharashtraHackPreview"
      component={MaharashtraHackJourney}
      durationInFrames={maharashtraHackFramesFor(MAHARASHTRA_HACK_PREVIEW_FPS)}
      fps={MAHARASHTRA_HACK_PREVIEW_FPS}
      width={MAHARASHTRA_HACK_W}
      height={MAHARASHTRA_HACK_H}
    />
    <Composition
      id="MicrosoftOutage"
      component={MicrosoftOutageJourney}
      durationInFrames={microsoftOutageFramesFor(MICROSOFT_OUTAGE_FPS)}
      fps={MICROSOFT_OUTAGE_FPS}
      width={MICROSOFT_OUTAGE_W}
      height={MICROSOFT_OUTAGE_H}
    />
    <Composition
      id="MicrosoftOutagePreview"
      component={MicrosoftOutageJourney}
      durationInFrames={microsoftOutageFramesFor(MICROSOFT_OUTAGE_PREVIEW_FPS)}
      fps={MICROSOFT_OUTAGE_PREVIEW_FPS}
      width={MICROSOFT_OUTAGE_W}
      height={MICROSOFT_OUTAGE_H}
    />
    <Composition
      id="AIChild"
      component={AIChild}
      durationInFrames={aiChildFramesFor(AI_CHILD_FPS)}
      fps={AI_CHILD_FPS}
      width={AI_CHILD_W}
      height={AI_CHILD_H}
    />
    <Composition
      id="AIChildPreview"
      component={AIChild}
      durationInFrames={aiChildFramesFor(AI_CHILD_PREVIEW_FPS)}
      fps={AI_CHILD_PREVIEW_FPS}
      width={AI_CHILD_W}
      height={AI_CHILD_H}
    />
  </>
);
