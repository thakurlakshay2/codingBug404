# Video generation package

Composition ID: `RedisCacheExplainedVerticalV1`  
Resolution: 1080×1920  
FPS: 30  
Duration: 1950 frames / 65 seconds  
Renderer: Remotion + React Three Fiber + Three.js  
Audio: excluded; silent render only.

Scene implementation is in `src/redis-cache/scenes/RedisCacheReel.tsx` and `src/redis-cache/components/World.tsx`. Camera keyframes are in `src/redis-cache/data/timeline.ts`; packet objects are animated from Remotion frame time. No external runtime assets or CDN calls are required by the scene source.
