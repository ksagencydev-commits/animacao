import {readFile,access,writeFile} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {root} from '../server.mjs';
import path from 'node:path';
const config=JSON.parse(await readFile(path.join(root,'config/audio.json'),'utf8'));
const video='output/a-ultima-musica.mp4', output='output/a-ultima-musica-com-audio.mp4';
const args=['-hide_banner','-loglevel','error','-y','-i',video];
const filters=[], labels=[];
const exists=async p=>access(path.join(root,p)).then(()=>true,()=>false);
let nextInput=1;
const add=(file)=>{args.push('-i',file);return nextInput++;};
const milliseconds=s=>Math.round(s*1000);
const options=new Set(process.argv.slice(2));
const stemsOnly=options.has('--stems-only');
const subtitles=options.has('--captions');
let narration=null;
if(!stemsOnly){
  const requested=`assets/audio/${config.channels.narration.file}`;
  const alternative=requested.endsWith('.wav')?'assets/audio/narration.mp3':'assets/audio/narration.wav';
  narration=await exists(requested)?requested:await exists(alternative)?alternative:null;
  if(!narration)throw Error('Adicione assets/audio/narration.mp3 ou narration.wav, ou use --stems-only.');
}
if(narration){
  const idx=add(narration);
  const cues=config.narration;
  filters.push(`[${idx}:a]asplit=${cues.length}${cues.map((_,j)=>`[source${j}]`).join('')}`);
  for(const [j,cue] of cues.entries()){
    const {start,end,sourceStart,sourceEnd}=cue;
    if(![start,end,sourceStart,sourceEnd].every(x=>Number.isFinite(x)&&x>=0)||end<=start||sourceEnd<=sourceStart)
      throw Error(`Intervalo inválido na narração ${j+1}.`);
    const duration=Math.min(end-start,sourceEnd-sourceStart);
    filters.push(`[source${j}]atrim=start=${sourceStart}:duration=${duration},asetpts=PTS-STARTPTS,volume=${config.channels.narration.gain},adelay=${milliseconds(start)}:all=1[v${j}]`);
    labels.push(`[v${j}]`);
  }
}
for(const [name,channel] of Object.entries(config.channels)){
  if(name==='narration')continue;
  const file=`assets/audio/${channel.file}`;
  if(!await exists(file))continue;
  const idx=add(file);
  filters.push(`[${idx}:a]asetpts=PTS-STARTPTS,volume=${channel.gain},adelay=${milliseconds(channel.offset||0)}:all=1[a${idx}]`);
  labels.push(`[a${idx}]`);
}
if(!labels.length)throw Error('Nenhuma faixa de áudio disponível.');
if(subtitles){
  const stamp=t=>new Date(milliseconds(t)).toISOString().slice(11,23).replace('.',',');
  const srt=config.narration.map((c,i)=>`${i+1}\n${stamp(c.start)} --> ${stamp(c.end)}\n${c.text}\n`).join('\n');
  await writeFile(path.join(root,'output/legendas.srt'),srt);
}
const subtitleIndex=subtitles?add('output/legendas.srt'):null;
filters.push(`${labels.join('')}amix=inputs=${labels.length}:normalize=0,apad,alimiter=limit=.90:level=0[aout]`);
args.push('-filter_complex',filters.join(';'),'-map','0:v','-map','[aout]','-c:v','copy','-c:a','aac','-b:a','192k');
if(subtitles)args.push('-map',`${subtitleIndex}:s`,'-c:s','mov_text','-metadata:s:s:0','language=por');
args.push('-t','45','-movflags','+faststart',output);
const ff=spawn('ffmpeg',args,{cwd:root,stdio:'inherit'});
const code=await new Promise((ok,fail)=>{ff.on('error',fail);ff.on('close',ok);});
if(code!==0)throw Error(`FFmpeg: ${code}`);
console.log(output);
