# Video generation package

## Architecture
Remotion + React + TypeScript + Three.js + React Three Fiber. `World.tsx` contains actual Three.js geometry and a real perspective camera. 2D labels/subtitles overlay the 3D world.

## Composition
ID: `CacheExplainer`; 1080×1920; 30fps; 2220 frames.

## Integration dependencies
`remotion`, `@remotion/cli`, `@remotion/three`, `react`, `react-dom`, `three`, `@react-three/fiber`, `@react-three/drei`, TypeScript. Exact compatible versions must be merged against the user's existing root repository; that repository was not supplied.

## Render status
BLOCKED: this environment has Chromium and FFmpeg, but does not have Remotion, React, Three.js or React Three Fiber installed; package registry access timed out. Required local WOFF2 fonts were also unavailable. Therefore no typecheck, Remotion bundle, still render, contact sheet, preview or final MP4 was produced.

## Required commands after integration
See `INTEGRATION.md`. Do not claim a successful render until the full QA gates pass.
