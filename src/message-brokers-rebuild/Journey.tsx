import React from 'react';
import * as THREE from 'three';
import {RoundedBox} from '@react-three/drei';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FontGate,SANS,MONO} from './fonts';
import {C,TOPIC,beats,cueRows,beatAt,at,clamp01,mix,ease} from './timeline';

type V3=[number,number,number];
const mix3=(a:V3,b:V3,p:number):V3=>[mix(a[0],b[0],p),mix(a[1],b[1],p),mix(a[2],b[2],p)];
const pulse=(t:number,atTime:number,d=0.55)=>clamp01(1-Math.abs(t-atTime)/d);
const Metal:React.FC<{color?:string;emissive?:string;power?:number;rough?:number}> = ({color='#1A2B42',emissive='#000000',power=0,rough=0.28}) => <meshPhysicalMaterial color={color} metalness={0.76} roughness={rough} clearcoat={0.9} clearcoatRoughness={0.16} emissive={emissive} emissiveIntensity={power}/>;
const Rim:React.FC<{color:string;opacity?:number}> = ({color,opacity=1}) => <meshBasicMaterial color={color} transparent={opacity<1} opacity={opacity} toneMapped={false}/>;
const Glow:React.FC<{p:V3;color:string;size:number;opacity?:number}> = ({p,color,size,opacity=0.6}) => <sprite position={p} scale={[size,size,1]}><spriteMaterial color={color} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false}/></sprite>;

const Camera:React.FC<{t:number}> = ({t}) => {
  const camera=useThree(s=>s.camera) as THREE.PerspectiveCamera;
  const keys:{t:number;p:V3;look:V3}[]=[
    {t:0,p:[3,1.4,12],look:[0,0,0]},
    {t:beats[1].start,p:[-2.2,1.4,11],look:[0,0,0]},
    {t:beats[2].start,p:[0,5.5,13],look:[0,0,0]},
    {t:beats[3].start,p:[-4.8,2.0,7.6],look:[-3.1,0.1,0]},
    {t:beats[4].start,p:[-1.6,2.5,8.6],look:[0,0,-3]},
    {t:beats[5].start,p:[4.8,1.8,7.6],look:[3.1,0.1,0]},
    {t:beats[6].start,p:[0,4.5,14],look:[0,0,-0.2]},
    {t:beats[7].start,p:[0,3.4,15],look:[0,0,0]},
    {t:beats[8].start,p:[0,3.2,15],look:[0,0,0]},
  ];
  let i=0; for(let k=0;k<keys.length;k++) if(keys[k].t<=t)i=k;
  const a=keys[Math.max(0,i-1)],b=keys[i];
  const p=i===0?1:ease((t-b.t)/1.15);
  const pos=mix3(a.p,b.p,p),look=mix3(a.look,b.look,p);
  const drift=Math.sin(t*0.38)*0.09;
  camera.position.set(pos[0]+drift,pos[1]+Math.sin(t*0.29)*0.04,pos[2]);
  camera.lookAt(look[0],look[1],look[2]);
  camera.updateProjectionMatrix();
  return null;
};

const Plinth:React.FC<{p:V3;color:string;w?:number;d?:number}> = ({p,color,w=3.7,d=2.5}) => <group position={p}>
  <mesh position={[0,-0.5,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[w*0.58,48]}/><meshBasicMaterial color="#000000" transparent opacity={0.42} depthWrite={false}/></mesh>
  <RoundedBox args={[w,0.26,d]} radius={0.13} smoothness={6}><Metal color="#101B2C"/></RoundedBox>
  <RoundedBox args={[w*0.96,0.035,d*0.95]} radius={0.04} smoothness={4} position={[0,0.15,0]}><Rim color={color} opacity={0.92}/></RoundedBox>
  <mesh position={[0,-0.18,0]}><boxGeometry args={[w*0.76,0.12,d*0.76]}/><Metal color="#060B14"/></mesh>
</group>;

const Capsule:React.FC<{p:V3;color?:string;scale?:number;rot?:V3}> = ({p,color=C.ACCENT,scale=1,rot=[0.2,0.4,0]}) => <group position={p} rotation={rot} scale={scale}>
  <RoundedBox args={[0.62,0.42,0.32]} radius={0.09} smoothness={6}><meshPhysicalMaterial color="#DDE8F7" metalness={0.62} roughness={0.2} clearcoat={1} emissive={color} emissiveIntensity={0.18}/></RoundedBox>
  <RoundedBox args={[0.42,0.26,0.035]} radius={0.04} smoothness={4} position={[0,0,0.18]}><meshPhysicalMaterial color={color} metalness={0.38} roughness={0.14} emissive={color} emissiveIntensity={1.1}/></RoundedBox>
  <mesh position={[0,0,0.22]}><sphereGeometry args={[0.045,14,14]}/><meshBasicMaterial color="#FFFFFF" toneMapped={false}/></mesh>
</group>;

const Flight:React.FC<{a:V3;b:V3;start:number;end:number;color:string;arc?:number;side?:number;scale?:number}> = ({a,b,start,end,color,arc=0.5,side=0,scale=0.65}) => {
  const frame=useCurrentFrame(); const {fps}=useVideoConfig(); const t=frame/fps;
  const raw=(t-start)/Math.max(0.001,end-start); if(raw<0||raw>1.08)return null;
  const p=ease(raw); const base=mix3(a,b,p); const lift=Math.sin(Math.PI*p);
  const pos:V3=[base[0]+side*lift,base[1]+arc*lift,base[2]];
  return <group>
    {[5,4,3,2,1].map(n=>{const q=ease(clamp01(raw-n*0.035));const v=mix3(a,b,q);return <mesh key={n} position={[v[0]+side*Math.sin(Math.PI*q),v[1]+arc*Math.sin(Math.PI*q),v[2]]} scale={0.055+(6-n)*0.022}><sphereGeometry args={[1,12,12]}/><meshBasicMaterial color={color} transparent opacity={0.12} depthWrite={false} toneMapped={false}/></mesh>;})}
    <Capsule p={pos} color={color} scale={scale} rot={[t*1.3,t*2,t*0.7]}/>
  </group>;
};

// Kafka: a physical append-only log. The offset marker moves; records stay behind it.
const KafkaMachine:React.FC<{t:number}> = ({t}) => {
  const p=clamp01((t-beats[3].start)/Math.max(0.1,beats[3].dur));
  const count=Math.min(18,Math.floor(p*22));
  return <group position={[-3.1,0.1,0]}>
    <Plinth p={[0,-1.55,0]} color={C.KAFKA} w={4.2} d={2.6}/>
    <RoundedBox args={[3.45,2.25,0.34]} radius={0.18} smoothness={8} position={[0,0.12,-0.08]}><Metal color="#10243A" emissive={C.KAFKA} power={0.08}/></RoundedBox>
    {[0,1,2].map(row=><group key={row} position={[0,0.72-row*0.72,0.22]}>
      <RoundedBox args={[3.05,0.48,0.14]} radius={0.08} smoothness={5}><Metal color="#1B3653"/></RoundedBox>
      {Array.from({length:6},(_,i)=>{const active=i+row*6<count;return <group key={i} position={[-1.2+i*0.48,0,0.12]}>
        <RoundedBox args={[0.39,0.31,0.16]} radius={0.035} smoothness={4}><meshPhysicalMaterial color={active?'#294C70':'#15263B'} metalness={0.52} roughness={0.22} emissive={active?C.KAFKA:'#000000'} emissiveIntensity={active?0.42:0.01}/></RoundedBox>
        {active&&<mesh position={[0,0,0.095]}><sphereGeometry args={[0.045,12,12]}/><meshBasicMaterial color="#D9F1FF" toneMapped={false}/></mesh>}
      </group>;})}
    </group>)}
    <mesh position={[-1.48+Math.min(2.75,p*5.5),0.15,0.48]}><boxGeometry args={[0.055,2.02,0.06]}/><meshBasicMaterial color={C.ACCENT} toneMapped={false}/></mesh>
    <Glow p={[0,1.55,-0.1]} color={C.KAFKA} size={2.2} opacity={0.2}/>
    <mesh position={[0,-1.25,0.52]}><boxGeometry args={[1.35,0.22,0.08]}/><meshBasicMaterial color="#0B1727"/></mesh>
  </group>;
};

// Pulsar: stateless serving brokers float above independent persistent bookies.
const PulsarMachine:React.FC<{t:number}> = ({t}) => {
  const p=clamp01((t-beats[4].start)/Math.max(0.1,beats[4].dur));
  return <group position={[0,0,-3.0]}>
    <Plinth p={[0,-1.65,0]} color={C.PULSAR} w={4.6} d={3.0}/>
    {[-1.35,0,1.35].map((x,i)=><group key={i} position={[x,0.82,0]}>
      <RoundedBox args={[0.86,0.74,0.68]} radius={0.13} smoothness={7}><Metal color="#28213E" emissive={C.PULSAR} power={0.12}/></RoundedBox>
      <RoundedBox args={[0.62,0.18,0.045]} radius={0.035} smoothness={4} position={[0,0.08,0.36]}><Rim color={C.PULSAR}/></RoundedBox>
      <mesh position={[0,-0.22,0.37]}><sphereGeometry args={[0.07,16,16]}/><meshBasicMaterial color={C.OK} toneMapped={false}/></mesh>
    </group>)}
    <RoundedBox args={[3.9,0.08,0.16]} radius={0.035} smoothness={4} position={[0,0.2,0.02]}><Rim color={C.PULSAR} opacity={0.75}/></RoundedBox>
    {[-1.35,0,1.35].map((x,i)=><group key={i} position={[x,-0.83,0.08]}>
      <mesh><cylinderGeometry args={[0.48,0.54,0.72,32]}/><Metal color="#27354D" emissive={C.PULSAR} power={0.08}/></mesh>
      <mesh position={[0,0.38,0]}><cylinderGeometry args={[0.49,0.49,0.07,32]}/><Rim color={C.PULSAR}/></mesh>
      {[-0.22,0,0.22].map((y,j)=><mesh key={j} position={[0,y,0.49]}><boxGeometry args={[0.38,0.045,0.025]}/><meshBasicMaterial color={j===0?C.OK:C.PULSAR} toneMapped={false}/></mesh>)}
    </group>)}
    {[-1.35,0,1.35].map((x,i)=><Flight key={i} a={[x,0.35,0.48]} b={[x,-0.38,0.48]} start={at('pulsar',1,0.18+i*0.45)} end={at('pulsar',1,0.9+i*0.45)} color={C.PULSAR} arc={0.08} scale={0.38}/>)}
    <Glow p={[0,1.8,0]} color={C.PULSAR} size={2.7} opacity={0.16}/>
  </group>;
};

// SQS: a managed queue. Receive hides a message; delete is a separate action.
const SqsMachine:React.FC<{t:number}> = ({t}) => {
  const p=clamp01((t-beats[5].start)/Math.max(0.1,beats[5].dur));
  const hidden=p>0.42&&p<0.83;
  return <group position={[3.1,0.1,0]}>
    <Plinth p={[0,-1.55,0]} color={C.SQS} w={4.1} d={2.65}/>
    <RoundedBox args={[3.3,1.95,1.05]} radius={0.2} smoothness={8} position={[0,0.08,0]}><Metal color="#332A25" emissive={C.SQS} power={0.07}/></RoundedBox>
    <RoundedBox args={[2.82,1.52,0.08]} radius={0.12} smoothness={6} position={[0,0.08,0.55]}><meshPhysicalMaterial color="#111A27" metalness={0.4} roughness={0.16} clearcoat={1}/></RoundedBox>
    {[-0.82,0,0.82].map((x,i)=><group key={i} position={[x,0.08,0.68]}>
      <RoundedBox args={[0.58,0.42,0.28]} radius={0.07} smoothness={5}><meshPhysicalMaterial color="#E4EAF3" metalness={0.48} roughness={0.2} emissive={C.SQS} emissiveIntensity={0.16}/></RoundedBox>
      <mesh position={[0,0,0.16]}><boxGeometry args={[0.34,0.055,0.025]}/><meshBasicMaterial color={C.SQS} toneMapped={false}/></mesh>
    </group>)}
    <group position={[0,0.08,0.93]}>
      <RoundedBox args={[0.72,0.55,0.16]} radius={0.08} smoothness={5} position={[0,hidden?1.05:0,0]}>
        <meshPhysicalMaterial color={hidden?'#243448':'#F3D6A4'} transparent opacity={hidden?0.12:1} metalness={0.32} roughness={0.2}/>
      </RoundedBox>
      <mesh position={[0,hidden?1.05:0,0.1]}><boxGeometry args={[0.5,0.06,0.025]}/><meshBasicMaterial color={C.SQS} toneMapped={false} transparent opacity={hidden?0.1:1}/></mesh>
    </group>
    <mesh position={[0,1.18,0.2]}><boxGeometry args={[3.45,0.09,1.28]}/><meshBasicMaterial color={C.SQS} toneMapped={false}/></mesh>
    <Glow p={[0,1.5,0]} color={C.SQS} size={2.4} opacity={0.18}/>
  </group>;
};

const Traffic:React.FC<{t:number}> = ({t}) => <group>
  {Array.from({length:24},(_,i)=>{
    const phase=(t*0.36+i/24)%1; const x=-4.9+phase*9.8; const y=2.5+Math.sin(i*2.4)*0.42; const z=-1.8+(i%4)*0.42;
    return <group key={i} position={[x,y,z]}><Capsule p={[0,0,0]} color={i%5===0?C.HIGH:C.LOW} scale={0.27} rot={[0,0,phase*2]}/></group>;
  })}
</group>;

const World:React.FC=()=>{
  const frame=useCurrentFrame(); const {fps}=useVideoConfig(); const t=frame/fps; const id=beatAt(t).id;
  return <>
    <Camera t={t}/><fog attach="fog" args={[C.BG,13,34]}/>
    <ambientLight intensity={0.42}/>
    <directionalLight position={[6,9,8]} intensity={2.6} color="#DCEAFF"/>
    <directionalLight position={[-7,4,-5]} intensity={1.8} color="#547CBA"/>
    <pointLight position={[-4,2,3]} color={C.KAFKA} intensity={26} distance={13}/>
    <pointLight position={[0,3,-5]} color={C.PULSAR} intensity={28} distance={14}/>
    <pointLight position={[4,2,3]} color={C.SQS} intensity={25} distance={13}/>
    <mesh position={[0,-2.4,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[50,50]}/><meshStandardMaterial color="#0B1422" metalness={0.22} roughness={0.54}/></mesh>
    {id==='hook'&&<><Traffic t={t}/><group position={[0,0,0]}><RoundedBox args={[2.45,3.1,1.35]} radius={0.18} smoothness={8}><Metal color="#28364B" emissive={C.HIGH} power={0.1}/></RoundedBox>{[-1,-0.3,0.4,1.1].map((y,i)=><RoundedBox key={i} args={[1.9,0.42,0.12]} radius={0.05} smoothness={4} position={[0,y,0.74]}><Metal color="#17253A" emissive={C.HIGH} power={0.18}/></RoundedBox>)}<Plinth p={[0,-1.8,0]} color={C.HIGH}/></group></>}
    {id==='buffer'&&<>
      <group position={[-3.4,0.1,0]}><RoundedBox args={[1.55,1.2,0.72]} radius={0.12} smoothness={6}><Metal color="#17334A" emissive={C.ACCENT} power={0.16}/></RoundedBox><Glow p={[0,0,0.6]} color={C.ACCENT} size={1.6}/></group>
      <group position={[0,0.15,0]}><RoundedBox args={[2.15,2.1,1.15]} radius={0.2} smoothness={8}><Metal color="#162A42" emissive={C.ACCENT} power={0.12}/></RoundedBox>{Array.from({length:12},(_,i)=><mesh key={i} position={[-0.72+(i%4)*0.48,0.55-Math.floor(i/4)*0.5,0.62]}><boxGeometry args={[0.28,0.25,0.035]}/><meshBasicMaterial color={i<8?C.ACCENT:'#263B55'} toneMapped={false}/></mesh>)}</group>
      <group position={[3.45,0,0]}>{[-0.75,0.75].map((y,i)=><group key={i} position={[0,y,0]}><RoundedBox args={[1.15,0.8,0.6]} radius={0.1} smoothness={5}><Metal color="#1B2C43" emissive={i?C.VIOLET:C.OK} power={0.12}/></RoundedBox></group>)}</group>
      <Flight a={[-2.4,0.3,0.6]} b={[-1.2,0.2,0.7]} start={at('buffer',0,0.4)} end={at('buffer',0,1.35)} color={C.ACCENT}/>
      <Flight a={[1.25,0.3,0.7]} b={[2.8,0.2,0.55]} start={at('buffer',1,0.25)} end={at('buffer',1,1.5)} color={C.OK}/>
    </>}
    {(id==='split'||id==='choice'||id==='keeper'||id==='ask')&&<>
      <KafkaMachine t={t}/><PulsarMachine t={t}/><SqsMachine t={t}/>
      {id==='split'&&[C.KAFKA,C.PULSAR,C.SQS].map((color,i)=><Flight key={i} a={[0,2.4,1.2]} b={[[ -3.1,1.6,0],[0,1.6,-3],[3.1,1.6,0]][i] as V3} start={at('split',0,0.35+i*0.28)} end={at('split',0,1.3+i*0.28)} color={color} scale={0.72}/>)}
    </>}
    {id==='kafka'&&<KafkaMachine t={t}/>}{id==='pulsar'&&<PulsarMachine t={t}/>}{id==='sqs'&&<SqsMachine t={t}/>}
  </>;
};

const titleByBeat:Record<string,string>={hook:'YOUR BACKEND IS THE BOTTLENECK',buffer:'THE BUFFER BETWEEN PRODUCER + CONSUMER',split:'ONE ORDER. THREE ARCHITECTURES.',kafka:'KAFKA / APPEND. RETAIN. REPLAY.',pulsar:'PULSAR / SERVING ≠ STORAGE',sqs:'SQS / RECEIVE ≠ DELETE',choice:'CHOOSE BY THE TRADE-OFF',keeper:'THE 3-LINE DECISION CARD',ask:'WHAT DOES YOUR TEAM RUN?'};
const subByBeat:Record<string,string>={hook:'Sale-day traffic hits one database at once',buffer:'The broker absorbs the spike; consumers catch up',split:'Watch the same event take three different paths',kafka:'A retained partitioned log with consumer offsets',pulsar:'Brokers dispatch; BookKeeper persists messages',sqs:'A visibility timeout temporarily hides a message',choice:'Different operating models. Different strengths.',keeper:'A quick starting point — not a universal rule',ask:'Kafka, Pulsar or SQS? Tell us below'};
const TopicStrip:React.FC=()=> <div style={{position:'absolute',top:76,left:42,right:42,display:'flex',justifyContent:'center',zIndex:10}}><div style={{display:'flex',alignItems:'center',gap:15,border:'1px solid #30435B',borderRadius:40,background:'rgba(10,18,31,.92)',padding:'10px 22px'}}><span style={{fontFamily:MONO,fontSize:19,fontWeight:700,letterSpacing:2,color:C.BG,background:C.ACCENT,padding:'7px 13px',borderRadius:24}}>FIELD NOTE</span><span style={{fontFamily:SANS,fontSize:29,fontWeight:800,color:C.INK,whiteSpace:'nowrap'}}>{TOPIC}</span></div></div>;
const Headline:React.FC=()=>{const frame=useCurrentFrame();const {fps}=useVideoConfig();const b=beatAt(frame/fps);return <div style={{position:'absolute',top:220,left:48,right:48,textAlign:'center',zIndex:8}}><div style={{fontFamily:MONO,fontSize:18,letterSpacing:3,color:C.ACCENT,marginBottom:12}}>BACKEND SYSTEMS / ARCHITECTURE</div><div style={{fontFamily:SANS,fontSize:43,lineHeight:1.02,fontWeight:800,color:C.INK,textShadow:'0 4px 22px #000'}}>{titleByBeat[b.id]}</div><div style={{fontFamily:SANS,fontSize:25,color:C.MUTED,marginTop:12}}>{subByBeat[b.id]}</div></div>;};
const Captions:React.FC=()=>{const frame=useCurrentFrame();const {fps}=useVideoConfig();const t=frame/fps;const c=cueRows.find(x=>t>=x.start&&t<x.end);if(!c)return null;const p=spring({frame:frame-c.start*fps,fps,config:{damping:16,stiffness:115}});const words=c.text.split(/\s+/);const hot=c.text.match(/\*([^*]+)\*/)?.[1];return <div style={{position:'absolute',left:68,right:68,top:1165,minHeight:230,display:'flex',alignContent:'center',alignItems:'center',justifyContent:'center',flexWrap:'wrap',gap:'5px 16px',textAlign:'center',fontFamily:SANS,fontSize:57,lineHeight:1.12,fontWeight:800,color:C.INK,textShadow:'0 5px 22px #000',transform:`translateY(${(1-p)*20}px)`,opacity:interpolate(t,[c.end-0.12,c.end],[1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})}}>{words.map((w,i)=>{const clean=w.replace(/\*/g,'');const hi=!!hot&&clean.toLowerCase().includes(hot.toLowerCase());return <span key={i} style={{color:hi?C.ACCENT:C.INK,opacity:0.98}}>{clean}</span>;})}</div>;};
const Keeper:React.FC=()=>{const frame=useCurrentFrame();const {fps}=useVideoConfig();const t=frame/fps;if(beatAt(t).id!=='keeper')return null;const p=spring({frame:frame-at('keeper',0,0)*fps,fps,config:{damping:17,stiffness:95}});const rows:[[string,string,string],[string,string,string],[string,string,string]]=[['KAFKA','RETAINED LOG + REPLAY',C.KAFKA],['PULSAR','SEPARATE SERVING / STORAGE',C.PULSAR],['SQS','MANAGED AWS QUEUE',C.SQS]];return <div style={{position:'absolute',left:105,right:105,top:455,zIndex:12,background:'rgba(7,14,25,.96)',border:'1px solid #354760',borderRadius:28,padding:'24px 32px',opacity:p,transform:`translateY(${(1-p)*22}px)`,boxShadow:'0 28px 90px rgba(0,0,0,.5)'}}><div style={{fontFamily:MONO,fontSize:19,letterSpacing:2,color:C.MUTED,marginBottom:8}}>START HERE — THEN CHECK YOUR WORKLOAD</div>{rows.map(([name,desc,color],i)=><div key={name} style={{display:'flex',alignItems:'center',gap:20,padding:'20px 0',borderBottom:i===2?'none':'1px solid #293A52'}}><div style={{width:12,height:60,borderRadius:8,background:color,boxShadow:`0 0 20px ${color}`}}/><div><div style={{fontFamily:MONO,fontSize:23,fontWeight:700,color}}>{name}</div><div style={{fontFamily:SANS,fontSize:27,fontWeight:700,color:C.INK,marginTop:4}}>{desc}</div></div></div>)}</div>;};
const Footer:React.FC=()=> <div style={{position:'absolute',inset:0,pointerEvents:'none',background:'linear-gradient(180deg,rgba(8,13,24,.08) 0%,transparent 24%,transparent 58%,rgba(8,13,24,.82) 77%,#080D18 100%)'}}/>;
export const Journey:React.FC=()=> <FontGate><AbsoluteFill style={{background:'radial-gradient(110% 70% at 50% 34%, #18263A 0%, #0B1423 48%, #080D18 100%)',overflow:'hidden'}}>
  <div style={{position:'absolute',left:0,right:0,top:350,height:790,overflow:'hidden'}}><ThreeCanvas width={1080} height={790} camera={{fov:38,near:0.1,far:80,position:[0,0,14]}}><World/></ThreeCanvas></div>
  <Footer/><TopicStrip/><Headline/><Keeper/><Captions/>
</AbsoluteFill></FontGate>;
