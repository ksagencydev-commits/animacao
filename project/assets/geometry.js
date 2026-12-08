import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export const material = (color, settings) => new T.MeshStandardMaterial({color, roughness:.65, ...settings});
export function mesh(parent, geometry, mat, x=0,y=0,z=0) {
  const m = new T.Mesh(geometry,mat); m.position.set(x,y,z);
  m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
export function box(o,m,x,y,z,w,h,d,r=0) {
  return mesh(o,r ? new RoundedBoxGeometry(w,h,d,2,r) : new T.BoxGeometry(w,h,d),m,x,y,z);
}
export function oval(o,m,x,y,z,w,h,d) {
  const v=mesh(o,new T.SphereGeometry(1,20,14),m,x,y,z); v.scale.set(w,h,d); return v;
}
export function line(o,m,points,r=.01) {
  return mesh(o,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),16,r,6,false),m);
}
export function group(p,x=0,y=0,z=0) {
  const o = new T.Group(); o.position.set(x,y,z); p.add(o); return o;
}
