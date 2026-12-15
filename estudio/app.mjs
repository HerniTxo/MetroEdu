import {controlarCamara} from '../motor/controles.mjs';
import {leerContenido} from '../datos/contenidos.mjs';
import {modeloPuerta} from '../planos/modelos-puerta.mjs';
import {crearCatalogo} from '../planos/catalogo.mjs';
import {anclaje} from '../planos/generador.mjs';
import * as viewer from './visor.mjs';
import {
  cargarEncuadresLocales, cargarNotasNavegador, escribirNotaCarpeta,
  guardarCarpeta, guardarEncuadreLocal, guardarNotaNavegador,
  leerCarpetaGuardada, leerNotasCarpeta
} from './almacen.mjs';

const $=id=>document.getElementById(id);
const form=document.querySelector('form');
const stage=$('stage');
const json=async url=>(await fetch(url,{cache:'no-store'})).json();
async function detectarServidor(){
  try{
    const r=await fetch('/version',{cache:'no-store'});
    if(r.ok&&r.headers.get('content-type')?.includes('application/json'))return await r.json();
  }catch{}
  return null;
}
const versionServidor=await detectarServidor();
const servidor=!!versionServidor;
const [initialVersion,initialNotes]=versionServidor??[null,null];
const [data,library]=await Promise.all([
  leerContenido('trenes',{cache:servidor?'no-store':'default'}),
  leerContenido('biblioteca',{cache:servidor?'no-store':'default'})
]);
const baseFrames=await leerContenido('encuadres',{cache:servidor?'no-store':'default'});
let frames=servidor?baseFrames:cargarEncuadresLocales(baseFrames);
let carpeta=null;
const notes=servidor?await json('/notas'):await (async()=>{
  if('showDirectoryPicker' in window){
    const guardada=await leerCarpetaGuardada();
    if(guardada&&await guardada.queryPermission({mode:'readwrite'})==='granted'){
      carpeta=guardada;
      return await leerNotasCarpeta(carpeta);
    }
  }
  return await cargarNotasNavegador();
})();
const cat=crearCatalogo(data,library);
const objects=new Map(library.map(f=>[f.id,f]));
for(const c of cat.coches.values()) $('car').add(new Option('UT '+c.serie+' · '+c.numero,c.id));
for(const m of cat.montajes.values()){
  if(anclaje(m,data.shared_geometry)&&m.objeto!=='tren-scharfenberg'&&
    (m.modelo3d||['armarios','cabina','caja','cubierta','bajos','bogies','uniones'].includes(m.zona))){
    objects.set(m.id,{...m,nombre:m.codigo+' · '+cat.objetos.get(m.objeto).nombre});
  }
}
const doors=new Map();
for(const f of objects.values()){
  if(f.pulsador&&!doors.has(f.objeto))doors.set(f.objeto,f);
}
function frameKey(){
  if(item.pulsador)return item.objeto+'.'+$('side').value;
  return item.id;
}
function orientation(){
  return item.coche?anclaje(item,data.shared_geometry).giro:0;
}
function restoreFrame(){
  viewer.reset();
  viewer.view.accion=$('action').value;
  const saved=frames[frameKey()];
  const inside=item.pulsador&&$('side').value==='interior';
  const angle=saved?.yaw??(inside?Math.PI:0);
  Object.assign(viewer.view,saved,{yaw:orientation()+angle});
  mark(null);
  time(0);
}
$('side').onchange=()=>{
  stop();
  const {apertura,pulsacion,time:progreso}=viewer.view;
  restoreFrame();
  Object.assign(viewer.view,{apertura,pulsacion});
  time(progreso);
};
async function saveFrame(remove){
  const clave=frameKey();
  const {yaw,pitch,zoom,x,y}=viewer.view;
  const angle=yaw-orientation();
  const vista=remove?null:{yaw:Math.atan2(Math.sin(angle),Math.cos(angle)),pitch,zoom,x,y};
  if(item.pulsador&&vista&&(Math.cos(angle)<0)!==($('side').value==='interior')){
    return status('Elige la cara que estás viendo antes de guardar.');
  }
  try{
    if(!servidor){
      frames=guardarEncuadreLocal(baseFrames,clave,vista);
      restoreFrame();
      status(remove?'Encuadre original restaurado':'Encuadre guardado en este navegador');
      return;
    }
    const response=await fetch('/encuadre',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({clave,vista,anterior:frames[clave]??null})});
    if(!response.ok)throw Error('Revisa el encuadre y recarga para comprobar la versión guardada.');
    frames=await response.json();
    restoreFrame();
    status(remove?'Encuadre original restaurado':'Encuadre guardado');
  }catch(error){status(error.message)}
}
$('saveFrame').onclick=()=>saveFrame(false);
$('defaultFrame').onclick=()=>saveFrame(true);
let item,mode,tool='',rect,hit={},animation,loading=false,all=false;
const draw=()=>viewer.draw($('part').value,$('side').value);
const status=text=>$('status').textContent=text;
const pressed=(button,active)=>button.setAttribute('aria-pressed',active);
function button(parent,label,action){
  const b=document.createElement('button');
  b.textContent=label;
  b.onclick=action;
  parent.append(b);
  return b;
}
function panel(id){
  for(const name of ['library','review'])$(name).classList.toggle('open',name===id);
}
for(const id of ['library','review']){
  const b=button($(id).querySelector('h2'),'Cerrar',()=>{
    if(id==='review'&&!form.hidden){
      if($('text').value&&!confirm('¿Descartar el comentario sin guardar?'))return;
      cancel();
    }
    panel();
  });
  b.className='dismiss';
}
$('browse').onclick=()=>panel('library');
$('notes').onclick=()=>{all=false;renderNotes();panel('review')};
$('pending').onclick=()=>{all=true;renderNotes();panel('review')};
function theme(dark){
  document.documentElement.classList.toggle('dark',dark);
  pressed($('theme'),dark);
  localStorage.estudioTema=dark?'oscuro':'claro';
}
theme(localStorage.estudioTema==='oscuro');
$('theme').onclick=()=>theme(localStorage.estudioTema!=='oscuro');
function list(){
  const trains=$('source').selectedIndex===1;
  $('car').hidden=!trains;
  $('items').replaceChildren();
  if(trains){
    for(const door of doors.values()){
      const label=door.nombre.split(' · ').at(-1)+' · '+modeloPuerta(door.serie).series;
      const matches=[...objects.values()].filter(f=>f.objeto===door.objeto);
      const query=$('search').value.toLowerCase();
      const match=matches.find(f=>f.id.includes(query));
      if(!label.toLowerCase().includes(query)&&!match)continue;
      const target=query&&match?match:matches.find(f=>f.coche===$('car').value)||door;
      pressed(button($('items'),label,()=>openItem(target)),item?.objeto===door.objeto);
    }
  }
  for(const f of objects.values()){
    if(f.pulsador||f.hoja)continue;
    if(trains?f.coche!==$('car').value:f.coche)continue;
    if(!(f.id+' '+f.nombre).toLowerCase().includes($('search').value.toLowerCase()))continue;
    pressed(button($('items'),f.nombre,()=>openItem(f)),item===f);
  }
}
$('source').onchange=$('car').onchange=$('search').oninput=list;
function stop(){
  cancelAnimationFrame(animation);
  animation=null;
  $('play').textContent='▶';
}
function time(t){
  viewer.view.time=t;
  if(viewer.movement()==='pulsador'){
    viewer.view[viewer.view.accion==='abrir'?'apertura':'pulsacion']=t;
  }
  $('time').value=t;
  $('percent').textContent=Math.round(t)+' %';
  draw();
}
$('action').onchange=()=>{
  stop();
  viewer.view.accion=$('action').value;
  time(viewer.view.accion==='abrir'?viewer.view.apertura:viewer.view.pulsacion);
};
$('time').oninput=()=>{stop();time(+$('time').value)};
$('play').onclick=()=>{
  if(animation)return stop();
  if(viewer.view.time>=100)time(0);
  let last=performance.now();
  function frame(now){
    time(Math.min(100,viewer.view.time+(now-last)*$('speed').value/12));
    last=now;
    if(viewer.view.time>=100)stop();
    else animation=requestAnimationFrame(frame);
  }
  $('play').textContent='Ⅱ';
  animation=requestAnimationFrame(frame);
};
function mark(r){
  rect=r;
  const marker=$('marker');
  marker.hidden=!r;
  if(!r)return;
  marker.classList.toggle('dot',!r.w);
  Object.assign(marker.style,{left:r.x*100+'%',top:r.y*100+'%',width:r.w?r.w*100+'%':'20px',height:r.h?r.h*100+'%':'20px'});
}
function cancel(){
  for(const id of ['actions','parts','motion','frames'])$(id).inert=false;
  form.reset();
  form.hidden=true;
  mark(null);
  tool='';
  hit={};
  status('');
}
$('cancel').onclick=cancel;
function modes(f){
  if(f.coche)return ['3D','Coche'];
  return ['3D','Prueba'];
}
async function openItem(f,next=modes(f)[0],note){
  if(loading||!form.hidden&&$('text').value&&!confirm('¿Descartar el comentario sin guardar?'))return false;
  loading=true;
  stop();cancel();panel();
  const frontalAntiguo=next==='2D';
  item=f;mode=frontalAntiguo?'3D':next;all=false;
  $('source').selectedIndex=f.coche?1:0;
  if(f.coche)$('car').value=f.coche;
  $('title').textContent=f.nombre;
  $('views').replaceChildren();
  for(const v of modes(f))pressed(button($('views'),v,()=>openItem(f,v)),mode===v);
  list();renderNotes();
  try{
    const options=await viewer.build(f,mode,data,cat);
    $('parts').hidden=!options.length;
    $('part').replaceChildren(new Option('Objeto completo',''),...options.map(([k,name])=>new Option(name,k)));
    $('motion').hidden=!viewer.movement();
    $('action').hidden=viewer.movement()!=='pulsador';
    $('action').value=note?.vista?.accion??'pulsar';
    $('track').hidden=!$('action').hidden;
    $('time').setAttribute('aria-label','Progreso de la acción');
    $('track').textContent=viewer.movement()==='pulsador'?'Pulsador':viewer.movement()==='metacrilato'?'Tapa':'Puerta';
    for(const id of ['fit','point','area'])$(id).hidden=mode==='Prueba';
    $('frames').hidden=mode!=='3D';
    $('side').hidden=!f.pulsador;
    $('side').value=note?.cara||'exterior';
    if(mode==='3D')restoreFrame();
    if(frontalAntiguo){
      viewer.reset();
      if(note)status('Frontal anterior. Consulta la captura original · '+note.texto);
    }else if(note){
      Object.assign(viewer.view,structuredClone(note.vista));
      const {seleccion,falta}=viewer.indice.restaurar(note,viewer.view);
      $('part').value=seleccion;
      mark(note.marca);
      hit=note.impacto;
      if(falta){
        status('Referencia pendiente de reasignar · '+note.componente+' · '+note.texto);
      }else status(note.texto);
    }
    time(viewer.view.time);
  history.replaceState(null,'','#'+f.id+'/'+mode);
    return true;
  }catch(e){status('Error al abrir la pieza · '+e.message);console.error(e);return false}
  finally{loading=false}
}
$('part').onchange=()=>{mark(null);hit={};draw()};
$('fit').onclick=()=>{stop();if(mode==='3D')return restoreFrame();viewer.reset();$('action').value='pulsar';mark(null);time(0)};
$('reset').onclick=()=>{Object.assign(viewer.view,{hidden:[],ghost:[],solo:''});draw()};
for(const [id,key] of [['solo','solo'],['hide','hidden'],['ghost','ghost']]){
  $(id).onclick=()=>{
    const k=$('part').value;
    if(!k)return status('Selecciona un componente en el modelo o en la lista.');
    if(key==='solo')viewer.view.solo=k;
    else viewer.view[key].push(k);
    draw();
  };
}
function compose(){
  stop();
  for(const id of ['actions','parts','motion','frames'])$(id).inert=true;
  tool='';
  all=false;renderNotes();
  $('scope').textContent=$('part').value?$('part').selectedOptions[0].textContent:item.nombre;
  form.hidden=false;
  panel('review');
  $('text').focus();
}
$('general').onclick=()=>{mark(null);hit={};compose()};
for(const id of ['point','area'])$(id).onclick=()=>{
  stop();mark(null);tool=id;
  status(id==='point'?'Pulsa en el punto que quieres comentar.':'Arrastra para delimitar la zona.');
};
function coords(e){
  const b=stage.getBoundingClientRect();
  return {x:(e.clientX-b.left)/b.width,y:(e.clientY-b.top)/b.height};
}
function actualizarCara(){
  if(item.pulsador&&(mode==='3D'||mode==='Coche')){
    $('side').value=Math.cos(viewer.view.yaw-orientation())<0?'interior':'exterior';
  }
  mark(null);
  draw();
}
function desplazar(dx,dy){
  viewer.view.x+=dx/stage.clientWidth;
  viewer.view.y+=dy/stage.clientHeight;
  mark(null);
  draw();
}
controlarCamara({canvas:stage,eventos:new AbortController()},{
  habilitada:()=>!loading&&form.hidden&&mode!=='Prueba'&&!!viewer.view,
  girar(dx,dy){
    const v=viewer.view;
    v.yaw-=dx*.008;
    v.pitch=Math.max(-1.55,Math.min(1.55,v.pitch+dy*.008));
    actualizarCara();
  },
  desplazar,
  pellizco(factor,mx,my,dx,dy,giro){
    const v=viewer.view;
    const antes=v.zoom;
    v.zoom=Math.max(.2,Math.min(50,v.zoom*factor));
    const k=1-v.zoom/antes;
    v.x+=k*(mx/stage.clientWidth-v.x)+dx/stage.clientWidth;
    v.y+=k*(-my/stage.clientHeight-v.y)-dy/stage.clientHeight;
    v.yaw-=giro;
    actualizarCara();
  },
  doble(){if(!tool)$('fit').click()},
  arrastrar(inicio,punto){
    if(tool!=='area')return false;
    const a=coords(inicio),b=coords(punto);
    mark({x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.abs(a.x-b.x),h:Math.abs(a.y-b.y)});
    return true;
  },
  finArrastre(){
    if(tool!=='area'||!rect)return;
    hit=viewer.pick(rect.x+rect.w/2,rect.y+rect.h/2);
    $('part').value=hit.key||'';
    draw();
    compose();
  },
  pulsar
});
function pulsar(e){
  const p=coords(e);
  hit=viewer.pick(p.x,p.y);
  if(mode==='Coche'&&objects.has(hit.montaje)&&!tool){
    const target=objects.get(hit.montaje);
    return openItem(target.hoja?objects.get(target.puerta):target);
  }
  $('part').value=hit.key||'';
  draw();
  mark(tool?p:null);
  if(tool)compose();
};
new ResizeObserver(draw).observe(stage);
document.onkeydown=e=>{
  if(e.key==='Escape'&&form.hidden){panel();tool='';mark(null)}
};
async function save(note){
  let saved;
  if(servidor){
    const res=await fetch('/notas',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(note)});
    if(!res.ok)throw Error(res.status===409?'Revisión modificada. Recarga para ver los cambios.':'No se pudo guardar. Comprueba el tamaño de la imagen.');
    saved=await res.json();
  }else{
    saved={...note,revision:(note.revision??0)+1};
    await guardarNotaNavegador(saved);
    if(carpeta) await escribirNotaCarpeta(carpeta,saved);
  }
  const index=notes.findIndex(n=>n.id===saved.id);
  if(index<0)notes.push(saved);else notes[index]=saved;
  renderNotes();
}
form.onsubmit=async e=>{
  e.preventDefault();
  if(!$('text').value.trim())return;
  const submit=form.querySelector('.primary');
  submit.disabled=true;
  try{
    const file=$('photo').files[0];
    let photo=null;
    if(file){
      const bitmap=await createImageBitmap(file);
      const canvas=document.createElement('canvas');
      const scale=Math.min(1,1920/Math.max(bitmap.width,bitmap.height));
      canvas.width=bitmap.width*scale;canvas.height=bitmap.height*scale;
      canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
      photo=canvas.toDataURL('image/jpeg',.9);
      bitmap.close();
    }
    await save({formato:2,id:crypto.randomUUID(),revision:0,fecha:new Date().toISOString(),estado:'Pendiente',
      objeto:item.id,cara:item.pulsador?$('side').value:null,nombre:item.nombre,modo:mode,parte:$('part').value,rutaParte:viewer.indice.ruta($('part').value),
      filtros:viewer.indice.filtros(viewer.view),componente:$('scope').textContent,
      impacto:hit,marca:rect,vista:viewer.view,ventana:[stage.clientWidth,stage.clientHeight],
      texto:$('text').value,captura:await viewer.capture(rect),foto:photo});
    cancel();status('Comentario guardado');
  }catch(error){alert(error.message)}
  finally{submit.disabled=false}
};
function renderNotes(){
  const pending=notes.filter(n=>n.estado!=='Aprobado');
  $('pending').textContent='Pendientes · '+pending.length;
  $('heading').firstChild.textContent=all?'Pendientes':'Comentarios';
  const list=$('list');
  list.replaceChildren();
  const visible=all?pending:notes.filter(n=>n.objeto===item.id||(item.pulsador&&objects.get(n.objeto)?.objeto===item.objeto));
  if(!visible.length)list.textContent=all?'Todo revisado.':'Selecciona un punto, una zona o añade una nota.';
  for(const n of visible.sort((a,b)=>b.fecha.localeCompare(a.fecha))){
    const article=document.createElement('article');
    const label=document.createElement('small');
    label.textContent=n.nombre+' · '+n.componente+' · '+n.modo;
    const text=document.createElement('p');
    text.textContent=n.texto;
    const state=document.createElement('select');
    state.ariaLabel='Estado';
    for(const s of ['Pendiente','En curso','Aplicado','Aprobado'])state.add(new Option(s,s,false,n.estado===s));
    state.onchange=()=>save({...n,estado:state.value}).catch(e=>{alert(e.message);renderNotes()});
    article.append(label,text,state);
    const f=objects.get(n.objeto);
    if(f)button(article,'Ver',()=>openItem(f,n.modo,n));
    if(n.captura||n.foto)button(article,'Comparar',async()=>{
      if(f&&!await openItem(f,n.modo,n))return;
      $('compare').replaceChildren();
      for(const [name,url] of [['Original',n.captura],['Actual',f&&await viewer.capture(n.marca)],['Referencia',n.foto]]){
        if(!url)continue;
        const figure=document.createElement('figure');
        const img=new Image();
        img.src=url;img.alt=name;
        figure.append(name,img);
        $('compare').append(figure);
      }
      document.querySelector('dialog').showModal();
    });
    list.append(article);
  }
}
$('close').onclick=()=>document.querySelector('dialog').close();
const [id,requested]=location.hash.slice(1).split('/');
const initial=objects.get(id)||library[1];
// Los enlaces históricos 2D siguen siendo válidos para las revisiones anteriores.
async function activarCarpeta(elegirNueva=false){
  try{
    let handle=elegirNueva?null:await leerCarpetaGuardada();
    if(handle){
      const perm=await handle.requestPermission({mode:'readwrite'});
      if(perm!=='granted')handle=null;
    }
    if(!handle){
      handle=await window.showDirectoryPicker({id:'metroedu-estudio',mode:'readwrite'});
      await guardarCarpeta(handle);
    }
    carpeta=handle;
    const leidas=await leerNotasCarpeta(carpeta);
    notes.splice(0,notes.length,...leidas);
    for(const n of leidas)await guardarNotaNavegador(n);
    $('folder').textContent='Carpeta conectada';
    pressed($('folder'),true);
    renderNotes();
    status('Carpeta local conectada ('+leidas.length+' notas)');
  }catch(error){
    if(error?.name!=='AbortError')status('No se pudo abrir la carpeta local.');
  }
}
if(!servidor&&'showDirectoryPicker' in window){
  const btn=$('folder');
  btn.hidden=false;
  if(carpeta){
    btn.textContent='Carpeta conectada';
    pressed(btn,true);
  }else if(await leerCarpetaGuardada()){
    btn.textContent='Reconectar carpeta';
  }
  btn.onclick=()=>activarCarpeta(!!carpeta);
}
await openItem(initial,modes(initial).includes(requested)||requested==='2D'?requested:undefined);
let notesVersion=initialNotes;
async function refresh(){
  if(!servidor)return;
  try{
    const [current,changes]=await json('/version');
    if(current!==initialVersion){
      if(form.hidden&&!tool&&!loading&&!document.querySelector('dialog').open){
        location.reload();
        return;
      }
      status('Cambios disponibles. Se actualizará al terminar la revisión actual.');
    }
    if(changes!==notesVersion){
      const updated=await json('/notas');
      notes.splice(0,notes.length,...updated);
      notesVersion=changes;
      renderNotes();
    }
  }catch{
    status('Servidor local desconectado. Reintentando…');
  }
  setTimeout(refresh,1200);
}
window.addEventListener('pageshow',event=>{if(event.persisted&&form.hidden)location.reload()});
if(servidor)setTimeout(refresh,1200);
