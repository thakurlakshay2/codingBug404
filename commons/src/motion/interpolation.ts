export const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
export const clamp01=(t:number)=>Math.max(0,Math.min(1,t));
