import {C, bs, clamp01, ev} from '../timeline';
import {MONO, SANS} from '../fonts';

export const SCREEN_W = 512;
export const SCREEN_H = 1024;
const URL_TEXT = 'google.com';

function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

// Draws what the phone screen shows at time t (seconds). Called every frame.
// Text is large on purpose: on a vertical reel the phone is only a few hundred pixels tall.
export function drawPhone(g: CanvasRenderingContext2D, t: number) {
  g.clearRect(0, 0, SCREEN_W, SCREEN_H);
  g.fillStyle = '#0b1224';
  g.fillRect(0, 0, SCREEN_W, SCREEN_H);

  g.fillStyle = C.MUTED;
  g.font = `700 28px ${MONO}`;
  g.textAlign = 'left';
  g.fillText('9:41', 28, 50);
  g.textAlign = 'right';
  g.fillText('5G', SCREEN_W - 28, 50);

  const enterAt = ev('enter').t;
  const typed = Math.floor(Math.min(URL_TEXT.length, Math.max(0, (t - 0.5) / 0.17)));
  const urlText = URL_TEXT.slice(0, typed);
  const pressed = t > enterAt && t < enterAt + 0.35;

  // url bar
  g.fillStyle = '#16203a';
  rr(g, 20, 78, SCREEN_W - 40, 112, 56);
  g.fill();
  g.strokeStyle = pressed ? C.MID : C.LOW;
  g.lineWidth = 4;
  g.stroke();
  g.textAlign = 'left';
  g.fillStyle = C.INK;
  g.font = `700 50px ${MONO}`;
  g.fillText(urlText, 52, 152);
  if (t < enterAt && Math.floor(t * 3) % 2 === 0) {
    const cx = 52 + g.measureText(urlText).width + 4;
    g.fillStyle = C.MID;
    g.fillRect(cx, 108, 5, 62);
  }

  const renderStart = bs('render');
  const r = t - renderStart;

  if (t < renderStart + 0.2) {
    if (t < enterAt) {
      g.fillStyle = '#121b33';
      rr(g, 20, 740, SCREEN_W - 40, 264, 28);
      g.fill();
      g.fillStyle = pressed ? C.MID : C.LINE;
      rr(g, SCREEN_W - 230, 880, 190, 96, 24);
      g.fill();
      g.fillStyle = C.INK;
      g.font = `700 44px ${MONO}`;
      g.textAlign = 'center';
      g.fillText('Go ⏎', SCREEN_W - 135, 944);
    } else {
      const p = (t - enterAt) * 0.9;
      g.strokeStyle = C.LOW;
      g.lineWidth = 18;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(SCREEN_W / 2, 500, 100, p * 6, p * 6 + 4.2);
      g.stroke();
      g.fillStyle = C.MUTED;
      g.font = `700 44px ${MONO}`;
      g.textAlign = 'center';
      g.fillText('loading...', SCREEN_W / 2, 700);
      const bar = (t * 0.7) % 1;
      g.fillStyle = C.LOW;
      rr(g, 40 + bar * 300, 200, 140, 8, 4);
      g.fill();
    }
    return;
  }

  // ---- the page assembles in three layers: HTML -> CSS -> JS ----
  const html = clamp01(r / 0.6);
  const css = clamp01((r - 1.0) / 0.8);
  const js = clamp01((r - 2.0) / 0.8);

  const blocks: [number, number, number, number, string][] = [
    [40, 290, SCREEN_W - 80, 130, C.LOW],
    [40, 450, SCREEN_W - 80, 96, C.VIOLET],
    [40, 580, 200, 190, C.OK],
    [272, 580, 200, 190, C.MID],
    [40, 800, 200, 190, C.HIGH],
    [272, 800, 200, 190, C.LOW],
  ];

  blocks.forEach(([x, y, w, h, color], i) => {
    const a = clamp01(html * 1.6 - i * 0.12);
    if (a <= 0) return;
    rr(g, x, y, w, h, 6 + css * 30);
    if (css > 0) {
      g.globalAlpha = a * css * 0.3;
      g.fillStyle = color;
      g.fill();
    }
    g.globalAlpha = a;
    g.strokeStyle = color;
    g.lineWidth = 5;
    g.setLineDash(css < 0.5 ? [16, 12] : []);
    g.stroke();
    g.setLineDash([]);
    g.globalAlpha = 1;
  });

  if (html > 0.3) {
    g.globalAlpha = clamp01((html - 0.3) * 2);
    g.textAlign = 'center';
    g.fillStyle = css > 0.3 ? C.INK : C.MUTED;
    g.font = css > 0.3 ? `800 84px ${SANS}` : `500 50px ${MONO}`;
    g.fillText('Search', SCREEN_W / 2, css > 0.3 ? 382 : 370);
    g.globalAlpha = 1;
  }

  if (js > 0) {
    g.globalAlpha = js;
    g.fillStyle = C.INK;
    g.font = `700 36px ${MONO}`;
    g.textAlign = 'left';
    const label = 'Search the web';
    g.fillText(label, 70, 512);
    if (Math.floor(t * 2.5) % 2 === 0) {
      g.fillStyle = C.MID;
      g.fillRect(70 + g.measureText(label).width + 6, 480, 5, 44);
    }
    const pulse = 1 + 0.05 * Math.sin(t * 5);
    [[140, 675], [372, 675], [140, 895], [372, 895]].forEach(([cx, cy], i) => {
      g.fillStyle = [C.OK, C.MID, C.HIGH, C.LOW][i];
      g.beginPath();
      g.arc(cx, cy, 36 * pulse, 0, Math.PI * 2);
      g.fill();
    });
    g.globalAlpha = 1;
  }

  const chips: [string, string, number][] = [
    ['HTML', C.LOW, html],
    ['CSS', C.HIGH, css],
    ['JS', C.MID, js],
  ];
  let cx = 40;
  chips.forEach(([name, color, a]) => {
    if (a <= 0) return;
    g.globalAlpha = a;
    g.fillStyle = color;
    const w = name.length * 26 + 44;
    rr(g, cx, 222, w, 52, 26);
    g.fill();
    g.fillStyle = '#0b1224';
    g.font = `700 32px ${MONO}`;
    g.textAlign = 'center';
    g.fillText(name, cx + w / 2, 259);
    g.globalAlpha = 1;
    cx += w + 14;
  });
}
