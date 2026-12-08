import * as T from 'three';
export function lighting(scene,shadowMap) {
  const ambient=new T.HemisphereLight(0xb8dafa,0x5d524b,1.65);scene.add(ambient);
  const key=new T.DirectionalLight(0xffd19d,2.7);key.position.set(-2.7,4.3,3);
  key.castShadow=true;key.shadow.mapSize.setScalar(shadowMap);
  key.shadow.camera.left=-3;key.shadow.camera.right=3;key.shadow.camera.top=3;key.shadow.camera.bottom=-3;
  key.shadow.normalBias=.018;key.shadow.bias=-.00011;
  key.shadow.radius=3;scene.add(key,key.target);
  const fill=new T.DirectionalLight(0x91c5ff,1.4);fill.position.set(3,2,-2);scene.add(fill);
  const glow=new T.PointLight(0xffb476,9,8,2);glow.position.set(-1,1.8,-.8);scene.add(glow);
  scene.fog=new T.FogExp2(0x364456,.09);
  return (warm,studio,level=1)=>{
    ambient.color.set(studio?0xa3cae8:warm>.5?0xffc895:0x91bff0);
    ambient.intensity=(studio?1.42:1.20+warm*.35)*level;
    key.color.set(studio?0xffe0b5:0xa7d1ff).lerp(new T.Color(0xffbe86),warm*.76);
    key.intensity=(studio?3.1:1.50+warm*1.65)*level;
    fill.color.set(studio?0x67b9f1:0x8db9e9).lerp(new T.Color(0xff9c59),warm*.55);
    fill.intensity=(studio?3.4:1.10+warm*.68)*level;
    glow.intensity=(studio?5:warm*7)*level;
    scene.background=new T.Color(studio?0x101f2d:0x192e47).lerp(new T.Color(0xf49f70),studio?0:warm);
    scene.fog.color.copy(scene.background);scene.fog.density=studio?.049:.066;
  };
}
