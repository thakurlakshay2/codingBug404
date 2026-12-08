import React from 'react';
import * as THREE from 'three';
import {spring} from 'remotion';
import {MONO} from '../fonts';
import type {V3} from '../camera';

let glow: THREE.CanvasTexture | null = null;
export function glowTex(): THREE.CanvasTexture {
  if (glow) return glow;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  grad.addColorStop(0.6, 'rgba(255,255,255,0.12)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  glow = new THREE.CanvasTexture(c);
  glow.colorSpace = THREE.SRGBColorSpace;
  return glow;
}

const labels = new Map<string, {tex: THREE.CanvasTexture; aspect: number}>();
export function labelTex(text: string, color: string) {
  const key = text + '|' + color;
  const hit = labels.get(key);
  if (hit) return hit;
  const font = `700 54px ${MONO}`;
  const probe = document.createElement('canvas').getContext('2d')!;
  probe.font = font;
  const w = Math.ceil(probe.measureText(text).width) + 72;
  const h = 100;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  g.fillStyle = 'rgba(7,11,24,0.86)';
  g.strokeStyle = color;
  g.lineWidth = 5;
  g.beginPath();
  g.roundRect(4, 4, w - 8, h - 8, 28);
  g.fill();
  g.stroke();
  g.font = font;
  g.fillStyle = color;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, w / 2, h / 2 + 3);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const entry = {tex, aspect: w / h};
  labels.set(key, entry);
  return entry;
}

export const Glow: React.FC<{pos: V3; color: string; size: number; opacity?: number}> = ({
  pos,
  color,
  size,
  opacity = 1,
}) => (
  <sprite position={pos} scale={[size, size, 1]}>
    <spriteMaterial
      map={glowTex()}
      color={color}
      transparent
      opacity={opacity}
      depthWrite={false}
      blending={THREE.AdditiveBlending}
      toneMapped={false}
    />
  </sprite>
);

// Labels always draw last, in a fixed order. depthTest is off, so without an explicit renderOrder the
// draw order falls back to camera-distance sorting and flips from frame to frame.
export const LABEL_ORDER = 100;

export const Label: React.FC<{text: string; color: string; pos: V3; k: number; opacity?: number; h?: number}> = ({
  text,
  color,
  pos,
  k,
  opacity = 1,
  h = 0.4,
}) => {
  if (opacity <= 0.01) return null;
  const {tex, aspect} = labelTex(text, color);
  const hh = h * k;
  return (
    <sprite position={pos} scale={[hh * aspect, hh, 1]} renderOrder={LABEL_ORDER}>
      <spriteMaterial map={tex} transparent opacity={opacity} depthWrite={false} depthTest={false} toneMapped={false} />
    </sprite>
  );
};

// 0 before start, then a springy 0 -> 1 pop-in.
export function reveal(frame: number, startSec: number, fps: number): number {
  const f = frame - startSec * fps;
  if (f <= 0) return 0;
  return spring({frame: f, fps, config: {damping: 12, stiffness: 110, mass: 0.8}});
}
