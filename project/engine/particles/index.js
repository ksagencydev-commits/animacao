import * as T from 'three';
import {mesh} from '../../assets/geometry.js';
export function effects(scene,seed) {
  const count=360,geo=new T.BufferGeometry(), xyz=new Float32Array(count*3);
  const values=Array.from({length:count*4},(_,i)=>{
    const x=Math.sin(i*98.129+seed)*43028.635;return x-Math.floor(x);
  });
  const sprite=document.createElement('canvas');sprite.width=sprite.height=32;
  const ctx=sprite.getContext('2d'), g=ctx.createRadialGradient(16,16,0,16,16,16);
  g.addColorStop(0,'#fff');g.addColorStop(.22,'rgba(255,240,210,.85)');g.addColorStop(1,'rgba(255,190,100,0)');
  ctx.fillStyle=g;ctx.fillRect(0,0,32,32);
  const mat=new T.PointsMaterial({color:0xffc271,map:new T.CanvasTexture(sprite),size:.056,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  geo.setAttribute('position',new T.BufferAttribute(xyz,3));
  const stars=new T.Points(geo,mat);stars.frustumCulled=false;scene.add(stars);
  const ringMat=new T.MeshBasicMaterial({color:0xffc786,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const ring=mesh(scene,new T.TorusGeometry(1,.014,6,80),ringMat);ring.rotation.x=Math.PI/2;ring.castShadow=ring.receiveShadow=false;
  return {update(t,{amount=.13,origin=[0,.8,0],gather=0,wave=-1,cool=false,targets=null}={}){
    stars.visible=amount>0;mat.opacity=amount;mat.color.set(cool?0x9fbce7:0xffcb78);
    for(let i=0;i<count;i++){
      const a=values[i*4]*Math.PI*2+t*.18,r=values[i*4+1]*2.5*(1-gather)+.047;
      const target=targets?.[i%targets.length]||origin;
      xyz[i*3]=origin[0]+Math.sin(a)*r+(target[0]-origin[0])*gather;
      xyz[i*3+1]=origin[1]+((values[i*4+2]+t*.068)%1-.5)*2.9*(1-gather)+(target[1]-origin[1])*gather;
      xyz[i*3+2]=origin[2]+Math.cos(a)*r+(target[2]-origin[2])*gather;
    }
    geo.attributes.position.needsUpdate=true;
    ring.visible=wave>=0&&wave<1;ringMat.opacity=.75*(1-wave);
    ring.scale.setScalar(.1+Math.max(0,wave)*4.5);ring.position.set(origin[0],.21,origin[2]);
  }};
}
