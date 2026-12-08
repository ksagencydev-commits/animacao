import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {BokehPass} from 'three/addons/postprocessing/BokehPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {SAOPass} from 'three/addons/postprocessing/SAOPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {stage} from '../assets/environments/index.js';
import {character} from '../assets/characters/index.js';
import {product,bud,player,phone} from '../assets/products/index.js';
import {box,material,group} from '../assets/geometry.js';
import {lighting} from './lighting/index.js';
import {effects} from './particles/index.js';
import {apply,phase} from './camera/index.js';

const get=async url=>{const r=await fetch(url);if(!r.ok)throw Error(url);return r.json();};
const [paths,characters,renderConfig,productData,audioConfig]=await Promise.all(
  ['timeline','characters','render','product','audio'].map(name=>get('config/'+name+'.json')));
const scenes=await Promise.all(paths.map(async slug=>({
  ...await get('scenes/'+slug+'/scene.json'),draw:(await import('../scenes/'+slug+'/index.js')).default,
})));
let productConfig=productData;
const fps=renderConfig.fps;
const params=new URLSearchParams(location.search), rendering=params.has('render');
document.body.classList.toggle('render',rendering);
const el=id=>document.getElementById(id);
const software=params.has('software');
const renderer=new T.WebGLRenderer({antialias:!software,powerPreference:'high-performance',preserveDrawingBuffer:rendering});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;
el('frame').append(renderer.domElement);
const world=new T.Scene(), camera=new T.PerspectiveCamera(36,9/16,.005,39);
const environment=new RoomEnvironment(), pmrem=new T.PMREMGenerator(renderer);
world.environment=pmrem.fromScene(environment,.065).texture;
world.environmentIntensity=.34;environment.dispose();pmrem.dispose();
const sets=stage(world,renderConfig.seed);
const boy=character(characters.joao), elder=character(characters.avo,true);
world.add(boy.root,elder.root);
const ghostMaterials=new Map();
elder.root.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const original=mesh.material, ghost=original.clone();
  ghost.transparent=true;ghost.depthWrite=false;
  if(ghost.emissive)ghost.emissive.setHex(0xef9859);
  ghostMaterials.set(mesh,{original,ghost});
});
function ghost(alpha){
  for(const [m,{original,ghost}] of ghostMaterials){
    m.material=alpha===null?original:ghost;
    if(alpha!==null){ghost.opacity=.63*alpha;ghost.emissiveIntensity=.27;};
    m.castShadow=alpha===null;
  }
}
const pack=group(world), packMat=material(0xb59c7e), packLid=group(pack,0,.040,-.148);
box(pack,packMat,0,-.018,0,.45,.105,.315,.020);
box(packLid,packMat,0,.006,.148,.45,.023,.315,.008);
const shardMat=material(0x424445,{metalness:.4});
const shards=Array.from({length:8},(_,i)=>box(world,shardMat,0,0,0,.011+i*.0019,.013,.014,.002));
const w={stage:sets,boy,elder,config:characters,player:player(world),phone:phone(world),product:product(world),
  inEar:[bud(world,-1),bud(world,1)],handBud:bud(world,-1),ghost,pack,packLid,shards};
if(software){
  sets.batch();
  for(const env of [sets.room,sets.porch,sets.studio]){
    env.traverse(o=>{if(o.isMesh)o.castShadow=false;});
  }
}
const dissolveMaterials=new WeakMap([[sets.room,new Map()],[sets.porch,new Map()]]);
const dissolving=new Map();
function dissolve(root,opacity) {
  const palette=dissolveMaterials.get(root);
  root.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const original=dissolving.get(mesh)||mesh.material;
    if(!palette.has(original)){
      const material=original.clone();
      material.alphaHash=true;
      palette.set(original,material);
    }
    const material=palette.get(original);
    material.opacity=opacity;
    mesh.material=material;
    dissolving.set(mesh,original);
  });
}
function restoreSets(){
  for(const [mesh,original] of dissolving)mesh.material=original;
  dissolving.clear();
}
const light=lighting(world,software?512:renderConfig.shadowMap), fx=effects(world,renderConfig.seed);

const composer=new EffectComposer(renderer,new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType}));
composer.addPass(new RenderPass(world,camera));
const useAO=params.has('ao');
if(useAO){
  const ao=new SAOPass(world,camera);ao.params.saoIntensity=.11;ao.params.saoScale=28;ao.params.saoKernelRadius=15;composer.addPass(ao);
}
const bloom=new UnrealBloomPass(new T.Vector2(270,480),.24,.46,1.1);
composer.addPass(bloom);
if(params.has('lite'))bloom.enabled=false;
const dof=new BokehPass(world,camera,{maxblur:.009,aperture:.014});
composer.addPass(dof);
const grade=new ShaderPass({
  uniforms:{tDiffuse:{value:null},amount:{value:0},smear:{value:0}},
  vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 p;uniform sampler2D tDiffuse;uniform float amount;uniform float smear;
    void main(){vec4 c=texture2D(tDiffuse,p);
    if(smear>0.){vec2 v=(p-.5)*smear;c=(c+texture2D(tDiffuse,p-v)+texture2D(tDiffuse,p-2.*v))/3.;}
    float l=dot(c.rgb,vec3(.2126,.7152,.0722));c.rgb=mix(c.rgb,vec3(l),amount);gl_FragColor=c;}`
});
composer.addPass(grade);
composer.addPass(new OutputPass());
const size=()=> {
  const s=el('stage'), h=s.clientHeight, width=s.clientWidth;
  const scale=Number(params.get('scale')||1);
  renderer.setSize(Math.round(width*scale),Math.round(h*scale),false);
  composer.setSize(Math.round(width*scale),Math.round(h*scale));
  if(software)bloom.setSize(Math.round(width*scale*.6),Math.round(h*scale*.6));
};
size();

const fields={versaoBluetooth:'Bluetooth',autonomiaFones:'Autonomia dos fones',autonomiaEstojo:'Autonomia com estojo',
  tipoCarregamento:'Carregamento',tipoConexao:'Conexão',microfone:'Microfone',controlePorToque:'Controle por toque',
  cancelamentoRuido:'Cancelamento de ruído',resistenciaAgua:'Resistência à água',cor:'Cor'};
const has=value=>value!==null&&value!==undefined&&value!=='';
function drawText(s){
  el('hook').hidden=!s.hook;
  el('wash').style.background=s.fade>0?'#030509':'#fff2e5';
  el('wash').style.opacity=s.fade||s.flash||0;
  const wipe=el('wipe');wipe.style.opacity=s.wipe>0?1:0;
  wipe.style.transform=`translateX(${100*(s.wipeDirection===-1?1-(s.wipe||0):(s.wipe||0)-1)}%)`;
  const spec=el('specs');
  const list=Object.entries(fields).filter(([key])=>has(productConfig[key]));
  const key=JSON.stringify(list);
  if(spec.dataset.key!==key){
    spec.dataset.key=key;spec.replaceChildren();
    list.forEach(([id,label])=>{
      const node=document.createElement('div'),value=productConfig[id];
      node.textContent=`◇ ${label} · ${typeof value==='boolean'?(value?'Sim':'Não'):value}`;
      spec.append(node);
    });
  }
  spec.style.visibility=s.specs>0&&s.specs<1&&s.cta===null?'visible':'hidden';
  [...spec.children].forEach((node,i)=>{
    const p=phase(s.specs||0,i/(list.length+2),(i+1.1)/(list.length+2));
    node.style.opacity=p;node.style.transform=`scale(${.9+.1*p})`;
  });
  const cta=el('cta'), show=s.cta!==null&&s.cta!==undefined;
  cta.hidden=!show;
  if(show){
    const key=JSON.stringify(productConfig);
    if(cta.dataset.key!==key){
      cta.dataset.key=key;cta.replaceChildren();
      const info=[productConfig.nomeLoja,productConfig.nomeProduto,productConfig.precoPromocional??productConfig.preco].filter(has);
      if(info.length){const small=document.createElement('small');small.textContent=info.join(' · ');cta.append(small);}
      const lines=Array.isArray(productConfig.chamadaParaAcao)?productConfig.chamadaParaAcao:[productConfig.chamadaParaAcao].filter(has);
      lines.forEach((line,i)=>{
        const node=document.createElement(i?'div':'strong');node.textContent=line;cta.append(node);
      });
    }
    cta.style.opacity=s.cta;cta.style.transform=`scale(${s.pulse})`;
  }
}
const modelRoots=[boy.root,elder.root,w.player.root,w.phone.root,w.product.root,...w.inEar,w.handBud,pack,...shards];
const settings={shake:1,zoom:1,light:1,durations:{}};
const bounds=()=> {
  let start=0;
  return scenes.map(s=>{
    const frames=settings.durations[s.id]||s.frames;
    const bound={...s,frames,start,end:start+frames};start=bound.end;return bound;
  });
};
function renderAt(frame,options={}){
  Object.assign(settings,options);
  const table=bounds(), n=Math.max(0,Math.min(Math.floor(frame),table.at(-1).end-1));
  const spec=table.find(x=>n<x.end);
  const t=(n-spec.start)*spec.beats.at(-1)/spec.frames;
  for(const root of modelRoots)root.visible=false;
  sets.table.visible=false;ghost(null);
  const state=spec.draw(w,t,settings);const env=state.env||spec.stage;
  restoreSets();
  sets.room.visible=env==='room';sets.porch.visible=env==='porch';sets.studio.visible=env==='studio';
  if(state.setDissolve){
    for(const [name,opacity] of Object.entries(state.setDissolve)){
      const set=sets[name];
      set.visible=opacity>0;
      if(opacity>0&&opacity<1)dissolve(set,opacity);
    }
  }
  light(state.warm??spec.warm,env==='studio',settings.light);
  fx.update(t,state.particles);
  apply(camera,state.camera,settings.zoom);
  grade.uniforms.amount.value=state.grade||0;
  grade.uniforms.smear.value=spec.id==='04'&&t>.84&&t<1.23?.035*Math.sin((t-.84)/.39*Math.PI):0;
  dof.enabled=Boolean(state.camera.blur)&&!params.has('lite');
  if(dof.enabled)dof.uniforms.focus.value=state.camera.focus;
  bloom.strength=env==='studio'?.32:spec.id==='07'&&t>2.1?.34:.17;
  if(params.has('fast'))renderer.render(world,camera);
  else composer.render();
  drawText({...state,wipeDirection:spec.id==='03'?-1:1});
  if(el('stage').dataset.scene!==spec.id)el('stage').dataset.scene=spec.id;
  const item=settings.captions&&audioConfig.narration.find(c=>n/fps>=c.start&&n/fps<c.end);
  el('caption').textContent=item?.text||'';
  return {n,spec};
}
window.renderAt=renderAt;
window.timeline=scenes.map(({draw,...rest})=>rest);
await document.fonts.load('16px Inter Tight');
renderAt(Number(params.get('frame')||0));
window.ready=true;
if(!rendering){
  let frame=0,play=false,last=0,carry=0;
  const audio=new Audio();let narrationURL;
  const inputs=['shake','zoom','light'];
  const selected=()=>bounds().find(s=>s.id===el('scene').value);
  const limits=()=>selected()||{start:0,end:bounds().at(-1).end};
  function update(n){
    const {start,end}=limits();frame=Math.min(end-1,Math.max(start,n));
    const result=renderAt(frame);
    el('seek').min=start;el('seek').max=end-1;el('seek').value=frame;
    el('timecode').textContent=`${(frame/fps).toFixed(2)} s · F${String(frame).padStart(4,'0')} · ${result.spec.title}`;
  }
  function sync(){
    if(!audio.src||!Number.isFinite(audio.duration))return;
    const t=frame/fps;
    const cue=audioConfig.narration.find(c=>t>=c.start&&t<c.end);
    const offset=cue?cue.sourceStart+(t-cue.start):t;
    if(Math.abs(audio.currentTime-offset)>.19)audio.currentTime=offset;
    audio.playbackRate=Number(el('speed').value);
    if(play&&cue&&offset<audio.duration&&offset<(cue.sourceEnd??Infinity))audio.play().catch(()=>{});
    else audio.pause();
  }
  function tick(now){
    if(play){
      carry+=Math.min(150,now-last)*fps*Number(el('speed').value)/1000;
      const advance=Math.floor(carry);
      if(advance){carry-=advance;update(frame+advance);sync();}
      if(frame>=limits().end-1){play=false;audio.pause();el('play').textContent='Reproduzir';}
    }
    last=now;requestAnimationFrame(tick);
  }
  for(const s of scenes)el('scene').add(new Option(`${s.id} · ${s.title}`,s.id));
  el('scene').onchange=()=>{
    const s=selected();el('duration').disabled=!s;
    el('duration').value=s?s.frames/fps:'';update(s?.start||0);sync();
  };
  el('duration').onchange=()=>{
    const s=selected(),duration=Number(el('duration').value);
    if(s&&duration>=.5&&duration<=90){settings.durations[s.id]=Math.round(duration*fps);update(s.start);}
  };
  el('seek').oninput=()=>{update(Number(el('seek').value));sync();};
  el('play').onclick=()=>{
    play=!play;if(play&&frame===limits().end-1)update(limits().start);
    el('play').textContent=play?'Pausar':'Reproduzir';sync();
  };
  el('prev').onclick=()=>{update(frame-1);sync();};el('next').onclick=()=>{update(frame+1);sync();};
  el('speed').onchange=sync;
  for(const name of inputs)el(name).oninput=()=>{settings[name]=Number(el(name).value);update(frame);};
  el('captions').onchange=()=>{settings.captions=el('captions').checked;update(frame);};
  el('narration').onchange=()=>{
    if(narrationURL)URL.revokeObjectURL(narrationURL);
    const file=el('narration').files[0];if(file){narrationURL=URL.createObjectURL(file);audio.src=narrationURL;audio.onloadedmetadata=sync;}
  };
  const formLabels={nomeProduto:'Nome do produto',nomeLoja:'Nome da loja',preco:'Preço',precoPromocional:'Preço promocional',...fields,chamadaParaAcao:'Chamadas à ação (uma por linha)'};
  for(const [id,name] of Object.entries(formLabels)){
    const label=document.createElement('label'),input=document.createElement(id==='chamadaParaAcao'?'textarea':'input');
    label.textContent=name;label.append(input);el('product').append(label);
    input.value=Array.isArray(productConfig[id])?productConfig[id].join('\n'):productConfig[id]??'';
    input.oninput=()=>{productConfig[id]=id==='chamadaParaAcao'?input.value.split('\n').filter(Boolean):input.value.trim()||null;update(frame);};
  }
  el('download').onclick=()=>{
    const blob=new Blob([JSON.stringify(productConfig,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='product.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  el('render').onclick=async()=>{
    const s=selected(), status=el('status');
    if(!s){status.textContent='Selecione uma cena.';return;}
    el('render').disabled=true;status.textContent='Renderização em andamento…';
    try{
      const r=await fetch('/api/render',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:s.id,settings,product:productConfig})});
      const data=await r.json();if(!r.ok)throw Error(data.error);
      const link=document.createElement('a');link.href=data.path;link.textContent='Abrir MP4 renderizado';status.replaceChildren(link);
    }catch(e){status.textContent=e.message;}
    finally{el('render').disabled=false;}
  };
  new ResizeObserver(()=>{size();update(frame);}).observe(el('stage'));
  update(0);requestAnimationFrame(tick);
}
window.setProduct=data=>{productConfig=data;};
