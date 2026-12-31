import * as THREE from "three";

export function createPost(
  renderer: THREE.WebGLRenderer,
  width: number,
  height: number,
): {
  depth: THREE.DepthTexture;
  render: (
    scene: THREE.Scene,
    camera: THREE.Camera,
    options: {
      vol: THREE.Texture | null;
      fx: {shock: number; impact: number; flip: number};
      t: number;
    },
  ) => void;
};
