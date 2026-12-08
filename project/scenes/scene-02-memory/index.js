import {at,boy,grandpa,pose,head,hands,offset,shot,orbit,macro,phase,dolly,rackFocus,flash,objectTransition} from '../../engine/animation/shared.js';
export default function scene(w,t) {
  w.stage.wind(t);
  boy(w,[-.43,.08,.06],.28);grandpa(w,[.44,.015,.02],-.19);
  pose(w.boy,t,{sit:1,happy:.78,look:.035,nod:.11});
  pose(w.elder,t,{sit:1,happy:.82,hold:.77,nod:.14});
  at(w.player.root,hands(w.elder),[-.37,0,.10]);w.player.broken(false);
  const p=hands(w.elder),f=head(w.boy);
  let camera=orbit([0,.81,.04],2.60,.42,-.96+2.09*phase(t,1.5,3),38);
  if(t>=3)camera=rackFocus(dolly(macro(offset(p,.045,.14,.45),p),shot([.55,1.04,1.23],f,32),phase(t,3.35,4.15)),.44,1.18,phase(t,3.34,4.15));
  if(t>=4.2)camera=dolly(shot([.55,1.04,1.23],f,32),shot([1.82,1.15,1.28],[.03,.78,0],37),phase(t,4.2,5));
  return {camera,flash:flash(t,0,.4),wipe:objectTransition(t,4.2,5),particles:{amount:.17}};
}
