// All text is screen-space HTML: topic strip, IST clock, evidence cards, stamps, departure board, subtitles.
import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, TOPIC, clamp01, cues, ev} from './timeline';
import {MONO, SANS} from './fonts';
import {HERO, project} from './cam';

const useT = () => { const f = useCurrentFrame(); const {fps} = useVideoConfig(); return {t: f / fps, f, fps}; };
const usePop = (at: number, damping = 13) => { const {f, fps} = useT(); return spring({frame: f - at * fps, fps, config: {damping, stiffness: 170, mass: 0.7}}); };
const win = (t: number, a: number, b: number, fade = 0.25) => clamp01((t - a) / fade) * (1 - clamp01((t - b) / fade));
const panel: React.CSSProperties = {background: 'rgba(14,20,40,0.92)', border: '2px solid #2c3a66', borderRadius: 28, boxShadow: '0 30px 80px rgba(0,0,0,0.55)'};

const Top: React.FC = () => {
  const {t} = useT();
  // the incident clock (IST) advances with the story; values from the published timeline (UTC + 5:30)
  const stops: [number, string, string][] = [
    [ev('clock.pop').t, 'SUN 13 DEC', '22:50'],
    [ev('scan.stop').t, 'SUN 13 DEC', '23:55'],
    [ev('fix.hand').t, 'MON 14 DEC', '03:43'],
    [ev('cam.wide').t, 'MON 14 DEC', '—'],
    [ev('hours.pop').t, 'MON 14 DEC', '17:25'],
  ];
  const cur = [...stops].reverse().find((s) => t >= s[0]);
  return (
    <>
      <div style={{position: 'absolute', top: 96, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div style={{...panel, borderRadius: 60, padding: '16px 40px', font: `700 34px ${MONO}`, color: C.INK, display: 'flex', gap: 18, alignItems: 'center'}}>
          <span style={{width: 18, height: 18, borderRadius: 9, background: C.HIGH, opacity: 0.55 + 0.45 * Math.sin(t * 5)}} />{TOPIC}
        </div>
      </div>
      {cur && cur[2] !== '—' && (
        <div style={{position: 'absolute', top: 196, left: 0, right: 0, textAlign: 'center', font: `700 32px ${MONO}`, color: C.MID, textShadow: '0 2px 12px #000'}}>
          {cur[1]} · {cur[2]} IST
        </div>
      )}
    </>
  );
};

const Stamp: React.FC<{at: number; until: number; y: number; text: string; color: string; size?: number; rot?: number}> = ({at, until, y, text, color, size = 100, rot = -6}) => {
  const {t} = useT(); const p = usePop(at, 11);
  if (t < at || t > until + 0.3) return null;
  return (
    <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: win(t, at, until, 0.12)}}>
      <div style={{font: `800 ${size}px ${SANS}`, color, border: `9px solid ${color}`, borderRadius: 22, padding: '6px 36px', transform: `rotate(${rot}deg) scale(${2 - p})`, background: 'rgba(8,12,26,0.85)', letterSpacing: 2, whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  );
};

const Icon: React.FC<{kind: string; color: string}> = ({kind, color}) => (
  <svg width="150" height="150" viewBox="0 0 100 100" fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
    {kind === 'hacker' && <><path d="M22 88c2-20 14-28 28-28s26 8 28 28" /><path d="M28 50c-4-24 6-38 22-38s26 14 22 38c-8 10-36 10-44 0Z" /><path d="M39 36l8 4M61 36l-8 4" /></>}
    {kind === 'cable' && <><path d="M8 72c20 0 18-22 34-22" /><path d="M92 28c-20 0-18 22-34 22" /><path d="M46 38l4 10M56 56l5 10" /></>}
    {kind === 'update' && <><path d="M50 74V24M30 44l20-20 20 20" /><path d="M20 86h60" /></>}
    {kind === 'guard' && <><path d="M50 10l34 12v26c0 22-16 36-34 42-18-6-34-20-34-42V22Z" /><path d="M39 40c2-14 24-13 22 1-1 8-11 8-11 17M50 70v1" /></>}
    {kind === 'scan' && <><path d="M50 10l34 12v26c0 22-16 36-34 42-18-6-34-20-34-42V22Z" /><circle cx="47" cy="46" r="13" /><path d="M57 56l12 12" /></>}
  </svg>
);

const CARDS = [
  {k: 'hacker', name: 'HACKER', ev: 's1.pop', out: 'x1'},
  {k: 'cable', name: 'CABLE CUT', ev: 's2.pop', out: 'x2'},
  {k: 'update', name: 'NAYA UPDATE', ev: 's3.pop', out: 'x2'},
  {k: 'guard', name: '???', ev: 's4.pop', out: ''},
];
const Card: React.FC<{i: number}> = ({i}) => {
  const c = CARDS[i];
  const {t} = useT(); const p = usePop(ev(c.ev).t); const z = usePop(ev('card.zoom').t, 15); const s = usePop(c.out ? ev(c.out).t : 1e6, 10);
  const end = ev('scan.start').t;
  if (t < ev('cam.lift').t + 0.2 || t > end) return null;
  const x = 90 + (i % 2) * 470, y = 560 + Math.floor(i / 2) * 400;
  const isG = i === 3;
  const zz = t >= ev('card.zoom').t ? z : 0;
  const shown = t >= ev(c.ev).t;
  const gone = !isG && c.out ? clamp01((t - ev(c.out).t - 0.2) / 0.3) : 0;
  const color = isG ? C.MID : C.INK;
  return (
    <div style={{...panel, position: 'absolute', left: x + (isG ? -235 * zz : 0), top: y + (isG ? -210 * zz : 0), width: 430, height: 370, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22,
      borderColor: isG ? C.MID : '#2c3a66', opacity: (1 - 0.6 * gone) * (isG ? 1 : 1 - zz) * (1 - clamp01((t - end + 0.25) / 0.25)),
      transform: shown ? `perspective(900px) rotateY(${(1 - p) * 90}deg) scale(${1 + (isG ? 0.35 * zz : 0)})` : 'none'}}>
      {shown ? <><Icon kind={isG && zz > 0.5 ? 'scan' : c.k} color={color} /><div style={{font: `800 46px ${SANS}`, color}}>{isG && zz > 0.5 ? 'GUARD ?' : c.name}</div></> : <div style={{font: `800 110px ${SANS}`, color: '#2c3a66'}}>{i + 1}</div>}
      {c.out && t >= ev(c.out).t && <div style={{position: 'absolute', font: `800 130px ${SANS}`, color: C.HIGH, border: `10px solid ${C.HIGH}`, borderRadius: 20, padding: '0 28px', transform: `rotate(-14deg) scale(${2 - s})`}}>NO</div>}
    </div>
  );
};

const Pause: React.FC = () => {
  const {t} = useT();
  const a = cues.find((c) => c.plain.startsWith('Chaar'))!;
  const o = win(t, a.start, ev('x1').t - 0.6);
  if (o <= 0) return null;
  return <div style={{position: 'absolute', top: 350, left: 0, right: 0, textAlign: 'center', opacity: o, font: `800 62px ${SANS}`, color: C.INK, textShadow: '0 4px 24px #000'}}>Tumhara guess? <span style={{color: C.MID}}>1 · 2 · 3 · 4</span></div>;
};

const HeroTags: React.FC = () => {
  const {t} = useT(); const p = usePop(ev('agent.pop').t);
  const o = win(t, ev('agent.pop').t, ev('cam.rise').t);
  if (o <= 0) return null;
  const a = project([HERO[0], HERO[1] + 0.3, HERO[2]], t);
  const dead = t > ev('wave.dark').t + 0.2;
  const col = dead ? C.HIGH : C.OK;
  return (
    <div style={{opacity: o}}>
      <svg width="1080" height="1920" style={{position: 'absolute'}}><path d={`M${a.x + 40} ${a.y - 10} L ${a.x + 140} 470`} stroke={col} strokeWidth="4" fill="none" /></svg>
      <div style={{...panel, position: 'absolute', top: 340, right: 70, padding: '20px 34px', borderColor: col, transform: `scale(${p})`}}>
        <div style={{font: `700 44px ${MONO}`, color: C.INK}}>HOST AGENT</div>
        <div style={{font: `600 34px ${SANS}`, color: col}}>{dead ? 'band ho gaya' : 'server ki health monitor'}</div>
      </div>
    </div>
  );
};

const Rule: React.FC = () => {
  const {t} = useT(); const p = usePop(ev('rule.pop').t);
  const o = win(t, ev('rule.pop').t, ev('cam.wide').t - 0.2);
  if (o <= 0) return null;
  return (
    <div style={{...panel, position: 'absolute', top: 420, left: 120, right: 120, padding: '40px 50px', opacity: o, transform: `translateY(${(1 - p) * 60}px)`, borderColor: C.VIOLET}}>
      <div style={{font: `700 32px ${MONO}`, color: C.VIOLET, marginBottom: 24}}>SAFETY RULE</div>
      {[['Agent band', C.HIGH], ['Server offline', C.HIGH], ['Verify', C.MID], ['Tab online', C.OK]].map(([s, c], i) => (
        <div key={s} style={{font: `800 52px ${SANS}`, color: c, opacity: clamp01((t - (i === 3 ? ev('rule.step').t : ev('rule.pop').t + i * 0.55)) / 0.2)}}>{i ? '→ ' : ''}{s}</div>
      ))}
    </div>
  );
};

const Count: React.FC = () => {
  const {t} = useT();
  const o = win(t, ev('count.run').t, ev('board.pop').t - 0.1, 0.2);
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', top: 480, left: 0, right: 0, textAlign: 'center', opacity: o, textShadow: '0 6px 30px #000'}}>
      <div style={{font: `800 320px ${SANS}`, color: C.HIGH, lineHeight: 1}}>{Math.round(25 * clamp01((t - ev('count.run').t) / 0.8))}</div>
      <div style={{font: `800 56px ${SANS}`, color: C.INK}}>services affected</div>
    </div>
  );
};

const Board: React.FC = () => {
  const {t} = useT(); const p = usePop(ev('board.pop').t);
  const o = win(t, ev('board.pop').t, ev('cam.orbit').t - 0.1, 0.2);
  if (o <= 0) return null;
  const rows = [['Delhi', 'Mumbai'], ['Bengaluru', 'Pune'], ['Hyderabad', 'Delhi'], ['Chennai', 'Kolkata'], ['Mumbai', 'Goa']];
  const flip = ev('cancel.flip').t;
  const n = Math.round(287 * clamp01((t - flip) / 1.1));
  return (
    <div style={{...panel, position: 'absolute', top: 330, left: 70, right: 70, padding: '34px 40px', opacity: o, transform: `translateY(${(1 - p) * -200}px)`, background: '#05070f'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', font: `700 34px ${MONO}`, color: C.MUTED, marginBottom: 18}}><span>DEPARTURES</span><span>illustration</span></div>
      {rows.map(([a, b], i) => {
        const at = flip + i * 0.2, c = t >= at;
        return (
          <div key={i} style={{display: 'flex', justifyContent: 'space-between', borderTop: '2px solid #1a2340', padding: '17px 0', font: `700 36px ${MONO}`, color: C.MID}}>
            <span>{a} → {b}</span>
            <span style={{color: c ? C.HIGH : C.OK, display: 'inline-block', transform: `scaleY(${c ? clamp01((t - at) / 0.15) : 1})`}}>{c ? 'CANCELLED' : 'ON TIME'}</span>
          </div>
        );
      })}
      <div style={{marginTop: 20, textAlign: 'center', font: `800 130px ${SANS}`, color: C.HIGH, lineHeight: 1.1}}>{n}</div>
      <div style={{textAlign: 'center', font: `600 36px ${SANS}`, color: C.INK}}>IndiGo flights cancelled, Monday</div>
    </div>
  );
};

const Hours: React.FC = () => {
  const {t} = useT(); const p = usePop(ev('hours.pop').t, 11);
  const start = ev('green.wave').t;
  const o = win(t, start, ev('cam.final').t - 0.15, 0.2);
  if (o <= 0) return null;
  const h = 18.5 * clamp01((t - start) / Math.max(0.5, ev('hours.pop').t - start));
  return (
    <div style={{position: 'absolute', top: 420, left: 0, right: 0, textAlign: 'center', opacity: o, textShadow: '0 6px 30px #000'}}>
      <div style={{font: `800 250px ${SANS}`, color: C.OK, lineHeight: 1, transform: `scale(${t >= ev('hours.pop').t ? 0.85 + 0.15 * p : 0.85})`}}>{h.toFixed(1)}</div>
      <div style={{font: `800 60px ${SANS}`, color: C.INK}}>ghante</div>
    </div>
  );
};

const Lesson: React.FC = () => {
  const {t} = useT();
  const o = win(t, ev('batch.1').t, ev('cta.pop').t - 0.1, 0.2);
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', top: 400, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 34, opacity: o}}>
      {[1, 2, 3].map((n) => {
        const on = t > ev(`batch.${n}`).t;
        return <div key={n} style={{...panel, width: 260, padding: '28px 0', textAlign: 'center', borderColor: on ? C.VIOLET : '#2c3a66', opacity: on ? 1 : 0.35}}><div style={{font: `700 30px ${MONO}`, color: C.MUTED}}>BATCH</div><div style={{font: `800 90px ${SANS}`, color: C.VIOLET}}>{n}</div></div>;
      })}
    </div>
  );
};

const Cta: React.FC = () => {
  const {t} = useT(); const p = usePop(ev('cta.pop').t);
  if (t < ev('cta.pop').t) return null;
  return (
    <div style={{position: 'absolute', top: 430, left: 90, right: 90, textAlign: 'center', transform: `scale(${p})`}}>
      <div style={{font: `800 92px ${SANS}`, color: C.INK, lineHeight: 1.1, textShadow: '0 6px 30px #000'}}>Tumhara suspect<br /><span style={{color: C.MID}}>kaun tha?</span></div>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 22, marginTop: 60}}>
        {['Cloud regions', 'Staged rollout', 'Single point of failure', 'Post-mortem'].map((s) => <div key={s} style={{...panel, borderRadius: 60, padding: '20px 36px', font: `600 38px ${SANS}`, color: C.INK}}>{s}</div>)}
      </div>
      <div style={{font: `600 34px ${SANS}`, color: C.MUTED, marginTop: 30, textShadow: '0 2px 12px #000'}}>Next topic comment karo</div>
    </div>
  );
};

const Captions: React.FC = () => {
  const {t} = useT();
  const cue = cues.find((c) => t >= c.start && t < c.end) ?? (t >= cues[cues.length - 1].start ? cues[cues.length - 1] : undefined);
  const p = usePop(cue ? cue.start : 0, 16);
  if (!cue) return null;
  return (
    <div style={{position: 'absolute', top: 1400, left: 80, right: 80, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'flex-start', gap: '4px 18px', transform: `translateY(${(1 - p) * 26}px)`, opacity: clamp01(p)}}>
      {cue.words.map((w, i) => {
        const on = t >= w.t0 && t < w.t1 + 0.08;
        return <span key={i} style={{font: `800 66px ${SANS}`, lineHeight: 1.22, color: on ? '#0b1020' : w.hl ? C.MID : C.INK, background: on ? C.MID : 'transparent', borderRadius: 14, padding: '0 10px', textShadow: on ? 'none' : '0 3px 6px #000, 0 0 30px #000'}}>{w.text}</span>;
      })}
    </div>
  );
};

export const Overlay: React.FC = () => {
  const {t} = useT();
  return (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 720, background: 'linear-gradient(rgba(5,8,18,0), rgba(5,8,18,0.88) 45%, rgba(5,8,18,0.92))'}} />
      <div style={{position: 'absolute', inset: 0, background: '#050812', opacity: 0.55 * Math.max(win(t, ev('cam.lift').t, ev('scan.start').t - 0.2, 0.4), win(t, ev('board.pop').t, ev('cam.orbit').t - 0.3), win(t, ev('cta.pop').t, 999))}} />
      <Top />
      <Stamp at={ev('crack').t} until={ev('title.pop').t - 0.1} y={500} text="KHUD HI GIRAYA" color={C.HIGH} size={92} />
      <Stamp at={ev('title.pop').t} until={ev('cam.swoop').t - 0.15} y={500} text="WHODUNIT" color={C.MID} size={140} />
      {[0, 1, 2, 3].map((i) => <Card key={i} i={i} />)}
      <Pause />
      <Stamp at={ev('bug.wake').t} until={ev('agent.pop').t - 0.1} y={330} text="SLEEPING BUG" color={C.HIGH} size={90} />
      <HeroTags />
      <Stamp at={ev('stuck').t} until={ev('rule.pop').t - 0.1} y={520} text="STILL OFFLINE" color={C.HIGH} size={100} />
      <Rule />
      <Count />
      <Board />
      <Hours />
      <Lesson />
      <Stamp at={ev('fix.pop').t} until={ev('cta.pop').t - 0.1} y={720} text="FIX: APRIL 2027" color={C.OK} size={86} rot={-4} />
      <Cta />
      <Captions />
    </>
  );
};
