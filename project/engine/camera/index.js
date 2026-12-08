import * as T from 'three';
import {gsap} from '../../node_modules/gsap/index.js';
import {range,lerp,clamp} from '../../vendor/anim.js';
export {range,lerp,clamp};
export const inOut=gsap.parseEase('power2.inOut');
export const outExpo=gsap.parseEase('expo.out');
export const outQuart=gsap.parseEase('power3.out');
export const phase=(t,a,b,e=inOut)=>e(range(t,a,b));
export const blend=(a,b,p)=>a.map((x,i)=>lerp(x,b[i],p));
export const shot=(eye,target,fov=36)=>({eye,target,fov,roll:0,focus:null,blur:0});
export function dolly(a,b,p) {
  return {...a,eye:blend(a.eye,b.eye,p),target:blend(a.target,b.target,p),fov:lerp(a.fov,b.fov,p)};
}
export const dollyIn=dolly, dollyOut=dolly, tracking=dolly, whipPan=dolly;
export const zoom=(s,delta)=>({...s,fov:s.fov-delta});
export const crashZoom=zoom, slowZoom=zoom;
export const dutch=(s,roll)=>({...s,roll});
export const macro=(eye,target)=>shot(eye,target,26);
export const rackFocus=(s,a,b,p,blur=1)=>({...s,focus:lerp(a,b,p),blur});
export function orbit(target,radius,height,angle,fov=36) {
  return shot([target[0]+Math.sin(angle)*radius,target[1]+height,target[2]+Math.cos(angle)*radius],target,fov);
}
export function cameraShake(s,t,{intensity=.03,frequency=45,duration=.25,decay=3}={}) {
  if(t<0||t>=duration)return s;
  const k=intensity*(1-t/duration)**decay;
  return {...s,eye:s.eye.map((v,i)=>v+k*Math.sin(frequency*2*Math.PI*t*(1+i*.21)+i)),roll:s.roll+k*Math.cos(48*t)};
}
export const handheld=(s,t,intensity=.004)=>({...s,eye:s.eye.map((v,i)=>v+intensity*Math.sin(t*(2+i)+i))});
export function apply(camera, s, zoomScale=1){
  camera.position.set(...s.eye);
  camera.lookAt(new T.Vector3(...s.target)); camera.rotateZ(s.roll);
  camera.fov=36+(s.fov-36)*zoomScale; camera.updateProjectionMatrix();
}
