import {at,boy,pose,hands,head,shot,dolly,phase,rackFocus,dutch} from '../../engine/animation/shared.js';
export default function scene(w,t) {
  w.stage.wind(t+9);
  boy(w,[-.43,.08,.06],.18);pose(w.boy,t,{sit:1,sad:.92,hold:.64+.28*phase(t,3.2,4),look:.31});
  at(w.player.root,hands(w.boy),[-.20,0,-.08]);w.player.broken(false);
  let camera=dolly(shot([1.82,1.15,1.28],[.03,.78,0],37),shot([.52,1.06,1.99],[.44,.70,0],35),phase(t,0,.7));
  if(t>.7)camera=dolly(camera,shot([.43,1.06,1.56],[.44,.70,0],30),phase(t,.7,2));
  if(t>2)camera=rackFocus(dolly(camera,shot([.12,1.11,1.52],head(w.boy),32),phase(t,2,3.2)),1.6,1.5,phase(t,2,3.2));
  return {camera:dutch(camera,.070*phase(t,3.2,4)),wipe:1-phase(t,0,.69),warm:.39-.22*phase(t,.7,2),particles:{amount:.13,cool:true},grade:.29*phase(t,.7,2)};
}
