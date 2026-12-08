import {at,boy,pose,point,offset,hands,head,macro,shot,dolly,phase,outExpo,cameraShake,freeze} from '../../engine/animation/shared.js';
export default function scene(w,t,k) {
  const b=w.boy, u=freeze(t,1.2,.3);
  boy(w,[0,-.32,0],.07);
  pose(b,u,{sit:1,look:.12+.24*phase(u,1.5,3.2),sad:1,hold:.8,tear:phase(u,0,1.14)});
  at(w.player.root,hands(b),[-.43,0,-.15]);w.player.broken(true);
  const face=head(b), tear=point(b.tear), iris=point(b.j.head,[.038,.111,.103]);
  const close=macro(offset(tear,.029,.009,.17),tear);
  const wide=shot([.60,1.06,2.18],[0,.58,0],37);
  let camera=dolly(close,wide,phase(t,.48,1.2,outExpo));
  if(t>=1.5)camera=dolly(wide,shot(offset(face,.16,.05,.93),face,30),phase(t,1.5,3.2));
  if(t>=3.2)camera=dolly(camera,macro(offset(iris,0,0,.012),iris),phase(t,3.2,3.95));
  camera=cameraShake(camera,t-1.2,{intensity:.039*k.shake,duration:.28,frequency:23});
  return {camera,hook:t>=1.27&&t<2.86,fade:phase(t,3.84,3.99),particles:{cool:true,amount:.08}};
}
