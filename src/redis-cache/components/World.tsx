import React, {useMemo} from 'react';
import {useCurrentFrame, interpolate, Easing} from 'remotion';
import {useFrame, useThree} from '@react-three/fiber';
import {Mesh, Vector3, CatmullRomCurve3} from 'three';
import {shots} from '../data/timeline';
import {CameraChoreographer} from '../../../commons/src/camera/CameraRig';

const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
const smooth=(t:number)=>t*t*(3-2*t);
const v=(a:number[])=>new Vector3(a[0],a[1],a[2]);

const Gold:React.FC<{position:[number,number,number];scale?:number;active?:boolean}> = ({position,scale=1,active=true}) => <mesh position={position} scale={scale}><boxGeometry args={[1,1,1]}/><meshStandardMaterial color={active?'#F2A65A':'#27354A'} metalness={0.65} roughness={0.28} emissive={active?'#8A3F13':'#000000'} emissiveIntensity={0.35}/></mesh>;
const ServerRack:React.FC<{position:[number,number,number];tint?:string}> = ({position,tint='#53677F'}) => <group position={position}><mesh><boxGeometry args={[1.5,3.6,1.1]}/><meshStandardMaterial color="#111B2A" metalness={0.7} roughness={0.38}/></mesh>{[0,1,2,3].map(i=><group key={i} position={[0,-1.3+i*.82,.57]}><mesh><boxGeometry args={[1.25,.58,.08]}/><meshStandardMaterial color="#1E2D42" metalness={.5}/></mesh>{[0,1,2,3].map(j=><mesh key={j} position={[-.45+j*.28,0,.06]}><sphereGeometry args={[.045,12,12]}/><meshStandardMaterial color={tint} emissive={tint} emissiveIntensity={2}/></mesh>)}</group>)}</group>;
const Phone:React.FC<{position:[number,number,number]}> = ({position}) => <group position={position} rotation={[0,-.18,0]}><mesh><boxGeometry args={[1.65,3.2,.18]}/><meshStandardMaterial color="#0A101A" metalness={.9} roughness={.18}/></mesh><mesh position={[0,0,.105]}><planeGeometry args={[1.48,2.95]}/><meshStandardMaterial color="#17243A" emissive="#10233D" emissiveIntensity={.4}/></mesh><mesh position={[0,.75,.12]}><planeGeometry args={[1.15,.42]}/><meshStandardMaterial color="#F2A65A" emissive="#F2A65A" emissiveIntensity={.4}/></mesh>{[-.35,-.75,-1.15].map((y,i)=><mesh key={i} position={[0,y,.12]}><planeGeometry args={[1.1,.18]}/><meshStandardMaterial color="#7189A6"/></mesh>)}</group>;
const Packet:React.FC<{from:[number,number,number];to:[number,number,number];start:number;end:number;color:string}> = ({from,to,start,end,color})=>{
 const frame=useCurrentFrame(); const t=smooth(Math.max(0,Math.min(1,(frame-start)/(end-start))));
 return <group position={[lerp(from[0],to[0],t),lerp(from[1],to[1],t)+Math.sin(t*Math.PI)*1.2,lerp(from[2],to[2],t)]}><mesh><octahedronGeometry args={[.22,1]}/><meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.4} metalness={.2} roughness={.15}/></mesh><pointLight color={color} intensity={1.2} distance={2}/></group>;
};

export const World:React.FC=()=>{
 const f=useCurrentFrame();
 const showRedis=f>=480; const cacheHit=f>=1050&&f<1170; const invalid=f>=1410&&f<1560;
 return <>
  <color attach="background" args={['#070D18']}/><fog attach="fog" args={['#070D18',13,28]}/>
  <ambientLight intensity={.55}/><directionalLight position={[5,8,6]} intensity={2.1} castShadow/><pointLight position={[-5,3,2]} color="#4A8DFF" intensity={35} distance={18}/><pointLight position={[4,2,-5]} color="#F2A65A" intensity={24} distance={14}/>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-2,0]}><planeGeometry args={[40,40]}/><meshStandardMaterial color="#0B1423" metalness={.25} roughness={.82}/></mesh>
  {Array.from({length:17},(_,i)=><mesh key={i} rotation={[-Math.PI/2,0,0]} position={[i-8,-1.98,0]}><planeGeometry args={[.012,40]}/><meshBasicMaterial color="#1C2A40"/></mesh>)}
  <Phone position={[-4,0,1]}/>
  <ServerRack position={[4,0,-2]}/><ServerRack position={[6,0,-4]} tint="#4A8DFF"/>
  {showRedis&&<group position={[0,0,-1]}><mesh><boxGeometry args={[2.7,2.7,2.1]}/><meshStandardMaterial color="#102B37" metalness={.55} roughness={.25} emissive="#0A3E42" emissiveIntensity={.6}/></mesh>{Array.from({length:3},(_,x)=>Array.from({length:3},(_,y)=><Gold key={`${x}-${y}`} position={[(x-1)*.72,(y-1)*.72,1.08]} scale={.42} active={!invalid}/>))}</group>}
  <Packet from={[-3,0,1]} to={[3,0,-2]} start={240} end={420} color="#F2A65A"/>
  <Packet from={[-3,0,1]} to={[0,0,-1]} start={840} end={930} color="#F2A65A"/>
  <Packet from={[3,0,-2]} to={[0,0,-1]} start={930} end={1020} color="#4EE2B8"/>
  <Packet from={[-3,0,1]} to={[0,0,-1]} start={1050} end={1110} color="#4EE2B8"/>
  <Packet from={[0,0,-1]} to={[4,0,-2]} start={1440} end={1530} color="#FF5D73"/>
  {Array.from({length:24},(_,i)=><mesh key={i} position={[Math.sin(i*12.3)*8,Math.cos(i*4.1)*4, -8-(i%5)]}><sphereGeometry args={[.025,8,8]}/><meshBasicMaterial color={i%2?'#4A8DFF':'#F2A65A'}/></mesh>)}
  <CameraChoreographer/>
 </>;
};
