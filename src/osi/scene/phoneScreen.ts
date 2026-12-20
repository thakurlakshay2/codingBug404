import {C, ev} from '../timeline';
import {MONO, SANS} from '../fonts';

export const SCREEN_W = 512;
export const SCREEN_H = 1024;

function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

// What the phone shows at time t (seconds). Text is 50 px or larger on this 512 px texture.
// States: spinner (hook to the break), red certificate error (break to fix), the reel playing (after the page loads).
export function drawPhone(g: CanvasRenderingContext2D, t: number) {
  g.clearRect(0, 0, SCREEN_W, SCREEN_H);
  g.fillStyle = '#0b1224';
  g.fillRect(0, 0, SCREEN_W, SCREEN_H);

  const barsAt = ev('bars').t;
  const breakAt = ev('break').t;
  const fixAt = ev('fix').t;
  const loadedAt = ev('loaded').t;
  const bad = t >= breakAt && t < fixAt;
  const fixed = t >= fixAt;
  const playing = t >= loadedAt;

  // wifi bars, filled one by one, then stay full
  const nbars = Math.min(4, Math.max(0, Math.floor((t - barsAt) / 0.18) + 1));
  for (let i = 0; i < 4; i++) {
    g.fillStyle = i < nbars ? C.LOW : '#273251';
    const h = 22 + i * 14;
    rr(g, 30 + i * 30, 96 - h, 20, h, 5);
    g.fill();
  }

  // the phone's own date: a clue from the very first frame
  g.textAlign = 'right';
  g.font = `800 52px ${MONO}`;
  g.fillStyle = bad ? C.HIGH : fixed ? C.OK : C.MUTED;
  g.fillText(fixed ? 'AUTO' : '2019', SCREEN_W - 28, 92);
  g.font = `700 30px ${MONO}`;
  g.fillStyle = C.MUTED;
  g.fillText('DATE', SCREEN_W - 28, 46);

  const cx = SCREEN_W / 2;
  const cy = 520;
  if (playing) {
    // a plain generic "reel" playing: gradient card, equalizer bars, progress line
    const gr = g.createLinearGradient(0, 160, 0, 940);
    gr.addColorStop(0, '#1f3a7a');
    gr.addColorStop(1, '#5a2a6e');
    g.fillStyle = gr;
    rr(g, 30, 160, SCREEN_W - 60, 780, 36);
    g.fill();
    g.fillStyle = C.INK;
    g.font = `800 84px ${SANS}`;
    g.textAlign = 'center';
    g.fillText('REEL', cx, 330);
    const k = t - loadedAt;
    for (let i = 0; i < 7; i++) {
      const hh = 40 + 110 * Math.abs(Math.sin(k * 6 + i * 1.1));
      g.fillStyle = [C.LOW, C.OK, C.MID, C.VIOLET][i % 4];
      rr(g, 70 + i * 58, 700 - hh, 36, hh, 10);
      g.fill();
    }
    g.fillStyle = 'rgba(255,255,255,.25)';
    rr(g, 70, 880, SCREEN_W - 140, 12, 6);
    g.fill();
    g.fillStyle = C.INK;
    rr(g, 70, 880, Math.min(SCREEN_W - 140, 40 + k * 60), 12, 6);
    g.fill();
    return;
  }

  // spinner (blue), turns red at the break
  const col = bad ? C.HIGH : fixed ? C.OK : C.LOW;
  g.lineWidth = 22;
  g.lineCap = 'round';
  g.strokeStyle = '#1b2748';
  g.beginPath();
  g.arc(cx, cy, 130, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = col;
  g.beginPath();
  const a0 = bad ? -Math.PI / 2 : t * 5;
  g.arc(cx, cy, 130, a0, a0 + (bad ? 1.2 : 1.9));
  g.stroke();

  g.textAlign = 'center';
  g.font = `800 62px ${SANS}`;
  g.fillStyle = bad ? C.HIGH : C.INK;
  g.fillText(bad ? 'CERT ERROR' : fixed ? 'Loading...' : 'Loading...', cx, 780);
  if (bad) {
    g.font = `800 150px ${SANS}`;
    g.fillStyle = C.HIGH;
    g.fillText('!', cx, cy + 52);
  }
}
