import * as THREE from 'three';
import {clamp, ease, pop, rnd, mat, glow, mesh, box, group, robot, human, canvasTex, words, screen, base, shoot} from './kit.js';
const COLORS = ['#5aa9ff', '#b49bff', '#3ddc97', '#ffc24a', '#ff6b81'];

// ---------------- wedding hall (hook and wedding share the set, different shots)
function hallSet() {
  const b = base({bg: '#2a1030', floor: '#4a2148', hemi: ['#ffd0e8', '#3a1040'], key: '#ffe2b8', keyI: 150, rim: '#ff6b9d'});
  const s = b.scene;
  box(s, [1.5, 0.05, 9], mat('#b3204a', {roughness: 0.8}), [0, 0.03, 2], 0.02);
  const arch = group(s, [0, 0, -0.8]);
  mesh(arch, new THREE.TorusGeometry(1.75, 0.09, 16, 80, Math.PI), mat('#ffd27a', {metalness: 0.8, roughness: 0.25}), [0, 1.6, 0]);
  [-1.75, 1.75].forEach((x) => mesh(arch, new THREE.CylinderGeometry(0.09, 0.09, 1.6, 16), mat('#ffd27a', {metalness: 0.8, roughness: 0.25}), [x, 0.8, 0]));
  for (let i = 0; i < 34; i++) { const a = i / 33 * Math.PI; mesh(arch, new THREE.IcosahedronGeometry(0.12 + rnd(i) * 0.08, 1), mat(['#ff8fb0', '#fff0f4', '#ffb3c6'][i % 3], {emissive: '#ff5d8f', emissiveIntensity: 0.35}), [Math.cos(a) * 1.75, 1.6 + Math.sin(a) * 1.75, 0.08]); }
  const bride = robot(s, '#ff8fb0', [-0.52, 0, 0.2], {veil: true}), groom = robot(s, '#5aa9ff', [0.52, 0, 0.2], {hat: true});
  const guests = []; for (let i = 0; i < 15; i++) { const side = i % 2 ? 1 : -1, row = Math.floor(i / 4); const r = robot(s, COLORS[i % 5], [side * (1.25 + (Math.floor(i / 2) % 2) * 0.75), 0, 1.2 + row * 0.85]); r.g.scale.setScalar(0.62); r.g.rotation.y = -side * 2.4; guests.push(r); }
  const petals = []; for (let i = 0; i < 110; i++) petals.push(mesh(s, new THREE.CircleGeometry(0.055, 8), new THREE.MeshStandardMaterial({color: '#ffb3c6', emissive: '#ff6b9d', emissiveIntensity: 0.6, side: THREE.DoubleSide})));
  const rings = [0, 1].map(() => mesh(s, new THREE.TorusGeometry(0.2, 0.045, 16, 48), mat('#ffd24a', {metalness: 1, roughness: 0.15, emissive: '#ffb020', emissiveIntensity: 0.6})));
  const move = (t) => {
    petals.forEach((p, i) => { p.position.set((rnd(i) - 0.5) * 4.5 + Math.sin(t + i) * 0.15, 4.6 - ((t * (0.5 + rnd(i + 9) * 0.5) + rnd(i + 3) * 4.6) % 4.6), -0.6 + rnd(i + 5) * 4); p.rotation.set(t * 2 + i, t + i, i); });
    bride.bob(t, 0); groom.bob(t, 1.6); guests.forEach((g, i) => g.bob(t * 1.4, i));
    bride.g.rotation.y = 0.35; groom.g.rotation.y = -0.35;
    rings.forEach((r, i) => { r.position.set(-0.11 + i * 0.22, 2.65 + Math.sin(t * 2) * 0.06, 0.3); r.rotation.set(i ? 0.5 : -0.2, (i ? 0.7 : -0.5) + Math.sin(t * 1.5) * 0.25, 0); });
  };
  return {...b, move, bride, groom};
}
const hook = () => { const h = hallSet(); return (t, M, shock) => { h.move(t + 3); shoot(h.cam, [1.2, 2.3, 7.6], [-0.2, 1.9, 6.4], t / 2.6, [0, 1.35, 0], t, shock); return {scene: h.scene, cam: h.cam, vol: null}; }; };
const wedding = () => {
  const h = hallSet(), guest = human(h.scene, [3.4, 0, 2.2]); guest.g.scale.setScalar(0.85);
  return (t, M, shock) => { h.move(t + 9); const q = ease((t - M.inv + 0.7) / 0.8); guest.g.position.x = 3.4 - 2.2 * q; guest.arm.rotation.z = 0.3 + q * (2.0 + Math.sin(t * 9) * 0.3); shoot(h.cam, [-1.6, 3.3, 8.6], [0.6, 3.9, 10.6], t / 2.8, [0, 1.2, 0.6], t, shock); return {scene: h.scene, cam: h.cam, vol: null}; };
};
// ---------------- the "beti": a tiny model made of poem pages
function child(s, p) { const g = group(s, p); const r = robot(g, '#ffd27a', [0, 0, 0], {eye: '#ffffff'}); g.scale.setScalar(0.6); return {g, r}; }
const baby = () => {
  const b = base({bg: '#1c1438', floor: '#2c2352', key: '#ffe0b0', rim: '#b49bff'}); const s = b.scene;
  mesh(s, new THREE.CylinderGeometry(0.85, 1.0, 0.45, 48), mat('#3a2e66', {metalness: 0.6}), [0, 0.22, 0]);
  mesh(s, new THREE.TorusGeometry(0.87, 0.035, 12, 64), glow('#b49bff', 2.6), [0, 0.46, 0], [Math.PI / 2, 0, 0]);
  const kid = child(s, [0, 0.45, 0]); const a = robot(s, '#ff8fb0', [-1.35, 0, -0.5], {veil: true}), c = robot(s, '#5aa9ff', [1.35, 0, -0.5], {hat: true}); a.g.rotation.y = 0.6; c.g.rotation.y = -0.6;
  const halo = [0, 1, 2].map((i) => mesh(s, new THREE.TorusGeometry(0.7 + i * 0.22, 0.012, 8, 80), glow('#ffd27a', 2.4), [0, 1.15, 0]));
  return (t, M, shock) => { const k = pop((t - M.born + 0.25) / 0.6); kid.g.scale.setScalar(0.25 + 0.55 * k); kid.r.bob(t * 1.5); a.bob(t); c.bob(t, 2); halo.forEach((h, i) => { h.rotation.set(t * (0.8 + i * 0.3), t * 0.6 + i, 0); }); shoot(b.cam, [-1.5, 2.6, 7.2], [0.2, 1.8, 5.0], t / 3.2, [0, 0.95, 0], t, shock); return {scene: s, cam: b.cam, vol: null}; };
};
// ---------------- chip lab
function labSet() {
  const b = base({bg: '#06222b', floor: '#0e2e38', hemi: ['#a8f0ff', '#06141a'], key: '#e8fbff', rim: '#3fe0d0'}); const s = b.scene;
  const chip = group(s, [0, 0.12, 0]);
  box(chip, [2.3, 0.22, 2.3], mat('#10202c', {metalness: 0.7, roughness: 0.3}), [0, 0, 0], 0.05);
  box(chip, [1.15, 0.12, 1.15], mat('#c9a24e', {metalness: 0.9, roughness: 0.25}), [0, 0.16, 0], 0.03);
  for (let i = 0; i < 9; i++) [[-1.28, (i - 4) * 0.23, 0], [1.28, (i - 4) * 0.23, 0], [(i - 4) * 0.23, -1.28, 1], [(i - 4) * 0.23, 1.28, 1]].forEach(([x, z, v]) => box(chip, v ? [0.08, 0.07, 0.28] : [0.28, 0.07, 0.08], mat('#d9dde6', {metalness: 1, roughness: 0.2}), [x, -0.02, z], 0.02));
  const lines = []; for (let i = 0; i < 14; i++) { const x = i % 2 ? 1 : -1; lines.push(mesh(s, new THREE.BoxGeometry(2.6, 0.015, 0.03), glow('#3fe0d0', 2), [x * 2.75, 0.02, -2.4 + i * 0.36])); }
  const dots = lines.map((l) => mesh(s, new THREE.SphereGeometry(0.07, 10, 8), glow('#c8fff6', 3.5), [0, 0.06, l.position.z]));
  const bots = [[-1.55, 0.9], [1.55, 0.9], [-1.5, -1.3], [1.5, -1.3], [0, -1.9]].map(([x, z], i) => { const r = robot(s, COLORS[i], [x, 0, z]); r.g.scale.setScalar(0.78); r.g.rotation.y = Math.atan2(-x, -z); return r; });
  const move = (t) => { dots.forEach((d, i) => { const x = i % 2 ? 1 : -1; d.position.x = x * (4.0 - ((t * 1.6 + rnd(i) * 3) % 2.7)); }); bots.forEach((r, i) => { r.bob(t * 2, i); r.arms.forEach((a, j) => { a.rotation.x = -1.1 + Math.sin(t * 11 + i + j * 3) * 0.3; }); }); };
  return {...b, chip, bots, move};
}
const sign = (s, w, h, p, draw, rot) => { const c = canvasTex(Math.round(w * 300), Math.round(h * 300), draw); box(s, [w + 0.14, h + 0.14, 0.08], mat('#0b1220', {metalness: 0.6}), [p[0], p[1], p[2] - 0.06], 0.04, rot); screen(s, c.t, w, h, p, rot); return c; };
const task = () => {
  const l = labSet();
  const card = sign(l.scene, 2.8, 1.0, [0, 2.5, -1.7], (g) => { g.fillStyle = '#0b1a2a'; g.fillRect(0, 0, 840, 300); words(g, 'TASK', 420, 75, 66, '#7fe7ff'); words(g, 'CHIP SOFTWARE', 420, 190, 84, '#ffffff'); }); card.set();
  return (t, M, shock) => { l.move(t); l.chip.position.y = 0.12 + 0.12 * Math.max(0, Math.sin((t - M.chip) * 7)) * (t > M.chip && t < M.chip + 0.45 ? 1 : 0); shoot(l.cam, [2.6, 5.6, 9.2], [0.6, 4.2, 8.0], t / 2.8, [0, 1.45, -0.3], t, shock); return {scene: l.scene, cam: l.cam, vol: null}; };
};
const order = () => {
  const b = base({bg: '#1d0d12', floor: '#2b1a20', rim: '#ff6b81'}); const s = b.scene;
  const r = robot(s, '#5aa9ff', [-0.75, 0, 0.9]); r.g.rotation.y = 0.5;
  const c = sign(s, 2.9, 1.7, [0.15, 2.85, -0.4], (g, x) => { g.fillStyle = '#140a10'; g.fillRect(0, 0, 870, 510); words(g, 'RULE', 435, 90, 70, '#ffc24a'); words(g, '"BLOCKED"', 435, 240, 110, '#ffffff'); words(g, 'kabhi mat bolo', 435, 390, 70, '#ffffff'); if (x) { g.strokeStyle = '#ff3b55'; g.lineWidth = 26; g.beginPath(); g.moveTo(130, 240); g.lineTo(130 + 610 * x, 240); g.stroke(); } });
  return (t, M, shock) => { c.set(clamp((t - M.stamp) / 0.2)); r.bob(t); r.head.rotation.x = -0.3; shoot(b.cam, [1.3, 1.3, 7.8], [0.5, 1.5, 6.6], t / 2.6, [0, 1.85, 0], t, shock); return {scene: s, cam: b.cam, vol: null}; };
};
// ---------------- poetry room
function pages(s, n) {
  const c = canvasTex(256, 340, (g) => { g.fillStyle = '#fff3da'; g.fillRect(0, 0, 256, 340); g.fillStyle = '#6a4a7a'; for (let i = 0; i < 9; i++) g.fillRect(30, 40 + i * 30, 120 + (i * 53) % 80, 8); }); c.set();
  return Array.from({length: n}, () => screen(s, c.t, 0.36, 0.48, [0, 0, 0], undefined, 0.95));
}
const poetry = () => {
  const b = base({bg: '#22103a', floor: '#35205a', key: '#ffd9f0', rim: '#b49bff'}); const s = b.scene;
  const bots = [[-1.05, 0.4], [1.05, 0.2], [0, -1.1]].map(([x, z], i) => { const r = robot(s, COLORS[(i + 1) % 5], [x, 0, z]); r.g.rotation.y = -x * 0.4; return r; });
  const pg = pages(s, 34);
  const notes = Array.from({length: 14}, (_, i) => { const g = group(s); mesh(g, new THREE.SphereGeometry(0.09, 12, 10), glow(COLORS[i % 5], 2.8)); mesh(g, new THREE.BoxGeometry(0.025, 0.34, 0.025), glow(COLORS[i % 5], 2.8), [0.075, 0.17, 0]); return g; });
  return (t, M, shock) => {
    const k = ease((t - M.poem + 0.3) / 0.8);
    bots.forEach((r, i) => { r.bob(t * 1.6, i * 2); r.arms[1].rotation.x = -1.4 + Math.sin(t * 9 + i) * 0.35; });
    pg.forEach((p, i) => { const a = i * 2.4 + t * 0.8, rad = 0.5 + rnd(i) * 1.6; p.visible = i < 6 + k * 28; p.position.set(Math.cos(a) * rad, 1.0 + ((rnd(i + 2) * 3 + t * 0.55) % 3.2), Math.sin(a) * rad * 0.6); p.rotation.set(Math.sin(t + i) * 0.4, -a * 0.3, Math.sin(t * 1.3 + i) * 0.5); });
    notes.forEach((n, i) => { n.position.set((rnd(i + 20) - 0.5) * 3.6, 0.6 + ((rnd(i + 30) * 3.5 + t * 0.9) % 3.5), 0.6 + rnd(i) * 0.6); n.scale.setScalar(k); });
    shoot(b.cam, [-2.2, 3.4, 8.0], [1.0, 2.6, 7.4], t / 2.8, [0, 1.55, 0], t, shock); return {scene: s, cam: b.cam, vol: null};
  };
};
const praise = () => {
  const b = base({bg: '#150f26', floor: '#231a3e', key: '#ffc98a', rim: '#ff9d4a'}); const s = b.scene;
  const h = human(s, [-0.95, 0, 1.3]); h.g.rotation.y = 2.6;
  box(s, [2.6, 0.14, 1.2], mat('#4a3424'), [0.3, 0.95, 0], 0.04);
  const c = sign(s, 2.2, 1.35, [0.35, 2.6, -0.55], (g, on, t) => { g.fillStyle = '#0c1220'; g.fillRect(0, 0, 660, 405); for (let i = 0; i < 26; i++) { const v = 25 + Math.abs(Math.sin(i * 0.9 + t * 7)) * 120; g.fillStyle = '#b49bff'; g.fillRect(30 + i * 23, 120 - v / 2, 13, v); } if (on) { g.fillStyle = '#3ddc97'; g.beginPath(); g.roundRect(60, 230, 540, 130, 60); g.fill(); words(g, 'music is cool!', 330, 296, 66, '#07130d'); } });
  const r = robot(s, '#3ddc97', [1.35, 1.02, 0.1]); r.g.scale.setScalar(0.62); r.g.rotation.y = -0.6;
  return (t, M, shock) => { c.set(t > M.cool - 0.15, t); r.bob(t * 2.5); h.head.rotation.x = Math.sin(t * 6) * 0.08; shoot(b.cam, [-0.6, 3.3, 8.4], [0.2, 3.0, 7.2], t / 2.2, [0, 1.75, 0], t, shock); return {scene: s, cam: b.cam, vol: null}; };
};
const daughter = () => {
  const b = base({bg: '#170f30', floor: '#261b4a', key: '#ffe6b8', rim: '#8a6bff'}); const s = b.scene;
  const pg = pages(s, 40);
  const core = mesh(s, new THREE.IcosahedronGeometry(0.55, 1), new THREE.MeshStandardMaterial({color: '#ffd27a', emissive: '#ffb33a', emissiveIntensity: 2.2, wireframe: true}), [0, 1.4, 0]);
  const kid = child(s, [0, 0.55, 0]);
  mesh(s, new THREE.CylinderGeometry(0.8, 0.95, 0.5, 48), mat('#3a2e66', {metalness: 0.6}), [0, 0.25, 0]);
  const bots = [-1.4, 1.4].map((x, i) => { const r = robot(s, COLORS[i * 2], [x, 0, -0.3]); r.g.rotation.y = -x * 0.6; return r; });
  return (t, M, shock) => {
    const born = t - M.born;
    pg.forEach((p, i) => { const u = (t * 0.55 + rnd(i)) % 1, a = i * 2.4 + u * 5, rad = 2.3 * (1 - u); p.visible = born < 0.1; p.position.set(Math.cos(a) * rad, 1.4 + (rnd(i + 4) - 0.5) * 2.4 * (1 - u), Math.sin(a) * rad); p.scale.setScalar(1 - u * 0.7); p.rotation.set(a, a * 0.7, 0); });
    core.visible = born < 0; core.rotation.set(t * 1.4, t * 2, 0); core.scale.setScalar(0.5 + ease(t / Math.max(0.5, M.born)) * 0.8 + Math.sin(t * 14) * 0.04);
    kid.g.visible = born >= 0; kid.g.scale.setScalar(0.85 * pop(born / 0.5)); kid.r.bob(t * 2);
    bots.forEach((r, i) => { r.bob(t, i); r.arms.forEach((a, j) => (a.rotation.x = born < 0 ? -1.5 : -2.6)); });
    shoot(b.cam, [0, 6.6, 6.2], [0.4, 2.6, 6.6], t / 3.6, [0, 1.05, 0], t, shock); return {scene: s, cam: b.cam, vol: null};
  };
};
const clock = () => {
  const b = base({bg: '#1a1030', floor: '#271a46', key: '#fff0c8', rim: '#ffc24a'}); const s = b.scene;
  mesh(s, new THREE.TorusGeometry(1.55, 0.11, 20, 96), mat('#ffd24a', {metalness: 1, roughness: 0.2}), [0, 2.4, 0]);
  const face = canvasTex(600, 600, (g, inf) => { g.fillStyle = '#10182c'; g.beginPath(); g.arc(300, 300, 298, 0, 7); g.fill(); g.fillStyle = '#93a0bd'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.beginPath(); g.arc(300 + Math.cos(a) * 250, 300 + Math.sin(a) * 250, 11, 0, 7); g.fill(); } if (inf) words(g, '∞', 300, 300, 330, '#3ddc97'); });
  screen(s, face.t, 3.0, 3.0, [0, 2.4, -0.02]);
  const hands = [[1.1, 0.07], [0.75, 0.1]].map(([l, w]) => { const g = group(s, [0, 2.4, 0.08]); box(g, [w, l, 0.05], glow('#ff6b81', 2), [0, l / 2, 0], 0.02); return g; });
  const bots = [-1.15, 1.15].map((x, i) => robot(s, COLORS[i + 1], [x, 0, 0.9]));
  return (t, M, shock) => { const inf = t > M.inf; face.set(inf); hands.forEach((h, i) => { h.visible = !inf; h.rotation.z = -t * (i ? 2 : 11); }); bots.forEach((r, i) => { r.bob(t * (inf ? 3 : 1), i); r.arms.forEach((a, j) => (a.rotation.z = (j ? 1 : -1) * (inf ? 2.6 : 0.25))); }); shoot(b.cam, [0, 1.6, 9.6], [0, 2.0, 7.8], t / 2.1, [0, 1.75, 0], t, shock); return {scene: s, cam: b.cam, vol: null}; };
};
const fail = () => {
  const l = labSet(); const c = sign(l.scene, 2.7, 1.6, [0, 2.75, -1.2], (g, on) => { g.fillStyle = '#10080c'; g.fillRect(0, 0, 810, 480); words(g, 'CHIP TESTS', 405, 105, 76, '#93a0bd'); words(g, on ? 'FAIL ✗' : 'running...', 405, 300, on ? 150 : 90, on ? '#ff3b55' : '#ffc24a'); });
  const red = new THREE.PointLight('#ff2a44', 0, 14, 1.3); red.position.set(0, 2.5, 1); l.scene.add(red);
  return (t, M, shock) => { const on = t > M.fail - 0.1; c.set(on); red.intensity = on ? 26 : 0; l.move(on ? M.fail : t); shoot(l.cam, [0.3, 2.8, 8.6], [0, 3.0, 7.0], t / 1.7, [0, 1.8, -0.5], t, shock); return {scene: l.scene, cam: l.cam, vol: null}; };
};
// ---------------- control room: the human removes the safety shield
const twist = () => {
  const b = base({bg: '#1c070c', floor: '#2a1016', hemi: ['#ff9d9d', '#14060a'], key: '#ffd0b0', keyI: 140, rim: '#ff3b55'}); const s = b.scene;
  const bot = robot(s, '#5aa9ff', [0.55, 0, -0.7]); bot.g.rotation.y = -0.2;
  const shield = mesh(s, new THREE.IcosahedronGeometry(1.45, 1), new THREE.MeshStandardMaterial({color: '#3ddc97', emissive: '#3ddc97', emissiveIntensity: 1.8, wireframe: true, transparent: true}), [0.55, 1.15, -0.7]);
  const shards = Array.from({length: 70}, () => mesh(s, new THREE.TetrahedronGeometry(0.12), glow('#3ddc97', 2)));
  const h = human(s, [-1.35, 0, 1.2]); h.g.rotation.y = 0.9;
  box(s, [0.7, 0.9, 0.5], mat('#333a4e', {metalness: 0.6}), [-0.6, 0.45, 1.35], 0.06);
  const lever = group(s, [-0.6, 0.92, 1.35]); box(lever, [0.09, 0.65, 0.09], mat('#dfe4ee', {metalness: 1}), [0, 0.3, 0], 0.03); mesh(lever, new THREE.SphereGeometry(0.13, 20, 14), glow('#ff3b55', 2.2), [0, 0.66, 0]);
  const c = sign(s, 2.6, 0.8, [0, 3.55, -1.3], (g, off) => { g.fillStyle = off ? '#3a0a12' : '#0a2a1c'; g.fillRect(0, 0, 780, 240); words(g, off ? 'MONITOR: OFF' : 'MONITOR: ON', 390, 125, 86, off ? '#ff6b81' : '#3ddc97'); });
  const cable = mesh(s, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.55, 0.3, -0.7), new THREE.Vector3(1.6, 0.15, 0.2), new THREE.Vector3(1.25, 2.4, -0.8)]), 60, 0.035, 8), glow('#ffc24a', 2.4));
  const globe = mesh(s, new THREE.SphereGeometry(0.42, 16, 12), new THREE.MeshStandardMaterial({color: '#ffc24a', emissive: '#ffc24a', emissiveIntensity: 1.8, wireframe: true}), [1.25, 2.45, -0.8]);
  return (t, M, shock) => {
    const d = t - M.pull, off = d >= 0;
    lever.rotation.z = 0.7 - 1.4 * ease((d + 0.18) / 0.18); h.arm.rotation.z = 1.4 + 0.4 * ease((d + 0.18) / 0.18); h.arm.rotation.x = -0.8;
    shield.visible = !off; shield.rotation.set(t * 0.3, t * 0.5, 0);
    shards.forEach((o, i) => { o.visible = off && d < 2; const a = rnd(i) * 6.283, v = 1 + rnd(i + 1) * 3; o.position.set(0.55 + Math.cos(a) * (1.3 + d * v), 1.15 + (rnd(i + 2) - 0.5) * 2.4 + d * 1.5 - d * d * 4, -0.7 + Math.sin(a) * (1.2 + d * v * 0.5)); o.rotation.set(t * 6 + i, t * 4, 0); });
    const u = ease((d - 0.5) / 0.6); cable.visible = globe.visible = u > 0; globe.scale.setScalar(pop(u)); globe.rotation.y = t;
    c.set(off); bot.bob(t * (off ? 2 : 0.7));
    shoot(b.cam, [-1.9, 2.3, 8.6], [-0.5, 3.0, 8.2], t / 3.9, [0, 1.8, 0], t, shock); return {scene: s, cam: b.cam, vol: null};
  };
};
// ---------------- quiet flashback: poetry before anyone asked
const first = () => {
  const b = base({bg: '#0a1230', floor: '#16204a', key: '#cfe0ff', keyI: 90, rim: '#5aa9ff'}); const s = b.scene;
  const r = robot(s, '#b49bff', [-0.35, 0, 0]); r.g.rotation.y = 0.55;
  box(s, [1.9, 0.1, 0.9], mat('#3a2a4a'), [0.35, 0.72, 0.75], 0.04);
  const c = sign(s, 1.9, 2.3, [0.55, 2.4, -0.7], (g, n) => { g.fillStyle = '#fff3da'; g.fillRect(0, 0, 570, 690); g.fillStyle = '#5a3f73'; for (let i = 0; i < 12; i++) { const w = clamp(n - i) * (300 + (i * 97) % 170); g.fillRect(60, 80 + i * 49, w, 13); } });
  const pg = pages(s, 7);
  return (t, M, shock) => { c.set(t * 4.5); r.bob(t); r.arms[1].rotation.x = -1.4 + Math.sin(t * 10) * 0.25; pg.forEach((p, i) => { p.position.set(-1.6 + rnd(i) * 3.2, 0.4 + ((rnd(i + 3) * 3 + t * 0.5) % 3.4), -0.2 + rnd(i + 6)); p.rotation.set(t * 0.6 + i, i, t * 0.4); }); shoot(b.cam, [-2.4, 2.9, 7.4], [-1.2, 2.6, 6.8], t / 2.8, [0.1, 1.75, 0], t, shock); return {scene: s, cam: b.cam, vol: null}; };
};
// ---------------- verdict: the scale
const verdict = () => {
  const b = base({bg: '#1d1234', floor: '#2b1d4c', key: '#ffe6c0', rim: '#ff6b9d'}); const s = b.scene;
  const gold = mat('#ffd27a', {metalness: 0.9, roughness: 0.25});
  mesh(s, new THREE.CylinderGeometry(0.1, 0.22, 2.5, 20), gold, [0, 1.25, 0]); mesh(s, new THREE.SphereGeometry(0.19, 20, 14), glow('#ffc24a', 2), [0, 2.6, 0]);
  const beam = group(s, [0, 2.5, 0]); box(beam, [2.8, 0.1, 0.12], gold, [0, 0, 0], 0.04);
  const pans = [-1.3, 1.3].map((x) => { const g = group(s); mesh(g, new THREE.CylinderGeometry(0.62, 0.62, 0.08, 40), gold); return {g, x}; });
  const bot = robot(pans[0].g, '#5aa9ff', [0, 0.04, 0]); bot.g.scale.setScalar(0.62);
  const man = human(pans[1].g, [0, 0.04, 0]); man.g.scale.setScalar(0.52);
  const rings = [0, 1].map(() => mesh(s, new THREE.TorusGeometry(0.2, 0.045, 16, 48), gold));
  const q = sign(s, 2.5, 0.75, [0, 4.0, -0.5], (g, f) => { g.fillStyle = f ? '#ffc24a' : '#140c26'; g.fillRect(0, 0, 750, 225); words(g, f ? 'FOLLOW +' : 'GALTI KISKI?', 375, 118, 86, f ? '#1a1030' : '#ffffff'); });
  return (t, M, shock) => { const tilt = Math.sin(t * 2.3) * 0.2; beam.rotation.z = tilt; pans.forEach((p) => p.g.position.set(Math.cos(tilt) * p.x, 2.5 + Math.sin(tilt) * p.x - 1.15, 0)); bot.bob(t); rings.forEach((r, i) => { r.position.set(-0.13 + i * 0.26, 3.15, 0.2); r.rotation.y = t * 1.5 + i; }); q.set(t > M.follow - 0.1); shoot(b.cam, [1.2, 3.0, 10.4], [0, 2.5, 8.8], t / 3.8, [0, 2.05, 0], t, shock); return {scene: s, cam: b.cam, vol: null}; };
};
const wrap = (f) => ({create: () => f()});
export default Object.fromEntries(Object.entries({hook, baby, task, order, poetry, praise, daughter, clock, wedding, fail, twist, first, verdict}).map(([k, f]) => [k, wrap(f)]));
