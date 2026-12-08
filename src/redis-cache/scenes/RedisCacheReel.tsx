import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, Easing} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {World} from '../components/World';
import {subtitles,shots} from '../data/timeline';

const Copy:React.FC=()=>{
 const f=useCurrentFrame();
 const active=[...subtitles].reverse().find(s=>f>=s[0]) ?? subtitles[0];
 const enter=interpolate(f,[active[0],active[0]+10],[0,1],{extrapolateRight:'clamp',extrapolateLeft:'clamp',easing:Easing.out(Easing.cubic)});
 const shot=[...shots].reverse().find(s=>f>=s.start)??shots[0];
 const title=shot.id==='S01_HOOK'?'THE REPEAT PROBLEM':shot.id==='S02_PROBLEM'?'DATABASE UNDER PRESSURE':shot.id==='S03_REVEAL'?'MEET REDIS':shot.id==='S04_HIT_MISS'?'HIT OR MISS?':shot.id==='S05_TTL_INVALIDATION'?'FRESHNESS MATTERS':'THE FAST LANE';
 return <>
  <div style={{position:'absolute',top:105,left:72,right:72,fontFamily:'Bricolage Grotesque, sans-serif',fontSize:28,fontWeight:700,letterSpacing:4,color:'#7F93AE'}}>{title}</div>
  <div style={{position:'absolute',top:175,left:72,right:72,fontFamily:'Bricolage Grotesque, sans-serif',fontSize:76,lineHeight:1.02,fontWeight:800,color:'#F4F7FB',textShadow:'0 8px 40px #000'}}>{shot.id==='S01_HOOK'?'WHY IS YOUR APP\nWAITING?':shot.id==='S02_PROBLEM'?'SAME QUERY.\nAGAIN.':shot.id==='S03_REVEAL'?'A MEMORY\nLAYER.':shot.id==='S04_HIT_MISS'?'CHECK MEMORY\nFIRST.':shot.id==='S05_TTL_INVALIDATION'?'BUT KEEP IT\nFRESH.':'LESS WAITING.\nMORE DOING.'}</div>
  <div style={{position:'absolute',bottom:245,left:60,right:60,minHeight:160,display:'flex',alignItems:'center',justifyContent:'center',padding:'22px 28px',background:'rgba(5,11,21,.78)',border:'1px solid rgba(116,151,190,.35)',borderRadius:22,opacity:enter,transform:`translateY(${(1-enter)*18}px)`,fontFamily:'Bricolage Grotesque, sans-serif',fontSize:42,lineHeight:1.16,fontWeight:700,textAlign:'center',color:'#FFFFFF',textShadow:'0 3px 18px #000'}}>{active[2]}</div>
  <div style={{position:'absolute',bottom:90,left:72,right:72,height:5,background:'rgba(255,255,255,.16)',borderRadius:10}}><div style={{height:5,width:`${(f/1950)*100}%`,background:'#4EE2B8',borderRadius:10}}/></div>
  <div style={{position:'absolute',bottom:45,left:72,fontFamily:'JetBrains Mono, monospace',fontSize:20,color:'#7189A6'}}>REDIS / CACHE-ASIDE</div>
  <div style={{position:'absolute',bottom:45,right:72,fontFamily:'JetBrains Mono, monospace',fontSize:20,color:'#7189A6'}}> {String(Math.floor(f/30)).padStart(2,'0')}s</div>
 </>;
};
export const RedisCacheReel:React.FC=()=> <AbsoluteFill
 style={{
  background: '#070D18'
 }}
>
 <ThreeCanvas width={1080} height={1920} camera={{position:[0,2,12],fov:36}} shadows>{/* frame-driven R3F world */}<World/></ThreeCanvas>
 <Copy/>
 </AbsoluteFill>;
