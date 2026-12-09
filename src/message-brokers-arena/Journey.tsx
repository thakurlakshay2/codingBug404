import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FontGate, MONO, SANS} from './fonts';
import {C, TOPIC, beats, bs, clamp01, cues} from './timeline';

const laneNames = [
  {name: 'KAFKA', color: C.KAFKA, detail: 'event log'},
  {name: 'PULSAR', color: C.PULSAR, detail: 'broker + storage'},
  {name: 'SQS', color: C.SQS, detail: 'managed queue'},
] as const;

const chip = (text: string, color: string, fontSize = 32) => ({
  background: color,
  color: C.BG,
  borderRadius: 40,
  padding: '9px 22px',
  fontFamily: MONO,
  fontSize,
  fontWeight: 800,
});

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const cue = cues.find((item) => t >= item.start && t < item.end + 0.02);
  if (!cue) return null;
  const pop = spring({frame: frame - cue.start * fps, fps, config: {damping: 14, stiffness: 160}});
  return (
    <div style={{position: 'absolute', left: 78, right: 78, top: 1350, height: 360, display: 'flex', flexWrap: 'wrap', alignContent: 'center', justifyContent: 'center', gap: '8px 24px', fontFamily: SANS, fontWeight: 800, fontSize: 64, lineHeight: 1.08, textAlign: 'center', textShadow: '0 5px 0 rgba(0,0,0,.7)', opacity: 1 - clamp01((t - (cue.end - 0.12)) / 0.12), transform: `scale(${0.96 + 0.04 * pop})`}}>
      {cue.words.map((word, i) => {
        const active = t >= word.t0 && t < word.t1;
        const spoken = t >= word.t1;
        return <span key={i} style={{color: word.hl ? cue.accent : C.INK, opacity: spoken || active ? 1 : 0.48, transform: active ? 'scale(1.08)' : 'scale(1)', display: 'inline-block'}}>{word.text}</span>;
      })}
    </div>
  );
};

const TopicBar: React.FC = () => (
  <div style={{position: 'absolute', top: 82, left: 38, right: 38, display: 'flex', justifyContent: 'center'}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 16, border: `3px solid ${C.LINE}`, background: 'rgba(16,25,43,.92)', borderRadius: 42, padding: '8px 24px 8px 10px', maxWidth: '100%'}}>
      <span style={chip('TOPIC', C.ACCENT, 26)}>TOPIC</span>
      <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 38, color: C.INK, whiteSpace: 'nowrap'}}>{TOPIC}</span>
    </div>
  </div>
);

const Packet: React.FC<{x: number; y: number; color: string; size?: number}> = ({x, y, color, size = 22}) => (
  <div style={{position: 'absolute', left: x - size, top: y - size, width: size * 2, height: size * 2, borderRadius: 9, background: '#fff', border: `5px solid ${color}`, boxShadow: `0 0 28px ${color}`, transform: 'rotate(45deg)'}} />
);

const ArenaVisual: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const beat = beats.find((item) => t >= item.start && t < item.end);
  if (!beat) return null;

  if (beat.id === 'hook') {
    const overload = clamp01((t - bs('hook')) / 7);
    return (
      <div style={{position: 'absolute', left: 110, right: 110, top: 330, height: 900}}>
        <div style={{position: 'absolute', left: 170, top: 120, width: 660, height: 760, borderRadius: '50% 50% 70px 70px', border: `8px solid ${C.DANGER}`, background: 'rgba(255,113,141,.08)', boxShadow: `0 0 70px ${C.DANGER}55`, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${overload * 82}%`, background: `linear-gradient(0deg, ${C.DANGER}99, ${C.SQS}55)`}} />
        </div>
        <div style={{position: 'absolute', left: 260, top: 230, fontFamily: MONO, fontSize: 56, fontWeight: 800, color: C.DANGER, textAlign: 'center', width: 480}}>DATABASE</div>
        {Array.from({length: 14}).map((_, i) => (
          <Packet key={i} x={260 + (i % 4) * 170} y={80 + i * 42 - ((frame * 3.5) % 80)} color={i % 3 === 0 ? C.SQS : C.ACCENT} size={16} />
        ))}
        <div style={{position: 'absolute', left: 215, top: 930, width: 650, height: 28, borderRadius: 20, background: C.LINE, overflow: 'hidden'}}>
          <div style={{height: '100%', width: `${overload * 100}%`, background: C.DANGER, boxShadow: `0 0 24px ${C.DANGER}`}} />
        </div>
      </div>
    );
  }

  if (beat.id === 'why') {
    return (
      <div style={{position: 'absolute', left: 90, right: 90, top: 430, height: 720, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        {[{label: 'PRODUCER', c: C.OK}, {label: 'BROKER', c: C.ACCENT}, {label: 'CONSUMER', c: C.KAFKA}].map((node, i) => (
          <div key={node.label} style={{textAlign: 'center', zIndex: 2}}>
            <div style={{width: i === 1 ? 240 : 200, height: i === 1 ? 240 : 200, borderRadius: i === 1 ? 48 : 100, background: 'rgba(16,25,43,.96)', border: `7px solid ${node.c}`, boxShadow: `0 0 42px ${node.c}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontWeight: 800, fontSize: 34, color: node.c}}>{node.label}</div>
          </div>
        ))}
        <Packet x={310} y={360} color={C.ACCENT} />
        <Packet x={760} y={360} color={C.KAFKA} />
      </div>
    );
  }

  if (beat.id === 'arena' || beat.id === 'kafka' || beat.id === 'pulsar' || beat.id === 'sqs' || beat.id === 'verdict') {
    const split = beat.id === 'arena' ? clamp01((t - bs('arena')) / 1.2) : 1;
    return (
      <div style={{position: 'absolute', left: 42, right: 42, top: 330, height: 960, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18}}>
        {laneNames.map((lane, laneIndex) => {
          const active = beat.id === 'kafka' ? laneIndex === 0 : beat.id === 'pulsar' ? laneIndex === 1 : beat.id === 'sqs' ? laneIndex === 2 : true;
          const fit = beat.id === 'verdict';
          return (
            <div key={lane.name} style={{position: 'relative', borderRadius: 38, border: `5px solid ${lane.color}`, background: active ? 'rgba(16,25,43,.96)' : 'rgba(16,25,43,.58)', boxShadow: active ? `0 0 44px ${lane.color}66` : 'none', opacity: 0.45 + split * (active ? 0.55 : 0.25), padding: 24}}>
              <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 34, color: lane.color, textAlign: 'center'}}>{lane.name}</div>
              {laneIndex === 0 && <KafkaLane t={t} color={lane.color} active={active} />}
              {laneIndex === 1 && <PulsarLane t={t} color={lane.color} active={active} />}
              {laneIndex === 2 && <SqsLane t={t} color={lane.color} active={active} />}
              {fit && <div style={{position: 'absolute', left: 20, right: 20, bottom: 18, textAlign: 'center', borderRadius: 28, padding: '12px 6px', background: lane.color, color: C.BG, fontFamily: MONO, fontWeight: 800, fontSize: 25}}>{laneIndex === 0 ? 'REPLAY' : laneIndex === 1 ? 'FLEXIBLE' : 'MANAGED'}</div>}
            </div>
          );
        })}
      </div>
    );
  }

  if (beat.id === 'keeper') {
    return (
      <div style={{position: 'absolute', left: 100, right: 100, top: 390, height: 820, borderRadius: 54, border: `8px solid ${C.ACCENT}`, background: 'rgba(10,18,34,.96)', boxShadow: `0 0 70px ${C.ACCENT}55`, padding: '72px 46px', textAlign: 'left'}}>
        {[
          ['KAFKA', 'Event log + replay', C.KAFKA],
          ['PULSAR', 'Flexible messaging', C.PULSAR],
          ['SQS', 'Managed AWS queue', C.SQS],
        ].map(([name, detail, color], i) => (
          <div key={String(name)} style={{display: 'flex', alignItems: 'center', gap: 26, marginBottom: i === 2 ? 0 : 82}}>
            <div style={{width: 90, height: 90, borderRadius: 24, background: String(color), boxShadow: `0 0 32px ${String(color)}88`}} />
            <div>
              <div style={{fontFamily: MONO, fontWeight: 800, fontSize: 44, color: String(color)}}>{String(name)}</div>
              <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 38, color: C.INK, marginTop: 10}}>{String(detail)}</div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: 420, textAlign: 'center'}}>
      {laneNames.map((lane, i) => (
        <div key={lane.name} style={{display: 'inline-block', margin: '18px 12px', ...chip(lane.name, lane.color, 36), transform: `scale(${0.72 + 0.28 * spring({frame: frame - (bs('ask') + i * 0.12) * fps, fps, config: {damping: 10, stiffness: 150}})})`}}>{lane.name}</div>
      ))}
      <div style={{marginTop: 90, fontFamily: MONO, fontSize: 34, color: C.ACCENT, border: `3px solid ${C.ACCENT}`, borderRadius: 32, padding: '18px 24px', background: C.PANEL}}>RABBITMQ vs KAFKA · NEXT</div>
    </div>
  );
};

const KafkaLane: React.FC<{t: number; color: string; active: boolean}> = ({t, color, active}) => (
  <div style={{position: 'absolute', left: 24, right: 24, top: 190}}>
    {[0, 1, 2].map((row) => (
      <div key={row} style={{height: 132, marginBottom: 26, borderRadius: 20, border: `3px solid ${color}`, display: 'flex', gap: 10, alignItems: 'center', padding: 18, opacity: active ? 1 : 0.58}}>
        {Array.from({length: 4}).map((_, i) => <div key={i} style={{flex: 1, height: 54, borderRadius: 10, background: i === ((Math.floor(t * 2) + row) % 4) ? '#fff' : color, boxShadow: i === ((Math.floor(t * 2) + row) % 4) ? `0 0 22px ${color}` : 'none'}} />)}
      </div>
    ))}
    <div style={{fontFamily: MONO, textAlign: 'center', color, fontSize: 26}}>P0 / P1 / P2</div>
  </div>
);

const PulsarLane: React.FC<{t: number; color: string; active: boolean}> = ({t, color, active}) => (
  <div style={{position: 'absolute', left: 24, right: 24, top: 160, opacity: active ? 1 : 0.58}}>
    <div style={{display: 'flex', justifyContent: 'space-around'}}>
      {[0, 1].map((i) => <div key={i} style={{width: 90, height: 90, borderRadius: 28, border: `5px solid ${color}`, boxShadow: `0 0 24px ${color}66`, textAlign: 'center', lineHeight: '80px', fontFamily: MONO, color}}>B{i + 1}</div>)}
    </div>
    <div style={{height: 50, borderLeft: `4px solid ${color}`, borderRight: `4px solid ${color}`, width: '65%', margin: '0 auto'}} />
    <div style={{display: 'flex', justifyContent: 'space-around'}}>
      {[0, 1, 2].map((i) => <div key={i} style={{width: 74, height: 210, borderRadius: '50px 50px 26px 26px', border: `5px solid ${color}`, background: 'rgba(180,155,255,.08)', position: 'relative'}}><div style={{position: 'absolute', left: 10, right: 10, bottom: 10, height: 40 + ((i + Math.floor(t)) % 3) * 35, borderRadius: 20, background: color}} /></div>)}
    </div>
  </div>
);

const SqsLane: React.FC<{t: number; color: string; active: boolean}> = ({t, color, active}) => (
  <div style={{position: 'absolute', left: 24, right: 24, top: 170, opacity: active ? 1 : 0.58}}>
    <div style={{height: 520, borderRadius: 40, border: `5px solid ${color}`, background: 'rgba(255,194,74,.06)', padding: 28}}>
      {Array.from({length: 5}).map((_, i) => (
        <div key={i} style={{height: 70, marginBottom: 18, borderRadius: 18, border: `3px solid ${color}`, background: i === Math.floor(t) % 5 ? 'transparent' : 'rgba(255,194,74,.32)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, color, fontSize: 24}}>{i === Math.floor(t) % 5 ? 'INVISIBLE' : `MESSAGE ${i + 1}`}</div>
      ))}
    </div>
  </div>
);

export const Journey: React.FC = () => (
  <FontGate>
    <AbsoluteFill style={{background: `radial-gradient(120% 80% at 50% 28%, #14263c 0%, ${C.BG} 48%, ${C.BG2} 100%)`, overflow: 'hidden'}}>
      <ArenaVisual />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 520, background: 'linear-gradient(180deg, rgba(5,8,20,0), rgba(5,8,20,.94) 55%)'}} />
      <TopicBar />
      <Captions />
    </AbsoluteFill>
  </FontGate>
);
