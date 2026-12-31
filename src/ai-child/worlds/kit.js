import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export const clamp = (v) => Math.min(1, Math.max(0, v));
export const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
export const pop = (v) => { v = clamp(v); return v === 0 ? 0.001 : 1 + Math.sin(v * Math.PI) * 0.22 - Math.pow(1 - v, 3); };
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({color, roughness: 0.45, metalness: 0.15, ...o});
export const glow = (color, k = 2.6) => new THREE.MeshStandardMaterial({color: '#000', emissive: color, emissiveIntensity: k});
export function mesh(parent, g, m, p = [0, 0, 0], rot) { const o = new THREE.Mesh(g, m); o.position.set(...p); if (rot) o.rotation.set(...rot); o.castShadow = o.receiveShadow = true; parent.add(o); return o; }
export const box = (parent, s, m, p, r = 0.08, rot) => mesh(parent, new RoundedBoxGeometry(s[0], s[1], s[2], 4, Math.min(r, Math.min(...s) / 2.1)), m, p, rot);
export const group = (parent, p = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...p); parent.add(g); return g; };

// Small illustrative robot: the story's "agent". No real person or brand is modelled.
export function robot(parent, color, p, o = {}) {
  const g = group(parent, p), shell = mat(color, {roughness: 0.3, metalness: 0.35, emissive: color, emissiveIntensity: 0.12});
  box(g, [0.7, 0.72, 0.5], shell, [0, 0.66, 0], 0.24);
  [-0.18, 0.18].forEach((x) => box(g, [0.2, 0.3, 0.3], mat('#1b2238'), [x, 0.15, 0], 0.08));
  const arms = [-1, 1].map((s) => { const a = group(g, [s * 0.42, 0.85, 0]); box(a, [0.14, 0.46, 0.16], shell, [0, -0.2, 0], 0.07); a.rotation.z = s * 0.25; return a; });
  const head = group(g, [0, 1.38, 0]);
  box(head, [0.82, 0.62, 0.56], shell, [0, 0, 0], 0.26);
  box(head, [0.64, 0.42, 0.04], mat('#070b18', {roughness: 0.15}), [0, 0, 0.285], 0.02);
  const eyes = [-0.14, 0.14].map((x) => mesh(head, new THREE.SphereGeometry(0.065, 16, 12), glow(o.eye || '#7fe7ff', 3), [x, 0.02, 0.31]));
  mesh(head, new THREE.CylinderGeometry(0.02, 0.02, 0.22, 8), shell, [0, 0.4, 0]);
  mesh(head, new THREE.SphereGeometry(0.075, 16, 12), glow(color, 2.8), [0, 0.54, 0]);
  if (o.veil) { mesh(head, new THREE.ConeGeometry(0.66, 0.9, 32, 1, true, Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({color: '#fff', transparent: true, opacity: 0.45, side: THREE.DoubleSide, emissive: '#fff', emissiveIntensity: 0.25}), [0, 0.02, -0.08]); mesh(head, new THREE.TorusGeometry(0.2, 0.045, 8, 32), glow('#fff0f4', 1.2), [0, 0.34, 0], [Math.PI / 2, 0, 0]); }
  if (o.hat) { mesh(head, new THREE.CylinderGeometry(0.24, 0.24, 0.34, 32), mat('#10131f'), [0.0, 0.5, 0]); mesh(head, new THREE.CylinderGeometry(0.38, 0.38, 0.04, 32), mat('#10131f'), [0, 0.33, 0]); [-0.09, 0.09].forEach((x, i) => mesh(g, new THREE.ConeGeometry(0.08, 0.16, 4), glow('#ff5d7a', 1.6), [x, 0.95, 0.28], [0, 0, i ? Math.PI / 2 : -Math.PI / 2])); }
  return {g, head, arms, eyes, bob(t, k = 0) { g.position.y = p[1] + Math.abs(Math.sin(t * 3.2 + k)) * 0.07; head.rotation.z = Math.sin(t * 2 + k) * 0.06; }};
}
// The human: a plain dark silhouette with a rim colour, never a real face.
export function human(parent, p, rim = '#ffb15a') {
  const g = group(parent, p), m = mat('#2a2f45', {roughness: 0.7, emissive: rim, emissiveIntensity: 0.07});
  mesh(g, new THREE.CapsuleGeometry(0.48, 0.9, 8, 24), m, [0, 1.0, 0]);
  const head = mesh(g, new THREE.SphereGeometry(0.34, 32, 24), m, [0, 2.15, 0]);
  const arm = group(g, [0.5, 1.45, 0]); mesh(arm, new THREE.CapsuleGeometry(0.12, 0.7, 6, 12), m, [0, -0.45, 0]); arm.rotation.z = 0.3;
  return {g, head, arm};
}
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return {t, set(...a) { g.clearRect(0, 0, w, h); draw(g, ...a); t.needsUpdate = true; }};
}
export const words = (g, str, x, y, size, color) => { g.font = `800 ${size}px Poppins, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(str, x, y); };
export const screen = (parent, tex, w, h, p, rot, k = 1.0) => mesh(parent, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map: tex, color: new THREE.Color(k, k, k), transparent: true}), p, rot);

export function base({bg, floor, hemi = ['#8fa4ff', '#1a1020'], key = '#fff0dc', keyI = 120, rim = '#5aa9ff', fov = 40}) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(bg); scene.fog = new THREE.Fog(bg, 14, 34);
  const cam = new THREE.PerspectiveCamera(fov, 9 / 16, 0.1, 60);
  mesh(scene, new THREE.PlaneGeometry(60, 60), mat(floor, {roughness: 0.55, metalness: 0.3}), [0, 0, 0], [-Math.PI / 2, 0, 0]);
  scene.add(new THREE.HemisphereLight(hemi[0], hemi[1], 1.1));
  const k = new THREE.SpotLight(key, keyI, 30, 0.7, 0.7, 1.4); k.position.set(3, 7.5, 5); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); k.shadow.bias = -0.0005; scene.add(k);
  const r = new THREE.DirectionalLight(rim, 1.6); r.position.set(-5, 4, -4); scene.add(r);
  const f = new THREE.DirectionalLight('#dfe6ff', 0.6); f.position.set(0, 2, 8); scene.add(f);
  // soft bokeh lamps far behind give depth
  for (let i = 0; i < 40; i++) mesh(scene, new THREE.SphereGeometry(0.05 + rnd(i) * 0.07, 8, 6), glow(i % 3 ? rim : key, 2.2), [(rnd(i + 1) - 0.5) * 14, 0.8 + rnd(i + 2) * 6, -6 - rnd(i + 3) * 6]);
  return {scene, cam, key: k};
}
export function shoot(cam, from, to, p, look, t, shock = 0) {
  const q = ease(p);
  cam.position.set(from[0] + (to[0] - from[0]) * q + Math.sin(t * 0.9) * 0.04 + Math.sin(t * 390) * 0.09 * shock, from[1] + (to[1] - from[1]) * q + Math.cos(t * 1.1) * 0.03 + Math.cos(t * 217) * 0.1 * shock, from[2] + (to[2] - from[2]) * q);
  cam.lookAt(look[0], look[1], look[2]); cam.updateMatrixWorld();
}
