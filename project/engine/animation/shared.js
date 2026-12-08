import * as T from 'three';
export {pose} from '../../assets/characters/index.js';
export * from '../camera/index.js';
export * from './index.js';
export * from '../transitions/index.js';
export function at(root,xyz,rotation=[0,0,0],scale=1) {
  root.visible=true;root.position.set(...xyz);root.rotation.set(...rotation);root.scale.setScalar(scale);
}
export function point(obj,offset=[0,0,0]){
  obj.updateWorldMatrix(true,false);
  return obj.localToWorld(new T.Vector3(...offset)).toArray();
}
export function hands(h) {
  const l=point(h.j.lWr,[0,-.07,.015]),r=point(h.j.rWr,[0,-.07,.015]);
  return l.map((x,i)=>(x+r[i])*.5);
}
export function head(h) {return point(h.j.head,[0,.102,.035]);}
export function offset(xyz,x,y,z){return [xyz[0]+x,xyz[1]+y,xyz[2]+z];}
export function boy(w,xyz,rot=0) {at(w.boy.root,xyz,[0,rot,0],w.config.joao.scale);}
export function grandpa(w,xyz,rot=0) {at(w.elder.root,xyz,[0,rot,0],w.config.avo.scale);}
