importScripts('./edicion.js');
const {version,base,opcionales}=self.EDICION;
const raiz=self.registration.scope;
const prefijo='metroedu:'+raiz+':';
const actual=prefijo+version;
const url=r=>new URL(r,raiz).href;
const rutas=new Map(base.map(r=>[url(r.ruta),r]));
const extras=new Map(opcionales.map(r=>[url(r.ruta),r]));
const extra=r=>url(r.ruta)+'?sha='+r.sha;
const originales=prefijo+'originales';
const anterior=url('edicion.js');

async function comprobar(r,respuesta){
  if(!respuesta?.ok||respuesta.redirected)throw Error(r.ruta);
  const bytes=r.texto?new TextEncoder().encode((await respuesta.clone().text()).replaceAll('\r\n','\n')):
    new Uint8Array(await respuesta.clone().arrayBuffer());
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  const sha=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
  if(bytes.length!==r.bytes||sha!==r.sha)throw Error('Huella incorrecta '+r.ruta);
  return respuesta;
}
async function descargar(r){
  return comprobar(r,await fetch(url(r.ruta),{cache:'no-store',signal:AbortSignal.timeout(60000)}));
}
async function preparar(){
  const cache=await caches.open(actual);
  try{
    const previa=await caches.match(anterior,{cacheName:prefijo+'estado'});
    const nombre=previa&&await previa.text();
    const vieja=nombre&&nombre!==actual?await caches.open(nombre):null;
    let siguiente=0;
    async function copiar(){
      while(siguiente<base.length){
        const r=base[siguiente++],clave=url(r.ruta);
        const guardada=await vieja?.match(clave);
        const valida=guardada&&await comprobar(r,guardada).catch(()=>null);
        await cache.put(clave,valida||await descargar(r));
      }
    }
    const resultados=await Promise.allSettled(Array.from({length:4},copiar));
    if(resultados.some(t=>t.status==='rejected'))throw Error('Edición incompleta');
  }catch(e){
    await caches.delete(actual);
    throw e;
  }
}
self.addEventListener('install',e=>e.waitUntil(preparar()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const estado=await caches.open(prefijo+'estado');
  await estado.put(anterior,new Response(actual));
  await self.clients.claim();
  for(const key of await caches.keys()){
    if(key.startsWith(prefijo)&&/^[a-f0-9]{20}$/.test(key.slice(prefijo.length))&&key!==actual)await caches.delete(key);
  }
  const docs=await caches.open(originales);
  const validos=new Set(opcionales.map(extra));
  for(const req of await docs.keys())if(!validos.has(req.url))await docs.delete(req);
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  u.search='';u.hash='';
  if(u.href===raiz||u.href===url('manual/')||u.href===url('catalogo/'))u.pathname+='index.html';
  const r=rutas.get(u.href),doc=extras.get(u.href);
  if(!r&&!doc)return;
  e.respondWith((async()=>{
    if(doc)return await caches.match(extra(doc),{cacheName:originales})||fetch(e.request);
    const cache=await caches.open(actual);
    const hit=await cache.match(u.href);
    if(hit)return hit;
    const reparada=await descargar(r);
    await cache.put(u.href,reparada.clone());
    return reparada;
  })());
});
self.addEventListener('message',e=>{
  const responder=valor=>e.ports[0]?.postMessage(valor);
  e.waitUntil((async()=>{
    const {accion,ruta}=e.data;
    if(accion==='activar'){
      const ventanas=await self.clients.matchAll({type:'window',includeUncontrolled:true});
      if(ventanas.some(c=>c.id!==e.source.id&&c.url.startsWith(raiz)&&c.frameType==='top-level'))return responder({otras:true});
      await self.skipWaiting();
      return responder({ok:true});
    }
    if(accion==='reparar'){
      const cache=await caches.open(actual);
      for(const r of base){
        const clave=url(r.ruta);
        if(!await cache.match(clave))await cache.put(clave,await descargar(r));
      }
      return responder({ok:true});
    }
    if(accion==='estado'){
      const guardadas=new Set((await (await caches.open(actual)).keys()).map(q=>q.url));
      return responder({version,completa:base.every(r=>guardadas.has(url(r.ruta)))});
    }
    const doc=extras.get(url(ruta));
    if(!doc)return responder({error:true});
    const cache=await caches.open(originales);
    if(accion==='guardar')await cache.put(extra(doc),await descargar(doc));
    if(accion==='quitar')await cache.delete(extra(doc));
    responder({guardado:Boolean(await cache.match(extra(doc))),bytes:doc.bytes});
  })().catch(()=>responder({error:true})));
});
