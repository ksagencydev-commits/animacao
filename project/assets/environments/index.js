import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {box,group,oval,material,mesh,line} from '../geometry.js';
import {materials} from '../../vendor/materials.js';
function batchStatic(root, excluded) {
  const groups=new Map();
  root.updateMatrixWorld(true);
  const inverse=root.matrixWorld.clone().invert();
  root.traverse(object=>{
    if(!object.isMesh||excluded.has(object))return;
    for(let parent=object.parent;parent&&parent!==root;parent=parent.parent){
      if(excluded.has(parent))return;
    }
    const geometry=object.geometry.index?object.geometry.toNonIndexed():object.geometry.clone();
    geometry.applyMatrix4(inverse.clone().multiply(object.matrixWorld));
    const sameMaterial=groups.get(object.material)||[];
    sameMaterial.push({geometry,object});
    groups.set(object.material,sameMaterial);
  });
  for(const [mat,items] of groups){
    if(items.length===1){items[0].geometry.dispose();continue;}
    const merged=mergeGeometries(items.map(({geometry})=>geometry));
    items.forEach(({geometry})=>geometry.dispose());
    if(!merged)continue;
    for(const {object} of items){
      object.removeFromParent();
      object.geometry.dispose();
    }
    mesh(root,merged,mat).castShadow=false;
  }
}

export function stage(scene,seed) {
  const rng=(i)=>((Math.sin(i*56.487+seed)*23714.58)%1+1)%1;
  const plank=materials().woodDark;
  const wood=materials().wood;
  const dark=material(0x50362b), trim=material(0x927457);
  const wall=material(0x32475c), blue=material(0x375a61), linen=material(0x997456);
  const room=group(scene), porch=group(scene), studio=group(scene);
  const floors=[];
  for(const [root,size,depth] of [[room,5.8,5],[porch,7,4.1]]){
    const floor=group(root);floors.push(floor);
    for(let i=0;i<22;i++) box(floor,i%3===0?wood:plank,(i-10.5)*size/22,-.067,.15,size/22-.011,.13,depth);
  }
  box(room,wall,0,1.65,-1.85,5.9,3.3,.15);
  box(room,wall,-2.72,1.65,0,.12,3.3,3.8);
  box(room,trim,0,.085,-1.75,5.8,.14,.06);
  box(room,dark,0,2.65,-1.74,5.6,.03,.075);
  const window=group(room,-.75,1.64,-1.752);
  box(window,material(0x081626,{emissive:0x275789,emissiveIntensity:.68}),0,0,0,1.32,1.26,.034,.02);
  for(const s of [-1,1]){
    box(window,trim,s*.67,0,.039,.071,1.36,.075);box(window,trim,0,s*.66,.039,1.41,.073,.075);
  }
  box(window,trim,0,0,.055,1.31,.025,.045);box(window,trim,0,0,.052,.025,1.31,.045);
  const starMats=[0xadb6bd,0x536883].map(color=>material(color,{emissive:0x294a7d}));
  for(let i=0;i<36;i++) oval(window,starMats[i%4===0?0:1], (rng(i)-.5)*1.23,(rng(i+51)-.5)*1.22,.021,.003+i%3*.002,.007,.002);
  const bed=group(room,1.25,0,-.89);
  box(bed,dark,0,.22,0,1.45,.34,1.61,.05);
  box(bed,blue,0,.40,.04,1.43,.22,1.57,.085);
  box(bed,linen,0,.47,-.49,1.04,.18,.36,.075);
  box(room,material(0x394f57),0,.012,.11,1.83,.021,1.48,.011);
  const stripes=material(0x536864);
  for(let i=0;i<8;i++) box(room,stripes,0,.025,-.57+i*.187,1.78,.005,.010);
  const table=group(room,0,0,.59);
  box(table,plank,0,.56,0,1.32,.073,.69,.022);
  for(const x of [-.57,.57])for(const z of [-.26,.26])box(table,dark,x,.28,z,.058,.56,.058,.015);
  const lamp=group(room,1.91,.02,-.98);
  box(lamp,dark,0,.04,0,.27,.07,.24,.033);
  mesh(lamp,new T.CylinderGeometry(.017,.023,1.15,12),trim,0,.61,0);
  mesh(lamp,new T.CylinderGeometry(.165,.28,.29,28,1,true),material(0xdfbc87,{emissive:0x665035,side:T.DoubleSide}),0,1.22,0);
  const frames=group(room,.95,1.75,-1.75);
  for(let i=0;i<3;i++){
    const f=group(frames,i*.39,(i%2)*.18,0);
    box(f,trim,0,0,0,.30,.38,.052,.015);
    box(f,material([0x9d7552,0x656a58,0x87928b][i]),0,0,.03,.24,.32,.011);
    oval(f,material(0xdea973),.022,.036,.04,.074,.084,.005);
  }
  function chair(parent,x,z){
    const c=group(parent,x,0,z);
    box(c,wood,0,.46,0,.56,.074,.48,.028);
    box(c,linen,0,.507,.014,.48,.055,.40,.023);
    for(const s of [-1,1]){
      box(c,dark,s*.237,.23,.185,.057,.46,.068,.012);
      box(c,dark,s*.246,.50,-.201,.060,1.0,.079,.014).rotation.x=-.10;
      box(c,wood,s*.28,.69,-.026,.061,.050,.45,.016);
      box(c,wood,s*.263,.58,.157,.045,.18,.048,.012);
    }
    box(c,wood,0,.97,-.237,.56,.064,.077,.018);
    for(let i=-2;i<=2;i++)box(c,wood,i*.087,.79,-.238,.046,.30,.034,.012);
    return c;
  }
  chair(porch,-.43,0); const elderChair=chair(porch,.44,-.01);
  for(let i=0;i<15;i++)box(porch,trim,(i-7)*.46,.37,-1.72,.043,.74,.057);
  box(porch,wood,0,.76,-1.72,6.9,.096,.12,.014);
  for(const x of [-2.26,2.3]){
    box(porch,plank,x,1.53,-1.28,.22,3.06,.22,.022);
    for(const y of [.14,2.71])box(porch,trim,x,y,-1.28,.275,.12,.27,.02);
  }
  box(porch,plank,0,2.78,-1.28,6.7,.17,.32,.017);
  const curtains=[];
  for(const x of [-2.04,2.08]){
    const geo=new T.PlaneGeometry(.56,1.64,14,12);
    const curtain=mesh(porch,geo,material(0xe1b98a,{side:T.DoubleSide}),x,1.91,-1.27);
    const p=geo.attributes.position;
    curtains.push({curtain,base:Array.from(p.array)});
  }
  const sun=oval(porch,new T.MeshBasicMaterial({color:0xffcc8a}),-1.35,1.40,-9,.49,.49,.49);
  const trees=group(porch,0,0,-3.2);
  const leaves=[0x454e48,0x535b43,0x737556].map(color=>material(color));
  for(let i=0;i<24;i++){
    const x=(rng(i+121)-.5)*17,z=-rng(i+104)*9;
    const h=.3+rng(i+23)*1.8;
    line(trees,dark,[[x,-.4,z],[x+.04,h*.42,z],[x+.19,h,z]],.032);
    for(let j=0;j<4;j++)oval(trees,leaves[(i+j)%3],x+(j-1.5)*.21,h+j*.13,z+j*.08,.40,.45,.39);
  }
  const podium=mesh(studio,new T.CylinderGeometry(1.05,1.12,.24,72),material(0x193042,{metalness:.45,roughness:.31}),0,-.32,0);
  box(studio,material(0x102230,{metalness:.23}),0,-.47,0,36,.07,36);
  return {room,porch,studio,table,elderChair,sun,podium,batch(){
    for(const set of [room,porch,studio])batchStatic(set,new Set([table,...curtains.map(item=>item.curtain)]));
  },wind(t){
    for(const {curtain,base} of curtains){
      const p=curtain.geometry.attributes.position;
      for(let i=0;i<p.count;i++){
        const x=base[i*3],y=base[i*3+1];
        p.setZ(i,.045*Math.sin(x*40)+.13*(.82-y)*Math.sin(t*2.5+x*9+y*2));
      }
      p.needsUpdate=true;
      curtain.geometry.computeVertexNormals();
    }
  }};
}
