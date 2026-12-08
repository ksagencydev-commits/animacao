import {at,point,phase,orbit,range} from '../../engine/animation/shared.js';
export default function scene(w,t) {
  const assemble=phase(t,0,1);
  const rotate=phase(t,.38,3.42);
  at(w.product.root,[0,.08,0],[0,.12,0],.08+assemble*.92);
  w.product.pose(phase(t,.54,2.2),phase(t,1.14,2.37)*.84,.3);
  return {camera:orbit([0,.24,0],2.27,.47,-1.37+1.71*rotate,36),
    particles:{amount:.22+.72*(1-assemble),origin:[0,.35,0],gather:.92*assemble,targets:[[0,.12,0],...w.product.buds.map(item=>point(item))]},
    specs:range(t,2.5,4),cta:t>=4?phase(t,4,4.23):null,pulse:1+Math.sin(Math.max(0,t-4.25)*6)*.014};
}
