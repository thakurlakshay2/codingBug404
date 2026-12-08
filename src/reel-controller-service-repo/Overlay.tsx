import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, TOPIC, beats, bs, clamp01, cues} from './timeline';
import {MONO, SANS} from './fonts';
import {EV, FLASHES, cs} from './scene/flights';

const STEP_IDS = ['mess', 'break', 'controller', 'service', 'repo', 'win'];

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

// ------------------------------------------------------------ step chip (top)
export const StepChip: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const beat = beats.find((b) => t >= b.start && t < b.end);
  if (!beat) return null;
  const step = STEP_IDS.indexOf(beat.id);
  if (step < 0) return null;
  const p = spring({frame: frame - beat.start * fps, fps, config: {damping: 14, stiffness: 140}});
  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        right: 70,
        top: 200,
        transform: `translateY(${(1 - p) * -40}px)`,
        opacity: p,
        fontFamily: SANS,
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
        <div
          style={{
            background: beat.accent,
            color: C.BG,
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 34,
            padding: '8px 22px',
            borderRadius: 40,
          }}
        >
          STEP {step + 1}/6
        </div>
        <div style={{color: C.INK, fontWeight: 800, fontSize: 56}}>{beat.title}</div>
      </div>
      <div style={{display: 'flex', gap: 10, marginTop: 20}}>
        {STEP_IDS.map((id, i) => (
          <div
            key={id}
            style={{
              flex: 1,
              height: 8,
              borderRadius: 4,
              background: i <= step ? beat.accent : C.LINE,
              opacity: i <= step ? 1 : 0.7,
            }}
          />
        ))}
      </div>
    </div>
  );
};

// ------------------------------------------------------------ hook title
export const HookTitle: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const end = bs('mess') - 0.2;
  if (t > end + 0.5) return null;
  const inP = spring({frame, fps, config: {damping: 14, stiffness: 120}});
  const out = 1 - clamp01((t - end) / 0.5);
  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 60,
        top: 250,
        textAlign: 'center',
        opacity: inP * out,
        transform: `translateY(${(1 - inP) * 40}px)`,
      }}
    >
      <div
        style={{
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: 92,
          color: C.MID,
          textShadow: `0 0 36px ${C.MID}88`,
        }}
      >
        OrderController
      </div>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 62, color: C.INK, marginTop: 6}}>
        Sab kuch ek hi class mein?
      </div>
    </div>
  );
};

// ------------------------------------------------------------ comment prompt
export const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const start = cs('outro', 1);
  if (t < start - 0.2) return null;
  const topics = ['REST', 'JWT', 'Docker', 'Queue'];
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 250, textAlign: 'center', fontFamily: SANS}}>
      <div
        style={{
          color: C.INK,
          fontWeight: 800,
          fontSize: 60,
          opacity: clamp01((t - start) / 0.3),
        }}
      >
        Agla topic?
      </div>
      <div style={{display: 'flex', justifyContent: 'center', gap: 18, marginTop: 24, flexWrap: 'wrap'}}>
        {topics.map((name, i) => {
          const p = spring({frame: frame - (start + 0.15 + i * 0.12) * fps, fps, config: {damping: 11, stiffness: 160}});
          return (
            <div
              key={name}
              style={{
                fontFamily: MONO,
                fontWeight: 700,
                fontSize: 42,
                color: C.BG,
                background: [C.LOW, C.OK, C.MID, C.VIOLET][i],
                padding: '10px 28px',
                borderRadius: 40,
                transform: `scale(${p})`,
                boxShadow: `0 0 30px ${[C.LOW, C.OK, C.MID, C.VIOLET][i]}77`,
              }}
            >
              {name}
            </div>
          );
        })}
      </div>
    </div>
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
  // quick colour pulses: red when the class crashes, green when it splits
  return (
    <>
      {FLASHES.map((f, i) => {
        const o = interpolate(t, [f.at, f.at + 0.08, f.at + 0.5], [0, f.peak, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        if (o <= 0.001) return null;
        return <AbsoluteFill key={i} style={{background: f.color, opacity: o, mixBlendMode: 'screen', pointerEvents: 'none'}} />;
      })}
    </>
  );
};
