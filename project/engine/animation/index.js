import {phase,lerp} from '../camera/index.js';
export const freeze=(time,start,duration)=>time>=start && time<start+duration?start:time;
export const slowMotion=(time,start,factor=.25)=>Math.max(0,time-start)*factor;
export const speedRamp=(time,from,to,a,b)=>lerp(a,b,phase(time,from,to));
