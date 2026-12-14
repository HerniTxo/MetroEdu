import {createServer} from 'node:http';
import {readFileSync,createReadStream} from 'node:fs';
const raiz=new URL('../',import.meta.url);
const edicion=JSON.parse(readFileSync(new URL('edicion.js',raiz),'utf8').trim().slice('self.EDICION='.length,-1));
const tipos={js:'text/javascript',mjs:'text/javascript',webmanifest:'application/manifest+json',
  html:'text/html',css:'text/css',json:'application/json',webp:'image/webp',png:'image/png',pdf:'application/pdf'};
const rutas=new Set([...edicion.base,...edicion.opcionales].map(r=>r.ruta).concat('sw.js','edicion.js'));
createServer((req,res)=>{
  let ruta;
  try{ruta=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}
  catch{res.writeHead(400).end();return;}
  if(ruta==='/'){res.writeHead(302,{Location:'/MetroEdu/'}).end();return;}
  if(ruta.endsWith('/'))ruta+='index.html';
  const relativa=ruta.slice('/MetroEdu/'.length);
  if(!ruta.startsWith('/MetroEdu/')||!rutas.has(relativa)){res.writeHead(404).end();return;}
  res.setHeader('Content-Type',tipos[relativa.split('.').pop()]);
  res.setHeader('Cache-Control','no-cache');
  createReadStream(new URL(relativa,raiz)).on('error',()=>res.writeHead(404).end()).pipe(res);
}).listen(3200,'127.0.0.1',()=>console.log('MetroEdu · http://127.0.0.1:3200/MetroEdu/'));
