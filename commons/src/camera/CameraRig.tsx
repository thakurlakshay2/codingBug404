import React from 'react';
import {useCurrentFrame} from 'remotion';
import {useFrame, useThree} from '@react-three/fiber';
import {shots} from '../../../src/redis-cache/data/timeline';

const smooth=(t:number)=>t*t*(3-2*t);
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;

/** Applies frame-evaluated world-space camera keyframes to the active R3F camera. */
export const CameraChoreographer:React.FC=()=>{
  const frame=useCurrentFrame();
  const {camera}=useThree();
  useFrame(()=>{
    const shot=[...shots].reverse().find(s=>frame>=s.start) ?? shots[0];
    const keys=shot.camera;
    let a=keys[0]; let b=keys[keys.length-1];
    for(let i=0;i<keys.length-1;i++){
      if(frame>=keys[i].f && frame<=keys[i+1].f){a=keys[i];b=keys[i+1];break;}
    }
    const t=smooth(Math.max(0,Math.min(1,(frame-a.f)/Math.max(1,b.f-a.f))));
    const p=a.p.map((n,i)=>lerp(n,b.p[i],t));
    const target=a.t.map((n,i)=>lerp(n,b.t[i],t));
    camera.position.set(p[0],p[1],p[2]);
    camera.lookAt(target[0],target[1],target[2]);
    (camera as any).fov=lerp(a.fov,b.fov,t);
    (camera as any).updateProjectionMatrix();
  });
  return null;
};
