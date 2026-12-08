import {at,boy,pose,head,point,offset,shot,macro,dolly,orbit,phase,zoom,cameraShake,range} from '../../engine/animation/shared.js';
export default function scene(w,t,k) {
  w.stage.table.visible=true;
  boy(w,[0,-.023,.08],-.06);
  pose(w.boy,t,{sit:.67,reach:.8*(1-phase(t,.57,1.26)),hold:.59*phase(t,1,1.4)*(1-phase(t,2.1,2.79)),tap:phase(t,1,1.58)*(1-phase(t,2.10,2.25)),look:.22*phase(t,.9,1.4)*(1-phase(t,2.1,3.1)),happy:.95*phase(t,2.1,4),eyes:phase(t,4.15,4.67),tear:t>=4.72?range(t,4.72,6):-1});
  const f=head(w.boy);
  const p=[.08,.76,.48];at(w.phone.root,p,[-.47,0,.09]);w.phone.screen(t<2.1?2:3);
  for(const [i,earbud] of w.inEar.entries()){
    const s=i*2-1, ear=point(w.boy.j.head,[s*.090,.093,.015]);
    const palm=point(w.boy.j.rWr,[0,-.099,.026]);
    if(i===1&&t<.78)continue;
    at(earbud,i===0&&t<.78?palm.map((x,j)=>x+(ear[j]-x)*phase(t,.21,.78)):ear,[.02,s*.93,s*.19],.127);
  }
  let camera=macro(offset(f,-.54,.062,.46),offset(f,-.048,-.016,0));
  if(t>=1)camera=macro(offset(p,.13,.19,.41),p);
  if(t>=2.1)camera=cameraShake(zoom(shot([.35,1.12,1.51],f,35),3*k.zoom*(1-phase(t,2.1,2.52))),t-2.1,{intensity:.025*k.shake,frequency:15,duration:.26});
  if(t>=3&&t<4.5)camera=orbit(f,1.62,.20,-1.47+Math.PI*phase(t,3,4.5),35);
  if(t>=4.5)camera=dolly(shot(offset(f,.73,.12,.87),f,33),macro(offset(f,.07,.015,.57),f),phase(t,4.5,5.9));
  return {camera,warm:.04+.94*phase(t,2.1,4.5),particles:{amount:.09+.67*phase(t,2.1,3.9),wave:t>=2.1?(t-2.1)/.98:-1,origin:[0,.84,.13],cool:t<2.1}};
}
