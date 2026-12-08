import {chromium} from 'playwright-core';
import {mkdir,readFile,writeFile,rename,rm} from 'node:fs/promises';
import path from 'node:path';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
import {serve,root} from './server.mjs';
const [mode,id,panelJSON]=process.argv.slice(2);
const panel=mode==='panel'?JSON.parse(panelJSON):{};
const ffmpeg=process.env.FFMPEG||'ffmpeg';
const capabilities=spawnSync(ffmpeg,['-hide_banner','-encoders'],{encoding:'utf8'});
const x264=/\blibx264\b/.test(capabilities.stdout||'');
if(capabilities.error)throw capabilities.error;
if(!x264&&!/\blibopenh264\b/.test(capabilities.stdout||''))throw Error('FFmpeg precisa de libx264 ou libopenh264.');
const config=JSON.parse(await readFile(path.join(root,'config/render.json')));
const software=process.env.SOFTWARE==='1';
const draft=mode==='draft'||mode==='panel'||(mode==='stills'&&process.env.FULL_STILLS!=='1');
const [width,height]=draft?config.draft:config.final;
const [captureWidth,captureHeight]=!draft&&software?config.draft:[width,height];
const server=await serve();
const url=`http://127.0.0.1:${server.address().port}/?render=1${process.env.AO==='1'?'&ao=1':''}${process.env.FAST==='1'?'&fast=1':''}${process.env.LITE==='1'?'&lite=1':''}${software?'&software=1':''}${process.env.SCALE?'&scale='+encodeURIComponent(process.env.SCALE):''}`;
const gpu=process.env.GL==='gpu';
let browser, page, cdp;
const settings={captions:process.env.CAPTIONS==='1',...panel.settings};
const json=async file=>JSON.parse(await readFile(path.join(root,file),'utf8'));
const scenes=await Promise.all((await json('config/timeline.json')).map(slug=>json(`scenes/${slug}/scene.json`)));
async function closeBrowser(){
  await browser?.close().catch(()=>{});
  browser=page=cdp=undefined;
}
function encode(args){
  const ff=spawn(ffmpeg,['-hide_banner','-loglevel','error','-y',...args],{cwd:root,stdio:['pipe','inherit','inherit']});
  const done=new Promise((resolve,reject)=>{ff.on('error',reject);ff.on('close',code=>code===0?resolve():reject(Error(`FFmpeg: ${code}`)));});
  done.catch(()=>{});
  ff.stdin.on('error',()=>{});
  return {ff,done};
}
async function openBrowser(){
  browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:[
    '--no-sandbox','--disable-dev-shm-usage','--ignore-gpu-blocklist',
    ...(gpu?['--enable-gpu']:['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  ]});
  page=await browser.newPage({viewport:{width:captureWidth,height:captureHeight},deviceScaleFactor:1});
  const pageErrors=[];
  page.on('requestfailed',r=>console.error(r.url(),r.failure()));
  page.on('pageerror',e=>{pageErrors.push(e.message);console.error(e);});
  await page.goto(url);
  await page.waitForFunction(()=>window.ready||false,undefined,{timeout:30000}).catch(e=>{throw Error(pageErrors.join('\n')||e.message);});
  if(panel.product)await page.evaluate(data=>window.setProduct(data),panel.product);
  cdp=await page.context().newCDPSession(page);
}
async function capture(frame){
  for(let attempt=0;attempt<3;attempt++){
    try{
      if(!page)await openBrowser();
      await page.evaluate(([n,k])=>{window.renderAt(n,k);},[frame,settings]);
      const {data}=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:94,fromSurface:true,captureBeyondViewport:false});
      return Buffer.from(data,'base64');
    }catch(error){
      await closeBrowser();
      if(attempt===2)throw error;
      console.log(`  Reabrindo Chrome no quadro ${frame}: ${error.message}`);
    }
  }
}
function alreadyRendered(file,frames){
  if(process.env.RESUME!=='1')return false;
  const probe=spawnSync('ffprobe',['-v','quiet','-select_streams','v:0','-show_entries',
    'stream=codec_name,width,height,r_frame_rate,nb_frames','-of','json',file],{encoding:'utf8'});
  if(probe.status!==0)return false;
  const s=JSON.parse(probe.stdout).streams[0];
  return s?.codec_name==='h264'&&s.width===width&&s.height===height&&s.r_frame_rate===`${config.fps}/1`&&Number(s.nb_frames)===frames;
}
try{
  if(mode==='stills'){
    await mkdir(path.join(root,'renders/stills'),{recursive:true});
    for(const frame of (id||'10,75,169,326,467,637,772,960,1113,1320').split(',').map(Number)){
      await writeFile(path.join(root,`renders/stills/${frame}.jpg`),await capture(frame));
    }
  }else{
    const out=path.join(root,'renders',mode==='panel'?'panel':draft?'draft':'final');
    await mkdir(out,{recursive:true});
    const selected=id?scenes.filter(s=>s.id===id):scenes;
    if(!selected.length)throw Error('A cena deve ser um número de 01 a 09.');
    for(const scene of selected){
      const dest=path.join(out,`scene-${scene.id}.mp4`),tmp=dest+'.partial.mp4';
      const frames=settings.durations?.[scene.id]||scene.frames;
      if(alreadyRendered(dest,frames)){console.log(`Cena ${scene.id} · já verificada`);continue;}
      const offset=scenes.filter(s=>s.id<scene.id).reduce((sum,s)=>sum+(settings.durations?.[s.id]||s.frames),0);
      const {ff,done}=encode(['-threads','2','-probesize','32768','-analyzeduration','0','-f','image2pipe','-framerate',String(config.fps),'-c:v','mjpeg','-i','-',
        ...(captureWidth===width?[]:['-vf',`scale=${width}:${height}:flags=lanczos`]),
        '-an','-c:v',x264?'libx264':'libopenh264','-threads','3',
        ...(x264?['-preset','veryfast','-crf',String(config.crf)]:['-rc_mode','quality','-b:v',draft?'5M':'13M']),'-pix_fmt','yuv420p','-movflags','+faststart',tmp]);
      console.log(`Cena ${scene.id} · ${width}×${height} · ${frames} quadros${captureWidth===width?'':` · fonte ${captureWidth}×${captureHeight}`}`);
      try{
        for(let i=0;i<frames;i++){
          if(!ff.stdin.write(await capture(offset+i)))await Promise.race([once(ff.stdin,'drain'),done]);
          if((i+1)%60===0)console.log(`  ${i+1}/${frames}`);
        }
        ff.stdin.end();await done;await rename(tmp,dest);
      }catch(e){ff.kill();await done.catch(()=>{});await rm(tmp,{force:true});throw e;}
      finally{await closeBrowser();}
    }
    if(!id&&['draft','final','all'].includes(mode)){
      const output=path.join(root,'output',draft?'a-ultima-musica-previa.mp4':'a-ultima-musica.mp4');
      const list=path.join(out,'concat.txt');
      await writeFile(list,selected.map(s=>`file 'scene-${s.id}.mp4'`).join('\n')+'\n');
      const {ff,done}=encode(['-f','concat','-safe','1','-i',list,'-c','copy','-movflags','+faststart',output]);
      ff.stdin.end();await done;console.log(output);
    }
  }
}finally{await closeBrowser();server.close();}
