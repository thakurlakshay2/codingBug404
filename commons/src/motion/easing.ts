export const easeInOutCubic=(t:number)=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
export const easeOutCubic=(t:number)=>1-Math.pow(1-t,3);
