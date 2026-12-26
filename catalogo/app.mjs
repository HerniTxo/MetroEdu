import {alternarTirador} from '../planos/tiradores-bogie.mjs';
import {controlarCamara} from '../motor/controles.mjs';
import {leerContenido} from '../datos/contenidos.mjs';
import {coleccion,buscar} from '../datos/coleccion.mjs';
import {movimiento} from '../planos/movimiento.mjs';
import {crearCatalogo,zonas} from '../planos/catalogo.mjs';
import {anclaje} from '../planos/generador.mjs';
import {objetoTechoNR} from '../models/techo-n-r.mjs';
import {objetoTechoM} from '../models/techo-m.mjs';
import {destinoPanelNeumatico,esPanelNeumatico,objetoPanelNeumatico,panelDelBloque,vistaPanelNeumatico} from '../planos/panel-neumatico.mjs';
import * as viewer from './visor.mjs';
import {colorTapiceriaAsiento,objetoAsientoDoble} from '../models/asiento-doble.mjs';
import {esPupitre,idPupitre,piezasPupitre} from '../models/pupitre-ut500.js';

if(location.hash==='#revisiones'){
  location.replace('../revisiones.html');
}
window.addEventListener('hashchange',()=>{
  if(location.hash==='#revisiones')location.replace('../revisiones.html');
});

const $=id=>document.getElementById(id);
const stage=$('stage');
const [data,library,frames]=await Promise.all([
  leerContenido('trenes'),
  leerContenido('biblioteca'),
  leerContenido('encuadres')
]);
const cat=crearCatalogo(data,library);
const fichaPanel={
  id:'panel-neumatico', nombre:'Panel Neumático', modulo:'panel-neumatico.js',
  panelNeumatico:true, instalaciones:[]
};
const objects=new Map(library.map(f=>[f.id,f]));
let enlacesPupitre=new Map();
const clavesPupitre=new Map();
const selectorPupitre=$('elementoPupitre');
const maniobraPupitre=movimiento();
let animandoPupitre=false;
function seleccionarElementoPupitre(id){
  selectorPupitre.value=id;
  $('abrirElementoPupitre').disabled=!enlacesPupitre.has(id);
  $('part').value=clavesPupitre.get(id)??'';
  sincronizarMandoPupitre();
  draw();
}
function mandoPupitre(){
  const id=selectorPupitre.value;
  const {tecla,tapa}=viewer.mandoPupitre(clavesPupitre.get(id));
  return {tecla:enlacesPupitre.get(id)?.pulsable?tecla:null,tapa:id==='manual'?tapa:null};
}
function sincronizarMandoPupitre(){
  const {tecla,tapa}=mandoPupitre();
  const abierta=Boolean(tapa?.rotation.x<-.01);
  $('tapaManualPupitre').hidden=!tapa;
  $('tapaManualPupitre').disabled=animandoPupitre;
  $('tapaManualPupitre').ariaExpanded=String(abierta);
  $('tapaManualPupitre').textContent=abierta?'Cerrar tapa':'Abrir tapa';
  $('pulsarElementoPupitre').hidden=!tecla;
  $('pulsarElementoPupitre').disabled=animandoPupitre||Boolean(tapa&&!abierta);
}
function animarMandoPupitre(aplicar){
  animandoPupitre=true;
  sincronizarMandoPupitre();
  maniobraPupitre.iniciar(t=>{
    aplicar(t);
    if(t===1){
      animandoPupitre=false;
      sincronizarMandoPupitre();
    }
    draw();
  },280,t=>t);
}
$('tapaManualPupitre').onclick=()=>{
  const {tapa}=mandoPupitre();
  if(!tapa||animandoPupitre)return;
  const inicio=tapa.rotation.x;
  const fin=inicio<-.01?0:-1.89;
  animarMandoPupitre(t=>{tapa.rotation.x=inicio+(fin-inicio)*(1-Math.cos(t*Math.PI))/2;});
};
$('pulsarElementoPupitre').onclick=()=>{
  const {tecla,tapa}=mandoPupitre();
  if(!tecla||animandoPupitre||tapa&&tapa.rotation.x===0)return;
  const inicio=tecla.position.z;
  const recorrido=enlacesPupitre.get(selectorPupitre.value).ficha==='arranque-ut500'?2.5:.31;
  animarMandoPupitre(t=>{
    const pulsada=t>0&&t<1;
    tecla.position.z=pulsada?inicio-Math.sin(t*Math.PI)*recorrido:inicio;
    tecla.userData.iluminar?.(pulsada);
  });
};
function abrirElementoPupitre(id){
  const pieza=enlacesPupitre.get(id);
  if(!pieza)return;
  const destino=objects.get(pieza.ficha);
  const url=new URL('./',location.href);
  url.searchParams.set('desdePupitre',id);
  url.searchParams.set('pupitre',item.id);
  url.hash=destino.id+'/'+(modes(destino).includes('Prueba')?'Prueba':'3D');
  location.assign(url.href);
}
selectorPupitre.onchange=()=>seleccionarElementoPupitre(selectorPupitre.value);
$('abrirElementoPupitre').onclick=()=>abrirElementoPupitre(selectorPupitre.value);
objects.set(fichaPanel.id,fichaPanel);
for(const m of cat.montajes.values()){
  if(esPanelNeumatico(m))objects.set(m.id,m);
}
for(const c of cat.coches.values()) $('car').add(new Option('UT '+c.serie+' · '+c.numero,c.id));
const modelosCatalogo=coleccion(cat,data);
const models=modelosCatalogo.filter(f=>f.id!==objetoPanelNeumatico);
for(const category of [...new Set(models.filter(f=>f.modulo||f.montajes.length).map(f=>f.grupo))].sort()){
  $('category').add(new Option(category,category));
}
for(const f of models)for(const m of f.montajes){
  if(m.objeto===f.id)objects.set(m.id,{...m,nombre:m.codigo+' · '+f.nombre});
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
  if(!saved)viewer.encuadrarPieza();
  time(0);
}
$('side').onchange=()=>{
  stop();
  viewer.draw('', $('side').value==='interior'?'exterior':'interior',0);
  restoreFrame();
};
let item,mode,hit={},animation,loading=false;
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
  hit={};$('part').value='';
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
function abrirPanel(abierto){
  $('library').classList.toggle('open',abierto);
}
{
  const b=button($('library').querySelector('h2'),'Cerrar',()=>abrirPanel(false));
  b.className='dismiss';
}
$('browse').onclick=()=>abrirPanel(true);
function theme(dark){
  document.documentElement.classList.toggle('dark',dark);
  pressed($('theme'),dark);
  localStorage.catalogoTema=dark?'oscuro':'claro';
}
theme(localStorage.catalogoTema==='oscuro');
$('theme').onclick=()=>theme(localStorage.catalogoTema!=='oscuro');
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
  for(const {f,usos} of results){
    if(source===2&&!f.modulo)continue;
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
    const b=button($('items'),'',()=>openItem(target,mode==='Prueba'&&modes(target).includes('Prueba')?'Prueba':undefined));
    const nombre=document.createElement('span');
    nombre.textContent=f.nombre;
    b.append(nombre);
    if(matches.length>0){
      const uso=document.createElement('span');
      uso.className='uso';
      uso.textContent=matches.length+'×';
      uso.title=matches.length+(matches.length===1?' implementación en el tren':' implementaciones en el tren');
      uso.setAttribute('aria-label',uso.title);
      b.append(uso);
    }
    pressed(b,item?.id===target.id);
  }
  if(!$('items').childElementCount)$('items').textContent='Sin modelos para estos filtros.';
}
$('openCar').onclick=()=>{
  const inicio=[...objects.values()].find(f=>f.coche===$('car').value&&f.pulsador);
  if(inicio)openItem(inicio,'Coche',null,false);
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
function modes(f){
  if(esPupitre(f.objeto))return ['Coche'];
  if(f.montajePanel)return ['Prueba'];
  if(f.panelNeumatico)return ['Prueba','3D'];
  const disponibles=['3D'];
  if(f.modulo&&!f.soloVista3D||f.pulsador||f.hoja||f.armarioModular)disponibles.push('Prueba');
  if(f.coche)disponibles.push('Coche');
  return disponibles;
}
async function openItem(f,next=modes(f)[0],volver,ubicar=true){
  if(loading)return false;
  loading=true;
  retorno=volver;
  $('selection').hidden=next!=='Coche';
  $('locate').hidden=next!=='Coche';
  maniobraPuerta.cancelar();
  abrirPuerta=false;
  rotularPuerta();
  const puertaCoche=f.pulsador||f.codigo==='paso'&&next==='Coche';
  $('testActions').hidden=!puertaCoche&&(next!=='Prueba'||!(f.hoja||f.armarioModular));
  $('togglePassengerDoor').hidden=!puertaCoche;
  $('toggleCabinet').hidden=!f.armarioModular;
  $('toggleCabinet').textContent='Abrir';
  $('pressDoor').hidden=next==='Coche'||!f.pulsador&&!f.hoja;
  stop();abrirPanel(false);status('');
  const frontalAntiguo=next==='2D';
  item=f;mode=frontalAntiguo?'3D':next;
  const pupitre=esPupitre(f.id);
  const elementos=pupitre?piezasPupitre(f.id):[];
  enlacesPupitre=new Map(elementos.map(pieza=>[pieza.id,pieza]));
  selectorPupitre.replaceChildren(new Option('Selecciona un elemento',''),...elementos.map(pieza=>
    new Option(pieza.nombre??objects.get(pieza.ficha).nombre,pieza.id)));
  maniobraPupitre.cancelar();
  animandoPupitre=false;
  $('elementosPupitre').hidden=!pupitre;
  selectorPupitre.value='';
  $('abrirElementoPupitre').disabled=true;
  clavesPupitre.clear();
  sincronizarMandoPupitre();
  $('parts').hidden=true;
  const composiciones=f.composiciones??[];
  const composicion=f.composicion??composiciones[0]?.id;
  const selectorComposicion=$('composiciones');
  const enfocarComposicion=selectorComposicion.contains(document.activeElement);
  selectorComposicion.hidden=!composiciones.length;
  selectorComposicion.replaceChildren();
  for(const {id,nombre} of composiciones){
    pressed(button(selectorComposicion,nombre,()=>{
      if(id!==composicion)openItem({...f,composicion:id},mode,retorno);
    }),id===composicion);
  }
  if(enfocarComposicion)selectorComposicion.querySelector('[aria-pressed="true"]')?.focus();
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
    const cambiar=()=>v==='Coche'?openItem(f,v):openItem(f,v,retorno);
    if(!montaje)pressed(button($('views'),v,cambiar),mode===v);
  }
  if(f.objeto==='tren-bloque-neumatico'){
    button($('views'),'Panel Neumático',()=>openItem(objects.get(f.hijos[0]),'3D'));
  }else if(f.objeto==='tren-panel-neumatico'){
    button($('views'),'Bloque neumático',()=>openItem(objects.get(f.padre),'3D'));
    button($('views'),'Ver panel',()=>location.assign(destinoPanelNeumatico(f.id,null,true)));
  }
  if(montaje)button($('views'),'Volver al tren',()=>volverAlPanelMontado(montaje));
  if(pupitre){
    for(const id of cat.objetos.get(f.id).instalaciones){
      const destino=objects.get(id);
      const coche=cat.coches.get(destino.coche);
      const nombre=f.series.length>1?'Cabina UT '+coche.serie+' · '+coche.numero:'Cabina '+coche.numero;
      button($('views'),nombre,()=>openItem(destino,'Coche'));
    }
  }
  if(esPupitre(f.objeto))button($('views'),'Ver pupitre',()=>openItem(objects.get(f.objeto),'3D'));
  if(f.desdePupitre)button($('views'),'Volver al pupitre',()=>location.assign('./#'+f.desdePupitre+'/3D'));
  $('layers').hidden=mode!=='Coche';
  if(retorno)button($('views'),'Volver al coche',()=>openItem(retorno.item,'Coche',retorno));
  list();
  try{
    const options=await viewer.build(f,mode,data,cat);
    $('upholstery').hidden=f.objeto!==objetoAsientoDoble||f.reservado;
    viewer.colorearTapiceria($('upholsteryColor').value);
    $('metrics').hidden=mode==='Prueba';
    const costes=viewer.coste();
    const modelo=f.panelNeumatico?fichaPanel:cat.objetos.get(f.objeto??f.id);
    $('cost').textContent=(mode==='Coche'?'Coche completo, con capas ocultas incluidas':modelo.nombre+' · '+modelo.instalaciones.length+' instalaciones registradas')+
      ' · '+costes+'. Recuento de la escena, sin estimar el tiempo de dibujo.';
    $('parts').hidden=pupitre||!options.length||mode==='Prueba';
    for(const [clave,,id] of options)if(id)clavesPupitre.set(id,clave);
    for(const id of ['part','solo','ghost','hide'])$(id).hidden=mode==='Coche';
    $('part').replaceChildren(new Option('Objeto completo',''),...options.map(([k,name])=>new Option(name,k)));
    const movimientoActual=viewer.movement();
    const pantografo=movimientoActual==='pantografo';
    $('motion').hidden=mode==='Prueba'||!movimientoActual;
    $('play').textContent=pantografo?'Elevar':'▶';
    $('foldPantograph').hidden=!pantografo;
    $('time').setAttribute('aria-label',pantografo?'Altura del pantógrafo':'Progreso de la acción');
    $('track').textContent=pantografo?'Pantógrafo':movimientoActual==='pulsador'?'Pulsador':movimientoActual==='metacrilato'?'Tapa':'Puerta';
    $('fit').hidden=mode==='Prueba';
    $('frames').hidden=mode==='Prueba'?!(f.pulsador||f.hoja):mode!=='3D'||(!f.pulsador&&!f.hoja);
    $('side').hidden=!f.pulsador&&!f.hoja;
    $('side').value='exterior';
    if(mode==='3D'||mode==='Prueba'&&!f.modulo)restoreFrame();
    if(mode==='Coche'&&ubicar)localizarMontaje(f,esPanelNeumatico(f)||esPupitre(f.objeto));
    if(frontalAntiguo){
      viewer.reset();
      viewer.encuadrarPieza();
    }else if(volver?.vista){
      Object.assign(viewer.view,structuredClone(volver.vista));
      abrirPuerta=(viewer.view.progresoPuerta??0)>.5;
      rotularPuerta();
      const {seleccion,falta}=viewer.indice.restaurar(volver,viewer.view);
      $('part').value=seleccion;
      hit=volver.impacto??{};
      if(falta)status('Referencia pendiente de reasignar.');
    }
    if(mode==='Coche')mostrarSeleccion();
    time(viewer.view.time);
    const url=new URL(location.href);
    if(!f.desdePupitre){
      url.searchParams.delete('desdePupitre');
      url.searchParams.delete('pupitre');
    }
    url.hash=f.id+'/'+mode+(composicion?'/'+composicion:'');
    history.replaceState(null,'',url);
    return true;
  }catch(e){status('Error al abrir la pieza · '+e.message);console.error(e);return false}
  finally{loading=false}
}
$('part').onchange=()=>{hit={};draw()};
$('fit').onclick=()=>{stop();if(mode==='Coche'){vistaGeneral();return;}if(mode==='3D')return restoreFrame();viewer.reset();time(0)};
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
function coords(e){
  const b=stage.getBoundingClientRect();
  return {x:(e.clientX-b.left)/b.width,y:(e.clientY-b.top)/b.height};
}
function actualizarCara(){
  if(item.pulsador||item.hoja){
    $('side').value=Math.cos(viewer.view.yaw-orientation())<0?'interior':'exterior';
  }
  draw();
}
function desplazar(dx,dy){
  viewer.view.x+=dx/stage.clientWidth;
  viewer.view.y+=dy/stage.clientHeight;
  draw();
}
controlarCamara({canvas:stage,eventos:new AbortController()},{
  habilitada:()=>!loading&&!(mode==='Prueba'&&item.modulo)&&!!viewer.view,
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
    if(mode==='Coche'){
      // dblclick redondea las coordenadas del último pointerup.
      if(e.type==='dblclick')return abrirSeleccion(true);
      const p=coords(e);
      const impacto=viewer.pick(p.x,p.y);
      if(impacto.tiradorBogie)return;
      const m=impacto.montaje;
      if(m&&m===viewer.view.seleccion)abrirSeleccion(true);
      else pulsar(e);
    }else if(esPupitre(item.id)){
      const {x,y}=coords(e);
      abrirElementoPupitre(viewer.pick(x,y).elementoPupitre);
    }else if(esPanelNeumatico(item))location.assign(destinoPanelNeumatico(item.id,null,true));
    else $('fit').click();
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
  if(esPupitre(target.objeto))return openItem(objects.get(target.objeto),'3D');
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
  openItem(target,'3D',origen);
}
$('openPart').onclick=()=>abrirSeleccion();
$('clearPart').onclick=()=>seleccionar('');
$('locate').onclick=()=>{limpiarSeleccion();localizarMontaje(item);mostrarSeleccion();draw()};
$('focusPart').onclick=()=>{localizarMontaje(objects.get(viewer.view.seleccion),true);draw()};
function pulsar(e){
  const p=coords(e);
  hit=viewer.pick(p.x,p.y);
  if(alternarTirador(hit.tiradorBogie,draw))return;
  if(mode==='Coche')return seleccionar(hit.montaje);
  if(mode==='Prueba')return;
  if(esPupitre(item.id))return seleccionarElementoPupitre(hit.elementoPupitre??'');
  $('part').value=hit.key||'';
  draw();
}
new ResizeObserver(draw).observe(stage);
document.onkeydown=e=>{
  if(e.key==='Escape'){if(mode==='Coche')seleccionar('');abrirPanel(false)}
};
const [id,requested,composicionSolicitada]=location.hash.slice(1).split('/');
const contextoPanel=new URLSearchParams(location.search);
function volverAlPanelMontado(montaje){
  if(contextoPanel.get('volver')==='catalogo'){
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
let initial=baseInicial;
const origenPupitre=contextoPanel.get('pupitre');
const fichaPupitre=esPupitre(origenPupitre)?origenPupitre:idPupitre;
const desdePupitre=piezasPupitre(fichaPupitre).find(pieza=>pieza.id===contextoPanel.get('desdePupitre'));
if(desdePupitre?.ficha===id){
  initial={...initial,...desdePupitre.ajuste, nombre:desdePupitre.nombre??initial.nombre, desdePupitre:fichaPupitre};
}
if(baseInicial.panelNeumatico&&esPanelNeumatico(montajeInicial)){
  initial={...initial,montajePanel:montajeInicial.id};
}
if(baseInicial.composiciones?.some(({id})=>id===composicionSolicitada)){
  initial={...initial,composicion:composicionSolicitada};
}
if(initial.montajePanel){
  document.body.classList.add('panel-montado');
  document.title='Panel Neumático · MetroEdu';
}
await openItem(initial,modes(initial).includes(requested)||requested==='2D'?requested:undefined);
window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()});
