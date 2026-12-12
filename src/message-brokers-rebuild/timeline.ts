import script from './script.json';

export const FPS = 60;
export const W = 1080;
export const H = 1920;
export const PREVIEW_FPS = 30;
export const C = {
  BG: '#080D18', BG2: '#101A2A', PANEL: '#142238', LINE: '#2A3B54',
  INK: '#F1F5FC', MUTED: '#9AAAC0', LOW: '#62B6FF', MID: '#FFB454',
  HIGH: '#FF6B76', OK: '#58D6A5', VIOLET: '#B69AFF', ACCENT: '#48D9CF',
  KAFKA: '#62B6FF', PULSAR: '#B69AFF', SQS: '#FFB454',
};
export const TOPIC = (script as {topic:string}).topic;
type RawBeat = {id:string; title:string; cues:[string,number,string?][]};
const raw = (script as unknown as {beats:RawBeat[]}).beats;
let cursor = 0;
export const beats = raw.map((b,index) => {
  const start = cursor;
  const dur = b.cues.reduce((n,c) => n+c[1],0);
  cursor += dur;
  return {...b,index,start,dur,end:cursor};
});
export const TAIL = 1.2;
export const TOTAL_SEC = cursor + TAIL;
export const framesFor = (fps:number) => Math.ceil(TOTAL_SEC*fps);
export const TOTAL_FRAMES = framesFor(FPS);
export const clamp01 = (n:number) => Math.max(0,Math.min(1,n));
export const mix = (a:number,b:number,p:number) => a+(b-a)*p;
export const ease = (p:number) => { const x=clamp01(p); return x*x*(3-2*x); };
export const cueRows = beats.flatMap(b => {
  let t=b.start;
  return b.cues.map(([text,dur,voice],i) => { const row={beat:b.id,index:i,text,dur,voice,start:t,end:t+dur}; t+=dur; return row; });
});
export const at = (beatId:string,cueIndex:number,offset=0) => {
  const c=cueRows.find(x=>x.beat===beatId && x.index===cueIndex);
  if(!c) throw new Error(`Unknown cue ${beatId}[${cueIndex}]`);
  return c.start + Math.min(1,Math.max(0,offset/c.dur))*c.dur;
};
export const beatAt = (t:number) => beats.find(b=>t>=b.start && t<b.end) ?? beats[beats.length-1];
