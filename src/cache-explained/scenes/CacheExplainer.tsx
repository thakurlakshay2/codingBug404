import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, Easing} from 'remotion';
import {World} from './World';
import {FontGate} from '@commons/fonts/FontGate';
import {KineticSubtitle} from '@commons/components/KineticSubtitle';
import script from '../data/script.json';

const titles = [
  ['Same app. Faster repeat.','A familiar shortcut'],['Every trip costs time','App → Database'],['Meet the CACHE','Remember what you just fetched'],['HIT = found','MISS = fetch from source'],['Miss? Fetch. Then store.','Next read can be faster'],['Fast… but can it be fresh?','TTL + invalidation'],['Speed up reads. Watch freshness.','That is caching.']
];
export const CacheExplainer: React.FC = () => {
 const f=useCurrentFrame(); const sec=f/30;
 const idx=sec<7?0:sec<16?1:sec<27?2:sec<39?3:sec<53?4:sec<65?5:6;
 const beat=(script as any).beats.find((b:any)=>sec>=b.startSec && sec<b.endSec) ?? (script as any).beats.at(-1);
 const opacity=interpolate(f%210,[0,8,196,210],[0,1,1,0],{extrapolateRight:'clamp',easing:Easing.ease});
 return <AbsoluteFill style={{background:'#07111F',color:'white'}}><FontGate><World frame={f}/><AbsoluteFill style={{padding:'150px 76px 210px',justifyContent:'space-between',pointerEvents:'none'}}>
  <div style={{fontFamily:'Bricolage Grotesque',fontWeight:800,fontSize:72,lineHeight:0.98,maxWidth:900,textShadow:'0 4px 24px #000'}}>{titles[idx][0]}</div>
  <div style={{alignSelf:'center',fontFamily:'JetBrains Mono',fontSize:30,color:idx===3?'#38E0B5':'#9CCBFF',opacity}}>{titles[idx][1]}</div>
  <KineticSubtitle text={beat.text} frame={f} startFrame={beat.startSec*30} endFrame={beat.endSec*30}/>
 </AbsoluteFill></FontGate></AbsoluteFill>;
};
