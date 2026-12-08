import React from 'react';
import {Canvas} from '@react-three/fiber';
import {Environment, Float} from '@react-three/drei';
import * as THREE from 'three';

export const World: React.FC<{frame:number}> = ({frame}) => {
  const t = frame / 30;
  const phase = (t < 7 ? 0 : t < 16 ? 1 : t < 27 ? 2 : t < 39 ? 3 : t < 53 ? 4 : t < 65 ? 5 : 6);
  return <Canvas camera={{position:[0,2.4,10], fov:34}} gl={{antialias:true, toneMapping:THREE.ACESFilmicToneMapping}}>
    <color attach="background" args={['#07111F']} />
    <ambientLight intensity={0.55}/><directionalLight position={[4,7,5]} intensity={2.0}/><pointLight position={[-3,1,2]} color={phase===5?'#FF6B6B':'#38E0B5'} intensity={24}/>
    <Environment preset="city" />
    <mesh position={[0,-2.1,-1]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[30,30]}/><meshStandardMaterial color="#0A1B2D" metalness={0.25} roughness={0.8}/></mesh>
    {/* App device */}<mesh position={[-2.8,0.1,0]} rotation={[0,0.12,0]}><boxGeometry args={[1.35,2.6,0.16]}/><meshPhysicalMaterial color="#152B43" metalness={0.7} roughness={0.25}/></mesh>
    {/* Cache vault */}<Float speed={0.5} floatIntensity={0.08}><mesh position={[0,0.25,0]}><boxGeometry args={[1.8,1.65,1.1]}/><meshPhysicalMaterial color="#38E0B5" emissive="#0B8F70" emissiveIntensity={phase===2||phase===3?1.4:0.5} metalness={0.45} roughness={0.2} transmission={0.12}/></mesh></Float>
    {/* Durable database */}<mesh position={[3,0.15,-0.4]}><cylinderGeometry args={[0.82,0.82,2.2,48]}/><meshStandardMaterial color="#28588D" metalness={0.65} roughness={0.35} emissive="#102C50" emissiveIntensity={0.5}/></mesh>
    {/* Moving request capsule: deterministic frame-based position */}<mesh position={[Math.sin(t*1.2)*2.5,0.5+Math.sin(t*3)*0.15,1.2]}><sphereGeometry args={[0.16,24,24]}/><meshStandardMaterial color={phase===3?'#38E0B5':'#FFB454'} emissive={phase===3?'#38E0B5':'#FFB454'} emissiveIntensity={2}/></mesh>
    <gridHelper args={[24,24,'#18324A','#102438']} position={[0,-2,0]}/>
  </Canvas>;
};
