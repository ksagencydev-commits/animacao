import {boy,grandpa,pose,head,shot,dolly,phase,particleTransition} from '../../engine/animation/shared.js';
export default function scene(w,t) {
  const dissolve=particleTransition(t,0,1.62), end=phase(t,4,5);
  boy(w,[-.43,.08,.06],.29); pose(w.boy,t,{sit:1,happy:.9,eyes:1-phase(t,.7,1.8),look:-.045});
  const visibility=phase(t,1.45,2.6)*(1-end*.9);
  if(visibility>.01){
    grandpa(w,[.44,.015,.03],-.31);
    pose(w.elder,t,{sit:1,happy:.92,nod:.065,hold:.6});
    w.ghost(visibility);
  }
  const b=head(w.boy);
  w.stage.wind(t);
  return {env:t<.63?'room':'porch',
    setDissolve:{room:1-phase(t,.10,1.02),porch:phase(t,.32,1.55)*(1-end)},
    camera:dolly(shot([-.22,1.16,1.24],b,31),shot([.12,1.46,3.37],[.01,.87,.025],39),phase(t,1.2,4)),warm:.91,
    particles:{amount:.28+.64*Math.max(dissolve,end),origin:[.12,1.00,.03],gather:.21},
    flash:dissolve*.68+end*.45};
}
