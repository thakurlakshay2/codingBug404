import React from 'react';
import {interpolate,useCurrentFrame} from 'remotion';
export const KineticSubtitle:React.FC<{text:string;frame:number;startFrame:number;endFrame:number}>=({text,frame,startFrame,endFrame})=>{const opacity=interpolate(frame,[startFrame,startFrame+5,endFrame-4,endFrame],[0,1,1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});return <div style={{fontFamily:'Bricolage Grotesque',fontWeight:600,fontSize:38,lineHeight:1.2,textAlign:'center',background:'#07111FDD',padding:'18px 24px',borderRadius:18,opacity}}>{text}</div>};
