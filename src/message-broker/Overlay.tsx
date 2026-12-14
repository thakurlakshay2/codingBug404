import React from 'react';
import {AbsoluteFill, random, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, TOPIC, beats, clamp01, cues} from './timeline';
import {MONO, SANS} from './fonts';
import {cue as cueAt, pop, ramp} from './scene/kit';

const useT = () => { const f = useCurrentFrame(); const {fps} = useVideoConfig(); const time = f / fps; const beat = beats.find((b) => time < b.end) ?? beats[beats.length - 1]; return {f, fps, time, beat, t: time - beat.start}; };

export const Captions: React.FC = () => {
  const {f, fps, time} = useT();
  const cue = cues.find((c) => time >= c.start && time < c.end);
  if (!cue) return null;
  // the first line is readable on frame 0 (cover frame)
  const p = cue.start === 0 ? 1 : spring({frame: f - cue.start * fps, fps, config: {damping: 14, stiffness: 160}});
  return (
    <div style={{position: 'absolute', left: 80, right: 80, top: 1140, height: 320, display: 'flex', flexWrap: 'wrap', alignContent: 'center', justifyContent: 'center', gap: '8px 30px', transform: `translateY(${(1 - p) * 26}px)`, fontFamily: SANS, fontWeight: 800, fontSize: 68, lineHeight: 1.12}}>
      {cue.words.map((w, i) => {
        const active = time >= w.t0 && time < w.t1;
        return (
          <span key={i} style={{display: 'inline-block', color: w.hl ? cue.accent : C.INK, opacity: time >= w.t0 ? 1 : 0.5, transform: `scale(${active ? 1.08 : 1})`, textShadow: w.hl ? `0 0 30px ${cue.accent}aa, 0 5px 0 rgba(0,0,0,.65)` : '0 5px 0 rgba(0,0,0,.7), 0 0 20px rgba(0,0,0,.8)'}}>{w.text}</span>
        );
      })}
    </div>
  );
};

export const TopicBar: React.FC = () => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 120, display: 'flex', justifyContent: 'center'}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 18, background: 'rgba(20,28,48,0.88)', border: `3px solid ${C.LINE}`, borderRadius: 44, padding: '8px 30px 8px 12px'}}>
      <div style={{background: C.MID, color: C.BG, fontFamily: MONO, fontWeight: 700, fontSize: 28, padding: '6px 18px', borderRadius: 30}}>TOPIC</div>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 46, color: C.INK, whiteSpace: 'nowrap'}}>{TOPIC}</div>
    </div>
  </div>
);

const ACTS = ['chain', 'crash', 'broker', 'why', 'sqs', 'kafka', 'pulsar', 'verdict'];
export const Chip: React.FC = () => {
  const {beat, t, time} = useT();
  const i = ACTS.indexOf(beat.id);
  if (i < 0) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 212, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: ['sqs', 'kafka', 'pulsar'].includes(beat.id) ? 66 : 38, color: beat.accent, textShadow: `0 0 34px ${beat.accent}88`, transform: `scale(${pop(t, 0)})`}}>{beat.title}</div>
      <div style={{display: 'flex', gap: 10}}>
        {ACTS.map((id, k) => <div key={id} style={{width: 74, height: 10, borderRadius: 5, background: C.LINE, overflow: 'hidden'}}><div style={{height: 10, background: beat.accent, width: `${100 * (k < i ? 1 : k > i ? 0 : clamp01((time - beat.start) / beat.dur))}%`}} /></div>)}
      </div>
    </div>
  );
};

const Stamp: React.FC<{text: string; color: string; y: number; s: number; size?: number; rot?: number}> = ({text, color, y, s, size = 96, rot = -4}) => s <= 0 ? null : (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center'}}>
    <span style={{display: 'inline-block', fontFamily: SANS, fontWeight: 800, fontSize: size, color, background: 'rgba(7,11,24,.88)', border: `7px solid ${color}`, borderRadius: 24, padding: '8px 36px', transform: `rotate(${rot}deg) scale(${s})`, boxShadow: `0 0 60px ${color}88`, whiteSpace: 'nowrap'}}>{text}</span>
  </div>
);

const ROWS: [string, string, string, number][] = [
  ['SQS', 'Simple task queue. Server AWS ka.', C.MID, 1],
  ['Kafka', 'Replay + bada event stream.', C.LOW, 2],
  ['Pulsar', 'Kai teams, kai regions.', C.VIOLET, 3],
];
const Card: React.FC<{t: number}> = ({t}) => (
  <div style={{position: 'absolute', left: 70, right: 70, top: 350, transform: `translateY(${(1 - pop(t, 0.1)) * 500}px)`, background: 'rgba(13,20,39,.95)', border: `4px solid ${C.LINE}`, borderRadius: 44, padding: '34px 40px 40px', boxShadow: '0 30px 90px rgba(0,0,0,.6)', fontFamily: SANS, color: C.INK}}>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
      <div style={{fontWeight: 800, fontSize: 62}}>Kaunsa broker?</div>
      <svg width="76" height="96" viewBox="0 0 76 96" style={{transform: `scale(${pop(t, 0.9)})`}}><path d="M8 6h60v84L38 66 8 90z" fill={C.MID} stroke={C.MID} strokeWidth="8" strokeLinejoin="round" /></svg>
    </div>
    {ROWS.map(([n, d, c, k]) => {
      const p = pop(t, cueAt('verdict', k));
      return (
        <div key={n} style={{marginTop: 28, borderLeft: `14px solid ${c}`, borderRadius: 20, background: C.PANEL, padding: '22px 30px', opacity: clamp01(p), transform: `translateX(${(1 - p) * 120}px)`}}>
          <div style={{fontWeight: 800, fontSize: 60, color: c}}>{n}</div>
          <div style={{fontWeight: 600, fontSize: 38, marginTop: 4}}>{d}</div>
        </div>
      );
    })}
    <div style={{marginTop: 28, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 32, color: C.MUTED}}>Starting point hai. Apni need dekho.</div>
  </div>
);

export const Fx: React.FC = () => {
  const {beat, t, time} = useT();
  const id = beat.id;
  const flash = (at: number, color: string, d = 0.35) => (t >= at && t < at + d ? <AbsoluteFill style={{background: color, opacity: 0.55 * (1 - (t - at) / d)}} /> : null);
  // light-streak cut between acts
  const cut = beats.slice(1).map((b) => b.start).find((s) => Math.abs(time - s) < 0.2);
  const cp = cut === undefined ? 0 : (time - cut + 0.2) / 0.4;
  const q3 = cueAt('cliff', 2);
  return (
    <>
      {id === 'crash' ? <AbsoluteFill style={{boxShadow: `inset 0 0 ${260 + 80 * Math.sin(t * 9)}px rgba(255,50,80,${0.75 * ramp(t, 0.3)})`}} /> : null}
      {id === 'crash' ? <Stamp text="TIGHT COUPLING" color={C.HIGH} y={940} size={88} s={pop(t, cueAt('crash', 2) + 0.1)} /> : null}
      {id === 'hook' ? <Stamp text="Paise kate?" color={C.MID} y={235} size={80} rot={-2} s={t < cueAt('hook', 2) ? 1 : 0} /> : null}
      {id === 'why' ? <Stamp text={t < cueAt('why', 1) ? 'DECOUPLING' : t < cueAt('why', 2) ? 'BUFFER' : 'FAN-OUT'} color={C.OK} y={340} size={80} rot={0} s={pop(t, t < cueAt('why', 1) ? 0.1 : t < cueAt('why', 2) ? cueAt('why', 1) : cueAt('why', 2))} /> : null}
      {id === 'verdict' ? <Card t={t} /> : null}
      {id === 'cliff' && t > 2.7 && t < q3 ? (
        <svg width="1080" height="1920" style={{position: 'absolute', opacity: 0.75}}>
          {Array.from({length: 11}, (_, i) => {
            let x = 540, y = 1000; const a = (i / 11) * Math.PI * 2;
            const pts = [`${x},${y}`];
            for (let k = 1; k < 6; k++) { x += Math.cos(a + (random(`k${i}${k}`) - 0.5)) * 170; y += Math.sin(a + (random(`j${i}${k}`) - 0.5)) * 170; pts.push(`${x},${y}`); }
            return <polyline key={i} points={pts.join(' ')} fill="none" stroke="#ffffff" strokeWidth={4} />;
          })}
        </svg>
      ) : null}
      {id === 'cliff' && t >= q3 ? (
        <AbsoluteFill style={{alignItems: 'center', fontFamily: SANS, fontWeight: 800, color: C.INK}}>
          <div style={{marginTop: 360, fontFamily: MONO, fontSize: 40, color: C.MUTED}}>NEXT REEL</div>
          <div style={{fontSize: 112, color: C.MID, textShadow: `0 0 50px ${C.MID}99`, transform: `scale(${pop(t, q3)})`}}>Idempotency</div>
          <div style={{fontSize: 50, marginTop: 10}}>Double payment kaise rokein?</div>
          <div style={{marginTop: 70, background: C.OK, color: '#06241a', fontSize: 68, padding: '22px 74px', borderRadius: 70, transform: `scale(${pop(t, q3 + 0.35) * (1 + 0.04 * Math.sin(t * 8))})`}}>+ Follow</div>
          <div style={{display: 'flex', gap: 60, marginTop: 50, fontSize: 46, transform: `scale(${pop(t, q3 + 0.7)})`}}>
            <span style={{color: C.HIGH}}>♥ Like</span><span style={{color: C.MID}}>▮ Save</span>
          </div>
        </AbsoluteFill>
      ) : null}
      {id === 'hook' ? flash(0.8, C.HIGH) : null}
      {id === 'crash' ? flash(2.9, '#ffffff', 0.25) : null}
      {id === 'broker' ? flash(1.1, C.MID, 0.45) : null}
      {id === 'cliff' ? flash(2.7, C.HIGH, 0.4) : null}
      {cut !== undefined ? <div style={{position: 'absolute', top: -300, bottom: -300, width: 520, left: -700 + cp * 2200, transform: 'skewX(-18deg)', background: `linear-gradient(90deg, transparent, ${beat.accent}cc, #ffffffee, ${beat.accent}cc, transparent)`, opacity: Math.sin(cp * Math.PI)}} /> : null}
      <AbsoluteFill style={{background: 'radial-gradient(75% 60% at 50% 40%, transparent 55%, rgba(3,5,12,.7) 100%)'}} />

    </>
  );
};
