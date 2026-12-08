import * as T from 'three';
import { makeHuman } from '../../vendor/human.js';
import { materials } from '../../vendor/materials.js';
import { material, mesh, oval, line } from '../geometry.js';
export function character(config, elder=false) {
  const base=materials();
  const cloth=base.cloth.clone(); cloth.color.set(config.shirt); cloth.bumpScale=.015;
  const hair=base.hair.clone(); hair.color.set(config.hair); hair.bumpScale=.004;
  const skin=base.skin.clone(); skin.bumpScale=.004;
  const human=makeHuman('civilian',{civilian:elder?'elder':'boy', materials:{
    cloth,hair,skin,beard:hair,pants:material(config.pants),shoes:material(config.shoes)
  }});
  const {root,j}=human;
  root.scale.setScalar(config.scale);
  j.head.scale.setScalar(elder?1.22:1.52);
  const detail=material(elder?0x66452d:0x204741);
  const collar=mesh(j.chest,new T.TorusGeometry(.060,.009,8,32),detail,0,.356,0);
  collar.rotation.x=Math.PI/2;
  if(elder) {
    const frame=material(0x503427,{metalness:.55,roughness:.27});
    for(const s of [-1,1]){
      mesh(j.head,new T.TorusGeometry(.032,.003,8,28),frame,s*.039,.11,.111);
      line(j.head,frame,[[s*.067,.12,.107],[s*.088,.118,.048],[s*.093,.104,-.005]],.0024);
    }
    line(j.head,frame,[[-.010,.113,.11],[0,.122,.117],[.010,.113,.11]],.003);
  }
  const tear=oval(j.head,new T.MeshPhysicalMaterial({color:0x66cfff,metalness:.14,roughness:.08,clearcoat:1,emissive:0x204666}),
    .037,.09,.110,.005,.009,.004);
  tear.visible=false;
  return {...human,tear};
}

export function pose(person,t,{sit=0,look=0,happy=0,sad=0,surprise=0,walk=0,reach=0,
  hold=0,eyes=0,tear=-1,nod=0,tap=0}={}) {
  const breath=Math.sin(t*3.6)*.017;
  const stride=Math.sin(t*11)*walk;
  person.setPose({
    drop:-.39*sit + Math.abs(stride)*.027,
    chest:[breath,0,.035*stride], spine:[sit*.11,0,0],
    head:[look+breath+Math.sin(t*5)*nod,.08*Math.sin(t*1.4),nod*.5*Math.sin(t*4)],
    lSh:[-.60*hold-stride,-.35*hold,.14+hold*.12],
    rSh:[-.63*hold+stride-1.51*reach,-.18*hold-.28*reach,-.14-.48*reach],
    lEl:[-1.00*hold,.18*hold,-.28*hold],
    rEl:[-1.04*hold-.77*reach+tap*.13,-.15*hold,.27*hold],
    lHip:[-1.4*sit+stride,0,.07*sit],rHip:[-1.4*sit-stride,0,-.07*sit],
    lKn:[1.52*sit+Math.max(0,-stride)*.7,0,0],rKn:[1.52*sit+Math.max(0,stride)*.7,0,0],
    lAn:[-.12*sit,0,0],rAn:[-.12*sit,0,0]
  });
  const blink=Math.max(eyes,Math.max(0,1-Math.abs((t+.79)%3.47-1.58)*15));
  person.express({blink,smile:happy,sad,surprise,gaze:Math.sin(t*2.8)*.3,down:look*2});
  person.tear.visible=tear>=0;
  person.tear.position.set(.046+tear*.012,.093-tear*.076,.106-tear*.010);
}
