import http from 'node:http';
import {stat} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
export const root=fileURLToPath(new URL('../',import.meta.url));
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.woff2':'font/woff2','.mp4':'video/mp4','.wav':'audio/wav','.mp3':'audio/mpeg'};
export async function serve(port=0,allowRender=false){
  let busy=false;
  const server=http.createServer(async(req,res)=>{
    try {
      const url=new URL(req.url,'http://localhost');
      if(url.pathname==='/api/render'&&allowRender&&req.method==='POST'){
        if(req.headers.origin&&req.headers.origin!==`http://${req.headers.host}`)throw Error('Origem inválida.');
        if(busy){res.writeHead(409,{'Content-Type':'application/json'}).end(JSON.stringify({error:'Já existe uma renderização em andamento.'}));return;}
        let raw='';
        for await(const part of req){raw+=part;if(raw.length>16000)throw Error('Pedido muito grande.');}
        const {id,settings,product}=JSON.parse(raw);
        if(!/^0[1-9]$/.test(id))throw Error('Cena inválida.');
        for(const [k,v] of Object.entries(settings.durations||{})){
          if(!/^0[1-9]$/.test(k)||!Number.isInteger(v)||v<15||v>2700)throw Error('Duração inválida.');
        }
        busy=true;
        try{
          const child=spawn(process.execPath,['engine/render.mjs','panel',id,JSON.stringify({settings,product})],{cwd:root,stdio:['ignore','inherit','inherit']});
          const code=await new Promise((resolve,reject)=>{child.on('error',reject);child.on('close',resolve);});
          if(code!==0)throw Error('A renderização falhou. Consulte o terminal do painel.');
          res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify({path:`/renders/panel/scene-${id}.mp4`}));
        }finally{busy=false;}
        return;
      }
      if(!['GET','HEAD'].includes(req.method)){res.writeHead(405).end();return;}
      const pathname=decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname);
      const file=path.resolve(root,`.${pathname}`);
      if(!file.startsWith(root)){res.writeHead(403).end();return;}
      const info=await stat(file);
      if(!info.isFile()){res.writeHead(404).end();return;}
      const headers={'Content-Type':types[path.extname(file)]||'application/octet-stream','Content-Length':info.size};
      const match=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
      if(match){
        const start=Number(match[1]),end=match[2]?Math.min(info.size-1,Number(match[2])):info.size-1;
        if(start>end){res.writeHead(416).end();return;}
        res.writeHead(206,{...headers,'Content-Length':end-start+1,'Content-Range':`bytes ${start}-${end}/${info.size}`,'Accept-Ranges':'bytes'});
        if(req.method==='HEAD')res.end();else createReadStream(file,{start,end}).pipe(res);
      }else{
        res.writeHead(200,headers);
        if(req.method==='HEAD')res.end();else createReadStream(file).pipe(res);
      }
    }catch(e){
      if(!res.headersSent)res.writeHead(e.code==='ENOENT'?404:400,{'Content-Type':'application/json'});
      res.end(JSON.stringify({error:e.code==='ENOENT'?'Arquivo não encontrado.':e.message}));
    }
  });
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve);});
  return server;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const server=await serve(Number(process.env.PORT||4173),true);
  console.log(`Painel em http://127.0.0.1:${server.address().port}`);
}
