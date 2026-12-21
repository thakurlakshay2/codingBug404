import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, TOPIC, beats, bs, clamp01, cues, ev} from './timeline';
import {MONO, SANS} from './fonts';

// LLD reel: four pattern slots. The fourth one stays red and locked ("?") from the hook until the Singleton beat (the open loop).
const SLOT: Record<string, number> = {fac: 0, pay: 1, obs: 2, trap: 3, race: 3, fix: 3};
const SLOTS = 4;

// ------------------------------------------------------------ kinetic subtitles
export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const cue = cues.find((c) => t >= c.start && t < c.end + 0.02);
  if (!cue) return null;

  const pop = spring({frame: frame - cue.start * fps, fps, config: {damping: 14, stiffness: 160}});
  const outFade = 1 - clamp01((t - (cue.end - 0.12)) / 0.12);

  return (
    <div
      style={{
        position: 'absolute',
        left: 90,
        right: 90,
        top: 1130,
        height: 330,
        display: 'flex',
        flexWrap: 'wrap',
        alignContent: 'center',
        justifyContent: 'center',
        gap: '6px 30px',
        opacity: outFade,
        transform: `translateY(${(1 - pop) * 26}px) scale(${0.96 + 0.04 * pop})`,
        fontFamily: SANS,
        fontWeight: 800,
        fontSize: 68,
        lineHeight: 1.12,
        textAlign: 'center',
      }}
    >
      {cue.words.map((w, i) => {
        const active = t >= w.t0 && t < w.t1;
        const spoken = t >= w.t1;
        const wp = spring({frame: frame - w.t0 * fps, fps, config: {damping: 10, stiffness: 220}});
        const scale = active ? 1 + 0.08 * wp : 1;
        const color = w.hl ? cue.accent : C.INK;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              color,
              opacity: spoken || active ? 1 : 0.5,
              transform: `scale(${scale})`,
              textShadow: w.hl
                ? `0 0 28px ${cue.accent}aa, 0 4px 0 rgba(0,0,0,.55)`
                : '0 4px 0 rgba(0,0,0,.6), 0 0 18px rgba(0,0,0,.7)',
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------ topic strip (visible for the whole video)
// People forget what the reel is about after a few seconds, so the topic stays at the top.
export const TOPIC_Y = 120;
export const TopicBar: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (!TOPIC) return null;
  const p = spring({frame: frame - 0.1 * fps, fps, config: {damping: 16, stiffness: 140}});
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: TOPIC_Y,
        display: 'flex',
        justifyContent: 'center',
        opacity: p,
        transform: `translateY(${(1 - p) * -20}px)`,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          background: 'rgba(20,28,48,0.82)',
          border: `3px solid ${C.LINE}`,
          borderRadius: 44,
          padding: '8px 30px 8px 12px',
        }}
      >
        <div
          style={{
            background: C.MID,
            color: C.BG,
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 28,
            padding: '6px 18px',
            borderRadius: 30,
          }}
        >
          TOPIC
        </div>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 46, color: C.INK, whiteSpace: 'nowrap'}}>{TOPIC}</div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------ pattern chip (top): 4 slots, the 4th is a locked "?" until its beat
export const StepChip: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const beat = beats.find((b) => t >= b.start && t < b.end);
  if (!beat || beat.id === 'outro') return null;
  const inHook = beat.id === 'hook';
  const step = inHook ? -1 : SLOT[beat.id];
  const p = spring({frame: frame - (inHook ? 0.2 : beat.start) * fps, fps, config: {damping: 14, stiffness: 140}});
  const lp = ev('locked.pulse').t;
  const pulse = inHook ? clamp01(1 - Math.abs(t - lp - 0.3) / 0.5) : 0;
  const blink = 0.55 + 0.45 * Math.sin(t * 5);
  const lockedNow = step < 3; // the fourth slot is still a secret
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: 200, transform: `translateY(${(1 - p) * -40}px)`, opacity: p, fontFamily: SANS}}>
      {!inHook && (
        <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
          <div style={{background: beat.accent, color: C.BG, fontFamily: MONO, fontWeight: 700, fontSize: 34, padding: '8px 22px', borderRadius: 40}}>
            PATTERN {step + 1}/{SLOTS}
          </div>
          <div style={{color: C.INK, fontWeight: 800, fontSize: 56}}>{beat.title}</div>
        </div>
      )}
      <div style={{display: 'flex', gap: 10, marginTop: inHook ? 6 : 20}}>
        {Array.from({length: SLOTS}).map((_, i) => {
          const last = i === SLOTS - 1;
          const done = i <= step;
          const locked = last && lockedNow;
          return (
            <div
              key={i}
              style={{
                flex: 1,
                height: locked ? 30 : 8,
                borderRadius: locked ? 10 : 4,
                background: locked ? C.HIGH : done ? beat.accent : C.LINE,
                opacity: locked ? 0.55 + 0.45 * Math.max(blink * (inHook ? 0.6 : 1), pulse) : done ? 1 : 0.7,
                boxShadow: locked ? `0 0 ${18 + 26 * pulse}px ${C.HIGH}aa` : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: C.BG,
                fontFamily: MONO,
                fontWeight: 700,
                fontSize: 24,
                transform: locked ? `scaleY(${1 + 0.25 * pulse})` : 'none',
              }}
            >
              {locked ? '?' : ''}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ------------------------------------------------------------ hook title
export const HookTitle: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const end = bs('fac') - 0.2;
  if (t > end + 0.5) return null;
  const inP = spring({frame, fps, config: {damping: 14, stiffness: 120}});
  const out = 1 - clamp01((t - end) / 0.5);
  const rs = ev('hook.riser');
  const beat = clamp01(1 - Math.abs(t - (rs.t + 0.5)) / 0.6);
  return (
    <div
      style={{
        position: 'absolute',
        left: 50,
        right: 50,
        top: 290,
        textAlign: 'center',
        opacity: inP * out,
        transform: `translateY(${(1 - inP) * 40}px) scale(${1 + 0.04 * beat})`,
      }}
    >
      <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 84, lineHeight: 1.02, color: C.MID, textShadow: `0 0 36px ${C.MID}88`}}>
        EV CHARGING
        <br />
        STATION
      </div>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 58, color: C.INK, marginTop: 14}}>Kaunsa pattern lagaoge?</div>
    </div>
  );
};

// ------------------------------------------------------------ closing list + comment prompt
const PATTERNS = ['Factory', 'Abstract Factory', 'Builder', 'Singleton', 'Strategy', 'Observer', 'Decorator', 'Adapter'];
export const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const start = bs('outro') + 0.9;
  if (t < bs('outro') + 0.5) return null;
  const cols = [C.LOW, C.OK, C.MID, C.VIOLET];
  const badge = spring({frame: frame - ev('cta.pop').t * fps, fps, config: {damping: 11, stiffness: 150}});
  const glow = 0.6 + 0.4 * Math.sin(t * 5);
  return (
    <>
      <div style={{position: 'absolute', left: 50, right: 50, top: 290, textAlign: 'center', fontFamily: SANS}}>
        <div style={{color: C.INK, fontWeight: 800, fontSize: 54, opacity: clamp01((t - start) / 0.3)}}>Interview mein ye sab poochte hain</div>
        <div style={{display: 'flex', justifyContent: 'center', gap: '14px 14px', marginTop: 22, flexWrap: 'wrap'}}>
          {PATTERNS.map((name, i) => {
            const p = spring({frame: frame - ev('pill.' + (i + 1)).t * fps, fps, config: {damping: 11, stiffness: 160}});
            const c = cols[i % 4];
            return (
              <div
                key={name}
                style={{
                  fontFamily: MONO,
                  fontWeight: 700,
                  fontSize: 38,
                  color: C.BG,
                  background: c,
                  padding: '9px 24px',
                  borderRadius: 40,
                  transform: `scale(${p})`,
                  boxShadow: `0 0 26px ${c}77`,
                }}
              >
                {name}
              </div>
            );
          })}
        </div>
      </div>
      {t >= ev('cta.pop').t - 0.05 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1000, display: 'flex', justifyContent: 'center', transform: `scale(${badge})`}}>
          <div
            style={{
              fontFamily: MONO,
              fontWeight: 700,
              fontSize: 64,
              color: C.BG,
              background: C.MID,
              padding: '14px 40px',
              borderRadius: 50,
              boxShadow: `0 0 ${30 + 30 * glow}px ${C.MID}aa`,
            }}
          >
            COMMENT "LLD"
          </div>
        </div>
      )}
    </>
  );
};

// ------------------------------------------------------------ vignette + readability gradient
export const Shade: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        'linear-gradient(180deg, rgba(7,11,24,.55) 0%, rgba(7,11,24,0) 22%, rgba(7,11,24,0) 52%, rgba(7,11,24,.82) 72%, rgba(7,11,24,.9) 100%)',
      pointerEvents: 'none',
    }}
  />
);

export const Flash: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  // red flash when the second instance appears (the signature moment), green when it is fixed
  const d = ev('dup').t;
  const f = ev('fixed').t;
  const red = interpolate(t, [d, d + 0.06, d + 0.55], [0, 0.34, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const green = interpolate(t, [f, f + 0.08, f + 0.5], [0, 0.2, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <>
      <AbsoluteFill style={{background: C.HIGH, opacity: red, mixBlendMode: 'screen', pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: C.OK, opacity: green, mixBlendMode: 'screen', pointerEvents: 'none'}} />
    </>
  );
};
