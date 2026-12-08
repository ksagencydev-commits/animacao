import * as T from 'three';
import {material,box,oval,group,mesh,line} from '../geometry.js';
const ceramic=new T.MeshPhysicalMaterial({color:0xf1e4cf,roughness:.24,metalness:.10,clearcoat:.9});
const well=material(0x807d76,{roughness:.31,metalness:.21});
const silicone=material(0x252731,{roughness:.96});
const contact=material(0xdfa962,{metalness:.8,roughness:.23});
export function bud(parent, side) {
  const b=group(parent);
  b.name=side<0?'Fone esquerdo':'Fone direito';
  oval(b,ceramic,0,.025,0,.091,.076,.063);
  oval(b,silicone,-side*.084,.023,-.033,.051,.036,.043);
  box(b,ceramic,side*.050,-.087,.027,.064,.190,.066,.032).rotation.z=side*.14;
  oval(b,well,side*.064,-.153,.058,.012,.010,.002);
  oval(b,silicone,side*.027,.058,.054,.023,.007,.003);
  return b;
}
export function product(parent) {
  const root=group(parent);
  const body=box(root,ceramic,0,-.077,0,.64,.22,.42,.096); body.name='Corpo do estojo';
  box(root,well,0,.025,0,.564,.028,.348,.013);
  const cavities=group(root,0,.042,0); cavities.name='Compartimentos';
  const lid=group(root,0,.035,-.172); lid.name='Tampa articulada';
  box(lid,ceramic,0,.057,.172,.64,.123,.42,.057);
  box(lid,well,0,.004,.172,.556,.018,.342,.008);
  const pivot=mesh(root,new T.CylinderGeometry(.027,.027,.32,18),well,0,.025,-.186); pivot.rotation.z=Math.PI/2;
  const buds=[-1,1].map(s=>{
    oval(cavities,silicone,s*.136,0,0,.112,.009,.102);
    oval(cavities,contact,s*.136,.012,.018,.012,.005,.012);
    const b=bud(root,s); return b;
  });
  return {root,lid,buds,pose(open,lift=0,spin=0) {
    lid.rotation.x=-open*1.88;
    for(const [i,b] of buds.entries()){
      const s=i*2-1; b.position.set(s*(.136+lift*.06),.055+lift*(.45+i*.09),lift*.045);
      b.rotation.set(-1.27*(1-lift),s*(.4+spin),s*.20*lift);
      b.visible=open>.12;
    }
  }};
}
export function player(parent) {
  const root=group(parent);
  const shell=material(0x797974,{metalness:.44,roughness:.54});
  const dark=material(0x242521), amber=new T.MeshBasicMaterial({color:0x7effb3});
  box(root,shell,0,0,0,.246,.145,.064,.019);
  box(root,dark,0,0,.034,.222,.115,.015,.006);
  box(root,shell,.032,.008,.044,.084,.058,.008,.003);
  box(root,amber,.032,.008,.050,.071,.045,.004,.002);
  for(let i=0;i<9;i++) box(root,shell,-.059,-.044+i*.011,.044,.049,.003,.005);
  const crack=line(root,dark,[[.003,.045,.054],[.035,.018,.054],[.021,0,.054],[.071,-.031,.054]],.0025);
  return {root,broken(on){crack.visible=on;amber.color.set(on?0x182c2c:0x7effb3);}};
}
export function phone(parent) {
  const root=group(parent);
  box(root,material(0x18242e,{metalness:.7}),0,0,0,.154,.292,.021,.012);
  const canvas=document.createElement('canvas'); canvas.width=256;canvas.height=512;
  const ctx=canvas.getContext('2d');
  const texture=new T.CanvasTexture(canvas); texture.colorSpace=T.SRGBColorSpace;
  mesh(root,new T.PlaneGeometry(.139,.273),new T.MeshBasicMaterial({map:texture}),0,0,.012);
  let last=-1;
  return {root,screen(state){
    if(state===last)return; last=state;
    const grad=ctx.createLinearGradient(0,0,256,512);grad.addColorStop(0,'#243e54');grad.addColorStop(1,'#101923');
    ctx.fillStyle=grad;ctx.fillRect(0,0,256,512);
    ctx.fillStyle='#d4e3eb';ctx.font='bold 18px sans-serif';ctx.fillText('ARQUIVO MUSICAL',22,48);
    ctx.fillStyle='#38566b';ctx.beginPath();ctx.roundRect(18,72,220,47,12);ctx.fill();
    ctx.fillStyle='#fff';ctx.font='20px sans-serif';ctx.fillText(['Buscar gravação','Nossa música','Nossa música','Nossa música'][state],30,102);
    ctx.fillStyle='#ebb981';ctx.beginPath();ctx.arc(128,226,55,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#704632';ctx.font='54px sans-serif';ctx.fillText('♫',103,245);
    if(state>=2){
      ctx.fillStyle='#fff';ctx.font='bold 22px sans-serif';ctx.fillText('A última música',48,323);
      ctx.font='16px sans-serif';ctx.fillText('Gravação encontrada',50,355);
      ctx.font='bold 42px sans-serif';ctx.fillText(state===2?'▶':'Ⅱ',108,432);
    }
    texture.needsUpdate=true;
  }};
}
