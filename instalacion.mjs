import {esApk} from './modo-demo.mjs';
const raiz=new URL('.',import.meta.url);
const sw=navigator.serviceWorker;
const desarrollo=()=>document.querySelector('[data-metroedu-dev]')||
  [...document.scripts].some(s=>!s.src&&s.textContent.includes('/__metroedu_revision'));
let registro, aviso, guardar, instalar, invitacion, aplicando=false;
function mensaje(worker,accion,ruta){
  return new Promise((resolve,reject)=>{
    const canal=new MessageChannel();
    const reloj=setTimeout(()=>reject(Error('Sin respuesta')),90000);
    canal.port1.onmessage=e=>{
      clearTimeout(reloj);
      canal.port1.close();
      if(e.data.error)reject(Error('Descarga incompleta'));
      else resolve(e.data);
    };
    worker.postMessage({accion,ruta},[canal.port2]);
  });
}
function decir(texto){aviso.textContent=texto;}
function boton(barra,id,nombre,accion){
  const b=document.createElement('button');
  b.type='button';
  b.id=id;
  b.textContent=nombre;
  b.onclick=accion;
  barra.append(b);
  return b;
}
async function estado(){
  if(registro?.waiting)return decir('Nueva edición disponible · pulsa Actualizar');
  if(registro?.installing)return decir('Verificando la descarga…');
  if(!registro?.active)return;
  const info=await mensaje(registro.active,'estado');
  guardar.hidden=info.completa;
  decir(info.completa?(navigator.onLine?'Disponible sin conexión':'Sin conexión · copia local'):'Copia local incompleta');
  aviso.title='Edición '+info.version;
  instalar.hidden=!invitacion||!info.completa;
  document.dispatchEvent(new Event('metroedu-local'));
}
function observar(){
  const worker=registro.installing;
  if(!worker)return;
  decir('Verificando la descarga…');
  worker.addEventListener('statechange',()=>{
    if(worker.state==='redundant'){
      guardar.hidden=!!registro.active;
      decir(registro.active?'Actualización interrumpida · se conserva la copia anterior':'Descarga incompleta · comprueba la red y el espacio');
    }else if(worker.state==='installed'||worker.state==='activated')setTimeout(estado,0);
  });
}
async function comprobar(){
  if(!registro||registro.installing||registro.waiting||!navigator.onLine)return estado();
  try{await registro.update();await estado();}
  catch{decir('No se pudo comprobar la edición');}
}
async function descargar(){
  guardar.hidden=true;
  decir('Preparando la copia…');
  try{
    if(registro?.active){
      await mensaje(registro.active,'reparar');
      await estado();
      return;
    }
    registro=await sw.register(new URL('sw.js',raiz),{scope:raiz.href,updateViaCache:'none'});
    registro.onupdatefound=observar;
    observar();
    await estado();
  }catch{
    guardar.hidden=false;
    decir('No se pudo guardar la aplicación');
  }
}
export async function actualizarLocal(){
  if(!registro?.active)return false;
  await comprobar();
  if(registro.waiting){
    aplicando=true;
    const r=await mensaje(registro.waiting,'activar');
    if(r.otras){
      aplicando=false;
      decir('Cierra las otras pestañas de MetroEdu y pulsa Actualizar');
    }
  }
  return true;
}
window.addEventListener('beforeinstallprompt',e=>{
  if(!sw||desarrollo()||esApk())return;
  e.preventDefault();
  invitacion=e;
  if(instalar&&registro?.active)instalar.hidden=false;
});
export async function prepararInstalacion(barra){
  if(!sw||!isSecureContext||desarrollo()||esApk())return;
  aviso=document.createElement('span');
  aviso.id='estado-local';
  aviso.role='status';
  barra.append(aviso);
  guardar=boton(barra,'guardar-local','Guardar sin conexión',descargar);
  instalar=boton(barra,'instalar','Instalar',async()=>{
    await invitacion.prompt();
    invitacion=null;
    instalar.hidden=true;
  });
  instalar.hidden=true;
  sw.addEventListener('controllerchange',()=>{
    if(aplicando){
      history.replaceState({...history.state,actualizando:true},'');
      location.reload();
    }
    else estado();
  });
  registro=await sw.getRegistration(raiz.href);
  if(registro?.scope!==raiz.href)registro=null;
  if(registro){
    registro.onupdatefound=observar;
    observar();
    await comprobar();
  }else if(matchMedia('(display-mode: standalone)').matches)await descargar();
  window.addEventListener('online',comprobar);
  window.addEventListener('offline',estado);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)comprobar();});
  setInterval(()=>{if(!document.hidden)comprobar();},30*60*1000);
}
export function opcionLocal(contenedor,ruta){
  if(!sw||esApk())return;
  let guardado=false;
  const b=boton(contenedor,'','',async()=>{
    b.disabled=true;
    try{await mostrar(guardado?'quitar':'guardar');}
    catch{b.textContent='Error · reintentar';}
    finally{b.disabled=false;}
  });
  b.hidden=true;
  async function mostrar(accion){
    if(!sw.controller||!b.isConnected)return;
    const r=await mensaje(sw.controller,accion,ruta);
    guardado=r.guardado;
    b.hidden=false;
    b.textContent=guardado?'Quitar copia local':'Guardar · '+(r.bytes/1e6).toFixed(2)+' MB';
  }
  const consultar=()=>{
    if(!b.isConnected)document.removeEventListener('metroedu-local',consultar);
    else mostrar('consultar').catch(()=>{b.hidden=true;});
  };
  document.addEventListener('metroedu-local',consultar);
  queueMicrotask(consultar);
}
