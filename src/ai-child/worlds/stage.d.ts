import * as THREE from "three";

declare const STAGE: Record<
  string,
  {
    create: (
      renderer: THREE.WebGLRenderer,
      options: {
        W: number;
        H: number;
        depth: THREE.DepthTexture;
        sim?: unknown;
      },
    ) => (
      time: number,
      marks: Record<string, number>,
      shock: number,
    ) => {
      scene: THREE.Scene;
      cam: THREE.Camera;
      vol: THREE.Texture | null;
    };
  }
>;

export default STAGE;
