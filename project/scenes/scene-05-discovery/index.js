import {at,boy,pose,head,offset,shot,macro,dolly,phase,rackFocus,outExpo} from '../../engine/animation/shared.js';
export default function scene(w,t) {
  w.stage.table.visible=true;
  boy(w,[0,-.035,.05],.10);
  pose(w.boy,t,{sit:.7,hold:.80,look:.32-.18*phase(t,3.3,4.3),tap:Math.cos(t*19),surprise:.7*phase(t,2.5,3.9),happy:.62*phase(t,3.3,4.3)});
  const p=[.08,.762,.49], f=head(w.boy);
  at(w.phone.root,p,[-.43,-.03,.10]);w.phone.screen(t<1?0:t<2.5?1:2);
  let camera=dolly(shot([-.72,1.38,1.88],[0,.82,.18]),shot([.31,1.26,1.55],[0,.84,.19]),phase(t,0,1));
  if(t>=1)camera=macro(offset(p,.11,.12,.48),p);
  if(t>=2.5)camera=dolly(camera,macro(offset(p,.015,.086,.46),p),phase(t,2.5,3.3,outExpo));
  if(t>=3.3)camera=rackFocus(dolly(camera,shot(offset(f,.22,.095,.79),f,31),phase(t,3.3,4.3)),.30,.79,phase(t,3.3,4.3));
  return {camera,flash:phase(t,4.3,5),particles:{amount:.065,cool:true}};
}
