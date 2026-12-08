import {C, clamp01} from '../timeline';
import {MONO, SANS} from '../fonts';
import {EV, P, X} from './events';

export const SCREEN_W = 512;
export const SCREEN_H = 1024;

function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

type Mode = 'page' | 'loading' | 'error';
function modeAt(t: number): Mode {
  if (t >= EV.downAt && t < EV.recoverAt) return 'error';
  if (t >= EV.recoverAt && t < EV.restored) return 'loading';
  if (t >= EV.waitAgain && t < EV.downAt) return 'loading';
  if (t >= EV.hangAt && t < EV.pageBack) return 'loading';
  return 'page';
}

// the little "how long did it take" badge, set by the last answer that reached the phone
const BADGES: [number, string, string][] = [
  [EV.pageBack, '3.0 s', C.HIGH],
  [EV.hitLanded, '1 ms', C.OK],
  [EV.missLanded, '100 ms', C.MID],
  [EV.ratioHit, '1 ms', C.OK],
  [EV.ratioMiss, '100 ms', C.MID],
  [EV.round99, '2 ms', C.OK],
];
function badgeAt(t: number): [string, string] | null {
  let hit: [string, string] | null = null;
  for (const [at, text, color] of BADGES) if (t >= at) hit = [text, color];
  return hit;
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

  // header pill
  g.fillStyle = '#16203a';
  rr(g, 20, 78, SCREEN_W - 40, 96, 48);
  g.fill();
  g.strokeStyle = C.MID;
  g.lineWidth = 4;
  g.stroke();
  g.fillStyle = C.MID;
  g.font = `700 46px ${MONO}`;
  g.textAlign = 'center';
  g.fillText('SALE LIVE', SCREEN_W / 2, 140);

  const mode = modeAt(t);
  const price = t >= EV.fresh ? 'Rs 799' : 'Rs 999';
  const stale = t >= EV.staleLanded && t < EV.fresh;

  // product card
  g.fillStyle = '#121b33';
  rr(g, 20, 200, SCREEN_W - 40, 780, 30);
  g.fill();
  const grad = g.createLinearGradient(40, 220, SCREEN_W - 40, 560);
  grad.addColorStop(0, '#2a4d8f');
  grad.addColorStop(1, '#6a4fc2');
  g.fillStyle = grad;
  rr(g, 40, 220, SCREEN_W - 80, 330, 22);
  g.fill();
  // abstract "shoe": two rounded blocks, nothing branded
  g.fillStyle = 'rgba(238,242,251,0.9)';
  rr(g, 110, 400, 290, 90, 40);
  g.fill();
  g.fillStyle = 'rgba(238,242,251,0.65)';
  rr(g, 150, 330, 150, 100, 36);
  g.fill();

  g.fillStyle = C.INK;
  g.font = `800 56px ${SANS}`;
  g.textAlign = 'left';
  g.fillText('Sneakers', 48, 640);

  g.fillStyle = stale ? C.HIGH : C.OK;
  g.font = `700 84px ${MONO}`;
  g.fillText(price, 48, 750);

  if (stale || (t >= EV.fresh && t < EV.fresh + 3.0)) {
    const col = stale ? C.HIGH : C.OK;
    g.fillStyle = col;
    rr(g, 300, 690, 170, 64, 32);
    g.fill();
    g.fillStyle = '#0b1224';
    g.font = `700 38px ${MONO}`;
    g.textAlign = 'center';
    g.fillText(stale ? 'stale' : 'fresh', 385, 735);
  }

  g.fillStyle = C.MID;
  rr(g, 48, 800, SCREEN_W - 96, 130, 32);
  g.fill();
  g.fillStyle = '#0b1224';
  g.font = `800 58px ${SANS}`;
  g.textAlign = 'center';
  g.fillText('Buy now', SCREEN_W / 2, 886);

  // load-time badge on the picture
  const badge = mode === 'page' ? badgeAt(t) : null;
  if (badge) {
    g.fillStyle = 'rgba(7,11,24,0.85)';
    rr(g, SCREEN_W - 230, 236, 170, 64, 32);
    g.fill();
    g.strokeStyle = badge[1];
    g.lineWidth = 4;
    g.stroke();
    g.fillStyle = badge[1];
    g.font = `700 38px ${MONO}`;
    g.textAlign = 'center';
    g.fillText(badge[0], SCREEN_W - 145, 281);
  }

  if (mode === 'loading') {
    g.fillStyle = 'rgba(8,13,28,0.88)';
    rr(g, 20, 200, SCREEN_W - 40, 780, 30);
    g.fill();
    const p = t * 1.1;
    g.strokeStyle = t >= EV.waitAgain ? C.HIGH : C.LOW;
    g.lineWidth = 18;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(SCREEN_W / 2, 480, 100, p * 6, p * 6 + 4.2);
    g.stroke();
    g.fillStyle = C.MUTED;
    g.font = `700 44px ${MONO}`;
    g.textAlign = 'center';
    g.fillText(t >= EV.waitAgain ? 'waiting...' : 'loading...', SCREEN_W / 2, 660);
    if (t >= EV.stopwatchStart && t < EV.pageBack) {
      const sec = clamp01((t - EV.stopwatchStart) / (EV.pageBack - EV.stopwatchStart)) * 3.0;
      g.fillStyle = C.HIGH;
      g.font = `700 92px ${MONO}`;
      g.fillText(sec.toFixed(1) + ' s', SCREEN_W / 2, 800);
    }
  }

  if (mode === 'error') {
    g.fillStyle = 'rgba(40,8,18,0.94)';
    rr(g, 20, 200, SCREEN_W - 40, 780, 30);
    g.fill();
    g.fillStyle = C.HIGH;
    g.font = `800 170px ${MONO}`;
    g.textAlign = 'center';
    g.fillText('503', SCREEN_W / 2, 520);
    g.fillStyle = C.INK;
    g.font = `800 60px ${SANS}`;
    g.fillText('site busy', SCREEN_W / 2, 650);
    g.fillStyle = C.MUTED;
    g.font = `700 40px ${MONO}`;
    g.fillText('try again later', SCREEN_W / 2, 730);
  }

  // refresh taps in the hook: three quick ripples around the button
  const tap = t - EV.refreshTap;
  if (tap > 0 && tap < 1.4) {
    for (let i = 0; i < 3; i++) {
      const q = clamp01((tap - i * 0.3) / 0.5);
      if (q <= 0 || q >= 1) continue;
      g.strokeStyle = C.MID;
      g.globalAlpha = 1 - q;
      g.lineWidth = 8;
      g.beginPath();
      g.arc(SCREEN_W / 2, 865, 40 + q * 140, 0, Math.PI * 2);
      g.stroke();
      g.globalAlpha = 1;
    }
  }
  // keep unused imports honest
  void P;
  void X;
}
