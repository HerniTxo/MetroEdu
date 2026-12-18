import {controlarCamara} from '../motor/controles.mjs';
import {leerContenido} from '../datos/contenidos.mjs';
import {coleccion,buscar} from '../datos/coleccion.mjs';
import {movimiento} from '../planos/movimiento.mjs';
import {crearCatalogo,zonas} from '../planos/catalogo.mjs';
import {anclaje} from '../planos/generador.mjs';
import {objetoTechoNR} from '../models/techo-n-r.mjs';
import {objetoTechoM} from '../models/techo-m.mjs';
import {destinoPanelNeumatico,esPanelNeumatico,objetoPanelNeumatico,panelDelBloque,vistaPanelNeumatico} from '../planos/panel-neumatico.mjs';
import {revisiones} from './revisiones.mjs';
import * as viewer from './visor.mjs';
import {colorTapiceriaAsiento,objetoAsientoDoble} from '../models/asiento-doble.mjs';

const $=id=>document.getElementById(id);
const form=document.querySelector('form');
const stage=$('stage');
const json=async url=>(await fetch(url,{cache:'no-store'})).json();
async function detectarServidor(){
  // El servidor de edición solo sirve el Estudio en la raíz de localhost.
  if(new URL('../',import.meta.url).pathname!=='/'||
     !['127.0.0.1','localhost'].includes(location.hostname))return null;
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
let frames=await leerContenido('encuadres',{cache:servidor?'no-store':'default'});
const notes=[];
let editing=false;
const cat=crearCatalogo(data,library);
const fichaPanel={
  id:'panel-neumatico', nombre:'Panel Neumático', modulo:'panel-neumatico.js',
  panelNeumatico:true, instalaciones:[]
};
const objects=new Map(library.map(f=>[f.id,f]));
objects.set(fichaPanel.id,fichaPanel);
for(const m of cat.montajes.values()){
  if(esPanelNeumatico(m))objects.set(m.id,m);
}
if(servidor){
  const {borradores}=await import('./borradores.mjs');
  for(const ficha of borradores){
    cat.objetos.set(ficha.id,ficha);
    objects.set(ficha.id,ficha);
  }
}
for(const c of cat.coches.values()) $('car').add(new Option('UT '+c.serie+' · '+c.numero,c.id));
const modelosCatalogo=coleccion(cat,data);
const models=modelosCatalogo.filter(f=>f.id!==objetoPanelNeumatico);
for(const category of [...new Set(models.filter(f=>f.modulo||f.construir||f.montajes.length).map(f=>f.grupo))].sort()){
  $('category').add(new Option(category,category));
}
for(const f of models)for(const m of f.montajes){
  objects.set(m.id,{...m,nombre:m.codigo+' · '+f.nombre});
}
function installations(f){
  const model=cat.objetos.get(f.objeto);
  const uses=(model?.instalaciones??[]).map(id=>objects.get(id)).filter(Boolean);
  $('installation').hidden=uses.length<2;
  $('installation').replaceChildren(...uses.map(m=>{
    const variante=m.objeto==='tren-bloque-neumatico'?(m.bomba?' · Con bomba':' · Sin bomba'):'';
    return new Option('UT '+m.serie+' · '+cat.coches.get(m.coche).numero+' · '+m.codigo+variante,m.id);
  }));
  $('installation').value=f.id;
}
const motorizacion=f=>(f.bomba??f.motorizado)?'con':'sin';
$('motorVariant').onchange=async()=>{
  const actual=item;
  const tipo=$('motorVariant').value;
  const candidatos=cat.objetos.get(actual.objeto).instalaciones
    .map(id=>objects.get(id)).filter(f=>motorizacion(f)===tipo);
  const destino=candidatos.find(f=>f.serie===actual.serie && f.codigo===actual.codigo)
    ?? candidatos.find(f=>f.serie===actual.serie)
    ?? candidatos.find(f=>f.codigo===actual.codigo) ?? candidatos[0];
  if(!destino || !await openItem(destino,mode))$('motorVariant').value=motorizacion(item);
};
$('installation').onchange=async()=>{
  if(!await openItem(objects.get($('installation').value)))$('installation').value=item.id;
};
function frameKey(){
  if(item.pulsador||item.hoja)return item.objeto+'.'+$('side').value;
  return item.id;
}
function orientation(){
  return item.coche?(anclaje(item,data.shared_geometry)?.giro??0):0;
}
function restoreFrame(){
  const apertura=viewer.view.progresoPuerta;
  viewer.reset();
  viewer.view.progresoPuerta=apertura;
  const saved=frames[frameKey()];
  const inside=(item.pulsador||item.hoja)&&$('side').value==='interior';
  const panel=panelDelBloque(item,cat);
  const techo=item.objeto===objetoTechoNR||item.objeto===objetoTechoM;
  const angle=panel?vistaPanelNeumatico.yaw:saved?.yaw??item.encuadre?.yaw??(techo?.22:inside?Math.PI:0);
  const pitch=panel?vistaPanelNeumatico.pitch:item.encuadre?.pitch??(techo?1.18:0);
  Object.assign(viewer.view,{pitch},panel?null:saved,{yaw:orientation()+angle});
  mark(null);
  time(0);
}
$('side').onchange=()=>{
  stop();
  viewer.draw('', $('side').value==='interior'?'exterior':'interior',0);
  restoreFrame();
};
async function saveFrame(remove){
  if(!servidor||!editing)return;
  const clave=frameKey();
  const {yaw,pitch,zoom,x,y}=viewer.view;
  const angle=yaw-orientation();
  const vista=remove?null:{yaw:Math.atan2(Math.sin(angle),Math.cos(angle)),pitch,zoom,x,y};
  if((item.pulsador||item.hoja)&&vista&&(Math.cos(angle)<0)!==($('side').value==='interior')){
    return status('Elige la cara que estás viendo antes de guardar.');
  }
  try{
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
const layers=[...document.querySelectorAll('[data-layer]')];
const draw=()=>{
  viewer.draw($('part').value,$('side').value);
  if(mode==='Coche'&&viewer.view)for(const b of layers)pressed(b,!viewer.view.capasOcultas.includes(b.dataset.layer));
};
$('upholsteryColor').value=colorTapiceriaAsiento;
$('upholsteryColor').oninput=()=>{
  viewer.colorearTapiceria($('upholsteryColor').value);
  draw();
};
function limpiarSeleccion(){
  mark(null);hit={};$('part').value='';
}
for(const b of layers)b.onclick=()=>{
  const ocultas=new Set(viewer.view.capasOcultas);
  const nombre=b.dataset.layer;
  if(ocultas.has(nombre))ocultas.delete(nombre);else ocultas.add(nombre);
  viewer.view.capasOcultas=[...ocultas];
  if(viewer.seleccionOculta())seleccionar('');
  else {limpiarSeleccion();draw()}
};
$('inside').onclick=()=>{
  seleccionar('');
  Object.assign(viewer.view,{foco:null,pitch:1.52,yaw:0,x:0,y:0,zoom:1,capasOcultas:['techo'],solo:'',hidden:[],ghost:[]});
  draw();
};
let propuesta='';
const inicioRevisiones=location.hash==='#revisiones';
let retorno;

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
for(const [id,nombre,opciones] of [
  ['seriesFilter','Todas las series',[...new Set(models.flatMap(f=>f.series))].sort().map(v=>[v,'UT '+v])],
  ['zoneFilter','Todas las zonas',Object.entries(zonas)],
  ['actionFilter','Todas las funciones',[...new Set(models.flatMap(f=>f.acciones))].sort().map(v=>[v,v])]
]){
  $(id).add(new Option(nombre,''));
  for(const [key,text] of opciones)$(id).add(new Option(text,key));
  $(id).onchange=list;
}
function list(){
  const source=$('source').selectedIndex;
  $('openCar').hidden=$('car').hidden=source!==1;
  $('items').replaceChildren();
  const filtros={q:$('search').value,grupo:$('category').value,serie:$('seriesFilter').value,zona:$('zoneFilter').value,accion:$('actionFilter').value,coche:source===1?$('car').value:''};
  const results=buscar(models,filtros);
  if(filtros.zona){
    const borradores=models.filter(f=>f.construir&&f.zona===filtros.zona);
    results.push(...buscar(borradores,{...filtros,zona:''}));
  }
  for(const {f,usos} of results){
    if(source===2&&!f.modulo&&!f.construir)continue;
    const matches=usos.filter(m=>objects.has(m.id));
    const target=objects.get(f.id)??objects.get(matches.find(m=>m.id===item?.id)?.id??matches[0]?.id);
    if(!target){
      if(usos.length){
        const enlace=document.createElement('a');
        enlace.href='../planos.html?elemento='+encodeURIComponent(usos[0].id);
        enlace.textContent=f.nombre+' · Ver en tren ↗';
        $('items').append(enlace);
      }
      continue;
    }
    const label=f.nombre+(matches.length>1?' · '+matches.length:'');
    pressed(button($('items'),label,()=>openItem(target,mode==='Prueba'&&modes(target).includes('Prueba')?'Prueba':undefined)),item===target);
  }
  if(!$('items').childElementCount)$('items').textContent='Sin modelos para estos filtros.';
}
$('openCar').onclick=()=>{
  const inicio=[...objects.values()].find(f=>f.coche===$('car').value&&f.pulsador);
  if(inicio)openItem(inicio,'Coche',null,null,false);
};
$('category').onchange=$('source').onchange=$('car').onchange=$('search').oninput=list;
const pulso=movimiento(), maniobraPuerta=movimiento();
let abrirPuerta=false;
function rotularPuerta(){
  $('togglePassengerDoor').textContent=abrirPuerta?'Cerrar puerta':'Abrir puerta';
}
$('togglePassengerDoor').onclick=()=>{
  const inicio=viewer.view.progresoPuerta??0;
  abrirPuerta=!abrirPuerta;
  const destino=abrirPuerta?1:0;
  rotularPuerta();
  maniobraPuerta.iniciar(t=>{
    viewer.view.progresoPuerta=inicio+(destino-inicio)*t;
    draw();
  },Math.max(1,900*Math.abs(destino-inicio)),t=>t);
};
$('pressDoor').onclick=()=>{
  const cara=$('side').value;
  pulso.iniciar(t=>{
    viewer.view.pulsacion=Math.sin(Math.PI*t)*100;
    viewer.draw('',cara);
  },350);
};
$('toggleCabinet').onclick=()=>reproducir(viewer.view.time===100?0:100);
function stop(){
  pulso.cancelar();
  cancelAnimationFrame(animation);
  animation=null;
  $('play').textContent=viewer.movement()==='pantografo'?'Elevar':'▶';
}
function time(t){
  viewer.view.time=t;
  if(viewer.movement()==='pulsador'){
    viewer.view.pulsacion=t;
  }
  if(item?.armarioModular)$('toggleCabinet').textContent=t===100?'Cerrar':'Abrir';
  $('time').value=t;
  $('percent').textContent=Math.round(t)+' %';
  draw();
}
$('time').oninput=()=>{stop();time(+$('time').value)};
function reproducir(destino){
  stop();
  if(viewer.view.time===destino)return;
  let last=performance.now();
  function frame(now){
    const diferencia=destino-viewer.view.time;
    const avance=Math.min(Math.abs(diferencia),(now-last)*$('speed').value/12);
    time(viewer.view.time+Math.sign(diferencia)*avance);
    last=now;
    if(viewer.view.time===destino)stop();
    else animation=requestAnimationFrame(frame);
  }
  $('play').textContent=viewer.movement()==='pantografo'?'Pausar':'Ⅱ';
  animation=requestAnimationFrame(frame);
}
$('play').onclick=()=>{
  if(animation)return stop();
  if(viewer.movement()!=='pantografo'&&viewer.view.time>=100)time(0);
  reproducir(100);
};
$('foldPantograph').onclick=()=>reproducir(0);
function mark(r){
  rect=r;
  const marker=$('marker');
  marker.hidden=!r;
  if(!r)return;
  marker.classList.toggle('dot',!r.w);
  Object.assign(marker.style,{left:r.x*100+'%',top:r.y*100+'%',width:r.w?r.w*100+'%':'20px',height:r.h?r.h*100+'%':'20px'});
}
function cancel(){
  for(const id of ['actions','parts','motion','frames','layers'])$(id).inert=false;
  form.reset();
  form.hidden=true;
  mark(null);
  tool='';
  hit={};
  status('');
}
$('cancel').onclick=cancel;
function modes(f){
  if(f.montajePanel)return ['Prueba'];
  if(f.panelNeumatico)return ['Prueba','3D'];
  const disponibles=['3D'];
  if(f.modulo||f.pulsador||f.hoja||f.armarioModular)disponibles.push('Prueba');
  if(f.coche)disponibles.push('Coche');
  return disponibles;
}
async function openItem(f,next=modes(f)[0],note,volver,ubicar=true){
  if(loading||!form.hidden&&$('text').value&&!confirm('¿Descartar el comentario sin guardar?'))return false;
  loading=true;
  if(item?.id!==f.id)propuesta='';
  if(note?.revisionPieza)propuesta=note.revisionPieza.propuesta??'';
  retorno=volver;
  $('selection').hidden=next!=='Coche';
  $('locate').hidden=next!=='Coche';
  maniobraPuerta.cancelar();
  abrirPuerta=false;
  rotularPuerta();
  $('testActions').hidden=!f.pulsador&&(next!=='Prueba'||!(f.hoja||f.armarioModular));
  $('togglePassengerDoor').hidden=!f.pulsador;
  $('toggleCabinet').hidden=!f.armarioModular;
  $('toggleCabinet').textContent='Abrir';
  $('pressDoor').hidden=next==='Coche'||!f.pulsador&&!f.hoja;
  stop();cancel();panel();
  const frontalAntiguo=next==='2D';
  item=f;mode=frontalAntiguo?'3D':next;all=false;
  $('variants').hidden=f.objeto!=='tren-bogie'&&f.objeto!=='tren-bloque-neumatico';
  $('motorVariant').value=motorizacion(f);
  installations(f);
  if($('source').selectedIndex===(f.coche?2:1))$('source').selectedIndex=0;
  if(f.coche)$('car').value=f.coche;
  $('title').textContent=mode==='Coche'?'Coche · '+f.coche.toUpperCase():f.nombre;
  if(f.todosLosCoches)$('title').textContent+=' · UT '+f.series.join('/')+' · Todos los coches';
  if(f.serieProvisional)$('title').textContent+=' · '+f.ubicacion+' · UT '+f.series.join('/')+' (Por confirmar)';
  const montaje=f.montajePanel&&cat.montajes.get(f.montajePanel);
  if(montaje)$('title').textContent=f.nombre+' · UT '+montaje.serie+' · '+cat.coches.get(montaje.coche).numero;
  $('views').replaceChildren();
  for(const v of modes(f)){
    const cambiar=()=>v==='Coche'?openItem(f,v):openItem(f,v,null,retorno);
    if(!montaje)pressed(button($('views'),v,cambiar),mode===v);
  }
  if(f.objeto==='tren-bloque-neumatico'){
    button($('views'),'Panel Neumático',()=>openItem(objects.get(f.hijos[0]),'3D'));
  }else if(f.objeto==='tren-panel-neumatico'){
    button($('views'),'Bloque neumático',()=>openItem(objects.get(f.padre),'3D'));
    button($('views'),'Ver panel',()=>location.assign(destinoPanelNeumatico(f.id,null,true)));
  }
  if(montaje)button($('views'),'Volver al tren',()=>volverAlPanelMontado(montaje));
  $('layers').hidden=mode!=='Coche';
  if(retorno)button($('views'),'Volver al coche',()=>openItem(retorno.item,'Coche',retorno));
  list();renderNotes();
  try{
    const options=await viewer.build(f,mode,data,cat);
    $('upholstery').hidden=f.objeto!==objetoAsientoDoble;
    viewer.colorearTapiceria($('upholsteryColor').value);
    $('metrics').hidden=mode==='Prueba';
    const costes=viewer.coste();
    const modelo=f.panelNeumatico?fichaPanel:cat.objetos.get(f.objeto??f.id);
    $('cost').textContent=(mode==='Coche'?'Coche completo, con capas ocultas incluidas':modelo.nombre+' · '+modelo.instalaciones.length+' instalaciones registradas')+
      ' · '+costes+'. Recuento de la escena, sin estimar el tiempo de dibujo.';
    $('parts').hidden=!options.length||mode==='Prueba';
    for(const id of ['part','solo','ghost','hide'])$(id).hidden=mode==='Coche';
    $('part').replaceChildren(new Option('Objeto completo',''),...options.map(([k,name])=>new Option(name,k)));
    const movimientoActual=viewer.movement();
    const pantografo=movimientoActual==='pantografo';
    $('motion').hidden=mode==='Prueba'||!movimientoActual;
    $('play').textContent=pantografo?'Elevar':'▶';
    $('foldPantograph').hidden=!pantografo;
    $('time').setAttribute('aria-label',pantografo?'Altura del pantógrafo':'Progreso de la acción');
    $('track').textContent=pantografo?'Pantógrafo':movimientoActual==='pulsador'?'Pulsador':movimientoActual==='metacrilato'?'Tapa':'Puerta';
    for(const id of ['fit','point','area'])$(id).hidden=mode==='Prueba';
    $('frames').hidden=mode==='Prueba'?!(f.pulsador||f.hoja):mode!=='3D'||(!editing&&!f.pulsador&&!f.hoja);
    $('side').hidden=!f.pulsador&&!f.hoja;
    $('side').value=note?.cara||'exterior';
    if(mode==='3D'||mode==='Prueba'&&!f.modulo)restoreFrame();
    if(mode==='Coche'&&!note&&ubicar)localizarMontaje(f,esPanelNeumatico(f));
    if(frontalAntiguo){
      viewer.reset();
      if(note)status('Frontal anterior. Consulta la captura original · '+note.texto);
    }else if(note){
      Object.assign(viewer.view,structuredClone(note.vista));
      abrirPuerta=(viewer.view.progresoPuerta??0)>.5;
      rotularPuerta();
      const {seleccion,falta}=viewer.indice.restaurar(note,viewer.view);
      $('part').value=seleccion;
      mark(note.marca);
      hit=note.impacto;
      if(falta){
        status('Referencia pendiente de reasignar · '+note.componente+' · '+note.texto);
      }else status(note.texto??'');
    }
    if(mode==='Coche')mostrarSeleccion();
    time(viewer.view.time);
    history.replaceState(null,'','#'+f.id+'/'+mode);
    return true;
  }catch(e){status('Error al abrir la pieza · '+e.message);console.error(e);return false}
  finally{loading=false}
}
$('part').onchange=()=>{mark(null);hit={};draw()};
$('fit').onclick=()=>{stop();if(mode==='Coche'){vistaGeneral();return;}if(mode==='3D')return restoreFrame();viewer.reset();mark(null);time(0)};
$('reset').onclick=()=>{Object.assign(viewer.view,{hidden:[],ghost:[],solo:'',capasOcultas:[]});limpiarSeleccion();draw()};
for(const [id,key] of [['solo','solo'],['hide','hidden'],['ghost','ghost']]){
  $(id).onclick=()=>{
    const k=$('part').value;
    if(!k)return status('Selecciona un componente en el modelo o en la lista.');
    if(key==='solo')viewer.view.solo=k;
    else viewer.view[key].push(k);
    draw();
  };
}
for(const k of ['Corregir forma','Simplificar','Añadir función','Revisar catálogo','Revisar posible duplicado','Otra consulta'])$('kind').add(new Option(k,k));
function objetivo(){
  if(mode==='Coche')return objects.get(hit?.montaje)??objects.get(viewer.view.seleccion)??{id:item.coche};
  return objects.get(hit?.montaje)??item;
}
function alcance(){
  const destino=objetivo();
  if(cat.coches.has(destino.id))return {tipo:$('kind').value,alcance:'coche',propuesta:$('proposal').value,destino:destino.id,modelo:destino.id,instalaciones:[]};
  const modelo=destino.panelNeumatico?fichaPanel:cat.objetos.get(destino.objeto??destino.id);
  const rango=$('range').value;
  const usos=modelo.instalaciones.filter(id=>rango==='modelo'||rango==='serie'&&cat.montajes.get(id).serie===destino.serie||rango==='montaje'&&id===destino.id);
  return {propuesta:$('proposal').value,tipo:$('kind').value,alcance:rango,modelo:modelo.id,destino:destino.id,serie:destino.serie,instalaciones:usos};
}
function impacto(){
  const a=alcance();
  if(a.alcance==='coche'){
    $('impact').textContent='Sin pieza identificada. Describe su ubicación en el coche.';
    return;
  }
  $('impact').textContent=a.modelo+' · '+(a.alcance==='consulta'?'Sin alcance confirmado':
    a.instalaciones.length+' instalaciones previstas'+(a.instalaciones.length?' · '+a.instalaciones.slice(0,3).join(', ')+(a.instalaciones.length>3?'…':''):''));
}
$('range').onchange=impacto;
function compose(){
  stop();
  for(const id of ['actions','parts','motion','frames','layers'])$(id).inert=true;
  tool='';
  all=false;renderNotes();
  $('scope').textContent=mode==='Coche'?(objetivo().nombre??item.coche):$('part').value?$('part').selectedOptions[0].textContent:item.nombre;
  const destino=objetivo();
  $('range').replaceChildren(new Option('Por decidir','consulta'));
  if(destino.coche)$('range').add(new Option('Solo '+destino.id,'montaje'));
  if(destino.serie)$('range').add(new Option('Modelo en UT '+destino.serie,'serie'));
  $('range').add(new Option('Modelo completo','modelo'));
  $('proposal').value=propuesta;
  if(cat.coches.has(destino.id))$('range').replaceChildren(new Option('Este coche · '+destino.id,'coche'));
  impacto();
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
  if(item.pulsador||item.hoja){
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
  habilitada:()=>!loading&&form.hidden&&!(mode==='Prueba'&&item.modulo)&&!!viewer.view,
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
  doble(e){
    if(tool)return;
    if(mode==='Coche'){
      // dblclick redondea las coordenadas del último pointerup.
      if(e.type==='dblclick')return abrirSeleccion(true);
      const p=coords(e);
      const m=viewer.pick(p.x,p.y).montaje;
      if(m&&m===viewer.view.seleccion)abrirSeleccion(true);
      else pulsar(e);
    }else if(esPanelNeumatico(item))location.assign(destinoPanelNeumatico(item.id,null,true));
    else $('fit').click();
  },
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
function mostrarSeleccion(){
  const target=objects.get(viewer.view.seleccion);
  $('motion').hidden=!viewer.movement()||target?.id!==item.id;
  $('locate').title='Localizar '+item.nombre;
  $('selectedName').textContent=target?target.nombre+' · '+cat.objetos.get(target.objeto).categoria:'Toca una pieza para identificarla';
  for(const id of ['clearPart','openPart','focusPart'])$(id).hidden=!target;
}
function seleccionar(id){
  if(animation)stop();
  limpiarSeleccion();
  viewer.view.seleccion=objects.has(id)?id:'';
  mostrarSeleccion();
  draw();
}
function vistaGeneral(){
  Object.assign(viewer.view,{foco:null,zoom:1,x:0,y:0});
  seleccionar('');
}
function localizarMontaje(target,cerca=false){
  viewer.localizar(target,cerca,panelDelBloque(target,cat));
}
function abrirSeleccion(doble=false){
  const target=objects.get(viewer.view.seleccion);
  if(!target)return;
  if(doble&&panelDelBloque(target,cat)){
    if(esPanelNeumatico(target)&&viewer.panelEncuadrado(target)){
      location.assign(destinoPanelNeumatico(target.id,null,true));
    }else{
      localizarMontaje(target,true);
      draw();
    }
    return;
  }
  const origen={item,vista:structuredClone(viewer.view),cara:$('side').value,impacto:{}};
  openItem(target,'3D',null,origen);
}
$('openPart').onclick=()=>abrirSeleccion();
$('clearPart').onclick=()=>seleccionar('');
$('locate').onclick=()=>{limpiarSeleccion();localizarMontaje(item);mostrarSeleccion();draw()};
$('focusPart').onclick=()=>{localizarMontaje(objects.get(viewer.view.seleccion),true);draw()};
function pulsar(e){
  const p=coords(e);
  hit=viewer.pick(p.x,p.y);
  if(mode==='Coche'&&!tool)return seleccionar(hit.montaje);
  if(mode==='Prueba')return;
  $('part').value=hit.key||'';
  draw();
  mark(tool?p:null);
  if(tool)compose();
};
new ResizeObserver(draw).observe(stage);
document.onkeydown=e=>{
  if(e.key==='Escape'&&form.hidden&&!document.querySelector('dialog[open]')){if(mode==='Coche')seleccionar('');panel();tool='';mark(null)}
};
async function save(note){
  if(!servidor)return;
  const res=await fetch('/notas',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(note)});
  if(!res.ok)throw Error(res.status===409?'Revisión modificada. Recarga para ver los cambios.':'No se pudo guardar. Comprueba el tamaño de la imagen.');
  const saved=await res.json();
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
    await save({formato:2,revisionPieza:alcance(),id:crypto.randomUUID(),revision:0,fecha:new Date().toISOString(),estado:'Pendiente',
      objeto:item.id,cara:item.pulsador||item.hoja?$('side').value:null,nombre:item.nombre,modo:mode,parte:$('part').value,rutaParte:viewer.indice.ruta($('part').value),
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
  const visible=all?pending:notes.filter(n=>n.objeto===item.id||n.revisionPieza?.destino===item.id||n.revisionPieza?.instalaciones?.includes(item.id)||(item.pulsador&&objects.get(n.objeto)?.objeto===item.objeto));
  if(!visible.length)list.textContent=all?'Todo revisado.':'Selecciona un punto, una zona o añade una nota.';
  for(const n of visible.sort((a,b)=>b.fecha.localeCompare(a.fecha))){
    const article=document.createElement('article');
    const label=document.createElement('small');
    const a=n.revisionPieza;
    label.textContent=(a?[a.propuesta,a.tipo].filter(Boolean).join(' · ')+' · '+a.alcance+' · '+a.destino+' · ':'')+n.nombre+' · '+n.componente+' · '+n.modo;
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
const contextoPanel=new URLSearchParams(location.search);
function volverAlPanelMontado(montaje){
  if(contextoPanel.get('volver')==='estudio'){
    location.assign('./#'+montaje.id+'/Coche');
    return;
  }
  const url=new URL('../planos.html',location.href);
  url.searchParams.set('elemento',montaje.id);
  url.searchParams.set('encuadre','panel');
  const unidad=contextoPanel.get('unidad');
  if(cat.unidades.has(unidad))url.searchParams.set('unidad',unidad);
  location.assign(url.href);
}
const modeloInicial=id==='techo-exterior-n-r'?objetoTechoNR:id==='techo-exterior-m'?objetoTechoM:id;
const baseInicial=objects.get(id)||objects.get(models.find(f=>f.id===modeloInicial)?.montajes[0]?.id)||library[1];
const montajeInicial=cat.montajes.get(contextoPanel.get('montaje'));
const initial=baseInicial.panelNeumatico&&esPanelNeumatico(montajeInicial)?
  {...baseInicial,montajePanel:montajeInicial.id}:baseInicial;
// Los enlaces históricos 2D siguen siendo válidos para las revisiones anteriores.
async function setEditing(active){
  if(!servidor)return;
  if(active){
    const updated=await json('/notas');
    notes.splice(0,notes.length,...updated);
    editing=true;
    document.body.classList.add('editing');
    $('pending').hidden=false;
    pressed($('editMode'),true);
    if(item)$('frames').hidden=mode!=='3D';
    renderNotes();
    return;
  }
  if(!form.hidden&&$('text').value&&!confirm('¿Descartar el comentario sin guardar?'))return;
  cancel();panel();
  editing=false;
  document.body.classList.remove('editing');
  $('pending').hidden=true;
  pressed($('editMode'),false);
  if(item)$('frames').hidden=mode!=='3D'||(!item.pulsador&&!item.hoja);
}
if(servidor){
  $('editMode').hidden=false;
  pressed($('editMode'),false);
  $('editMode').onclick=()=>setEditing(!editing);
}
if(initial.montajePanel){
  document.body.classList.add('panel-montado');
  document.title='Panel Neumático · MetroEdu';
}
await openItem(initial,modes(initial).includes(requested)||requested==='2D'?requested:undefined);
revisiones(modelosCatalogo,(key,id)=>openItem(objects.get(key)).then(ok=>{if(ok)propuesta=id}),inicioRevisiones);
let notesVersion=initialNotes;
async function refresh(){
  if(!servidor)return;
  try{
    const [current,changes]=await json('/version');
    if(current!==initialVersion){
      if(form.hidden&&!tool&&!loading&&!document.querySelector('dialog[open]')){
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
