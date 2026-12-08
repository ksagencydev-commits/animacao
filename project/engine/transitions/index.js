import {phase} from '../camera/index.js';
export const flash=(t,a,b)=>1-phase(t,a,b);
export const objectTransition=(t,a,b)=>phase(t,a,b);
export const particleTransition=(t,a,b)=>Math.sin(Math.PI*phase(t,a,b));
