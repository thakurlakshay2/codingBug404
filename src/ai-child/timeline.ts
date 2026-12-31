import timeline from "./reel/timeline.json";

export const AI_CHILD_FPS = 60;
export const AI_CHILD_PREVIEW_FPS = 30;
export const AI_CHILD_W = 1080;
export const AI_CHILD_H = 1920;
export const AI_CHILD_DURATION = timeline.dur;

export const aiChildFramesFor = (fps: number) =>
  Math.round(AI_CHILD_DURATION * fps);
