import {at,boy,pose,point,offset,shot,macro,dolly,phase,orbit,flash} from '../../engine/animation/shared.js';
export default function scene(w,t) {
  const reveal=t>=1.7&&t<4.3;
  w.stage.table.visible=!reveal;
  if(!reveal){
    boy(w,[.01,-.02,.04],.1);
    pose(w.boy,t,{sit:.7,hold:.8*(1-phase(t,4.3,5)),reach:.78*phase(t,4.3,5),happy:.60,look:.25});
  }
  if(t<1.7){
    const p=[.035,.677,.59];
    at(w.pack,p,[0,0,0]);w.packLid.rotation.x=-1.7*phase(t,.10,.94);
    at(w.product.root,offset(p,0,.049,0),[0,.03,0],.59);
    w.product.pose(phase(t,.97,1.66));
    return {camera:dolly(shot([.29,1.31,1.93],[0,.83,.28],33),macro(offset(p,.17,.31,.58),p),phase(t,0,1.68))};
  }
  if(reveal){
    at(w.product.root,[0,.19,0],[0,.04,.02]);
    w.product.pose(1,phase(t,1.7,2.65),t*.25);
    return {env:'studio',camera:orbit([0,.46,0],2.03+.11*Math.sin(t*2),.35,1.44-2.5*phase(t,1.7,4.26),35),particles:{amount:.23,gather:.48},flash:.22*flash(t,1.7,1.98)};
  }
  const p=point(w.boy.j.rWr,[0,-.103,.026]);
  at(w.handBud,p,[.38,-.45,.22],.29);
  return {camera:macro(offset(p,.14,.065,.39),p),flash:.26*flash(t,4.3,4.57)};
}
