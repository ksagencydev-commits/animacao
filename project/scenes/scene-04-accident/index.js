import {at,boy,pose,hands,head,offset,shot,macro,tracking,whipPan,dolly,phase,outExpo,cameraShake,zoom,slowMotion,range} from '../../engine/animation/shared.js';
export default function scene(w,t,k) {
  const x=-.48+.66*phase(t,0,1.12);
  boy(w,[x,.035,-.04],.26);
  pose(w.boy,t,{walk:1-phase(t,.7,1.3),hold:1-phase(t,.83,1.33),reach:.25*phase(t,.8,1.25),look:.18+.27*phase(t,.8,2),surprise:phase(t,.8,1.2)*(1-phase(t,3.9,5)),sad:phase(t,3.8,5)});
  const fall= t<1.3?.35*phase(t,.80,1.3):.35+.65*range(slowMotion(t,1.3),0,.30);
  const p=t<.8?hands(w.boy):[.09+.24*fall,.07+.71*(1-fall*fall),.37+.28*fall];
  at(w.player.root,p,[fall*2.2,fall*1.1,fall*3.61]);w.player.broken(t>=2.5);
  let camera=tracking(shot([x-.42,1.20,1.94],[x,.82,.02]),shot([x-.24,1.18,1.68],[x,.8,.01]),phase(t,0,.8));
  if(t>.8)camera=whipPan(camera,macro(offset(p,.19,.12,.53),p),phase(t,.8,1.3,outExpo));
  if(t>=1.3)camera=macro(offset(p,.20-.36*fall,.15+.09*fall,.57),p);
  if(t>=2.5){
    camera=cameraShake(zoom(camera,2.1*(1-phase(t,2.5,2.8))*k.zoom),t-2.5,{intensity:.077*k.shake,frequency:32,decay:2.7});
    w.shards.forEach((sh,i)=>{
      const u=range(t,2.5,3.17), angle=i*2.4;
      at(sh,offset(p,Math.sin(angle)*u*.26,Math.sin(u*Math.PI)*(.035+i*.008),Math.cos(angle)*u*.24),[u*i,u*8,i+u*9]);
    });
  }
  if(t>=3.8){
    const f=head(w.boy);
    camera=dolly(shot(offset(f,.22,.11,1.31),f,36),shot(offset(f,.10,.04,.56),f,30),phase(t,3.8,4.85,outExpo));
  }
  return {camera,particles:{amount:t>=2.5&&t<3.1?.3*(1-range(t,2.5,3.1)):.05,cool:true,origin:p}};
}
