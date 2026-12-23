import {identificarPivotes} from '../motor/componentes.mjs';
import {girarPuertaArmario} from '../planos/armario.mjs';
import {referencias} from './referencias.mjs';
import {controlarApertura,controlarPulsador} from '../planos/modelos-puerta.mjs';
import {probar,cerrarPrueba} from './prueba.mjs';
import {prepararOclusion,componenteImpacto} from '../planos/oclusion.mjs';
import {abrirSesion} from '../motor/sesion.mjs';
import {ajustarResolucion, escalaEncuadre, iluminarPieza, liberarPieza, orientar, proyectarFrontal} from '../motor/grafica.mjs';
import {recursoModelo} from '../datos/modelos.mjs';
import * as T from '../vendor/three/three.module.min.js';
import {crearGenerador} from '../planos/generador.mjs';
import {montarTren} from '../planos/trenes.mjs';
import {objetoTechoNR} from '../models/techo-n-r.mjs';
import {objetoTechoM} from '../models/techo-m.mjs';
import {movimientoPantografo} from '../models/pantografo-captacion.mjs';
import {panelDelBloque,vistaPanelNeumatico} from '../planos/panel-neumatico.mjs';
import {alCargarPegatina} from '../models/pegatina.js';
import {idPupitre} from '../models/pupitre-ut500.js';

const locator=document.getElementById('locator');
const image=document.querySelector('#image');
const cam=new T.OrthographicCamera();
const scene=new T.Scene();
iluminarPieza(T,scene);
let tren,oclusion,sesion,quitarAvisoPegatina;
let capas,pulsador,apertura,root,renderer,cleanup,box,center,radius,axis,pantografo;
let limitesPieza,medidasPieza;
const nodes=new Map();
const tapiceria=new Set();
export let indice;
export let view;
export function reset(){
  view={seleccion:'',foco:null,capasOcultas:[],yaw:root?.children[0]?.rotation.y||0,pitch:0,zoom:1,x:0,y:0,time:0,progresoPuerta:0,pulsacion:0,hidden:[],ghost:[],solo:''};
  medidasPieza=null;
}
export function encuadrarPieza(){
  if(!limitesPieza)return;
  orientar(cam,center,radius*5,view.yaw,view.pitch);
  medidasPieza=limitesPieza.clone().applyMatrix4(cam.matrixWorldInverse).getSize(new T.Vector3());
}
export function dispose(){
  quitarAvisoPegatina?.();
  quitarAvisoPegatina=null;
  locator.hidden=true;
  cleanup?.();
  sesion?.cerrarSesion();
  sesion=renderer=tren=oclusion=null;
  cleanup=capas=null;
  if(root)scene.remove(root);
  if(box)scene.remove(box);
  for(const node of nodes.values()){
    const base=original.get(node);
    if(base){base.faded?.dispose();node.material=base.material}
  }
  box?.dispose();
  nodes.clear();
  tapiceria.clear();
  indice=referencias(nodes,null);
  pulsador=apertura=root=axis=box=pantografo=null;
  limitesPieza=medidasPieza=null;
  image.replaceChildren();
}
export async function build(item,mode,data,cat){
  dispose();
  const options=[];
  const simulador=mode==='Prueba'&&Boolean(item.modulo);
  image.hidden=simulador;
  for(const id of ['vista','simulador'])document.getElementById(id).hidden=!simulador;
  if(simulador){
    cleanup=cerrarPrueba;
    reset();
    await probar(item);
    return options;
  }
  quitarAvisoPegatina=alCargarPegatina(()=>{if(renderer&&root&&view)draw();});
  if(item.construir){
    root=item.construir(T);
    cleanup=()=>{
      root.traverse(n=>{if(n.isInstancedMesh)n.dispose()});
      liberarPieza(root);
    };
  }else if(item.modulo){
    const mod=await import(recursoModelo(item.modulo));
    const f=structuredClone(item);
    root=identificarPivotes(await mod.modelo(T,f));
    cleanup=()=>liberarPieza(root);
  }else if(mode==='Coche'){
    const unit=[...cat.unidades.values()].find(u=>u.coches.some(c=>c.id===item.coche));
    const train=montarTren(T,data,cat,unit,item.coche,{alCargar:()=>{if(renderer&&tren===train)draw();}});
    tren=train;
    oclusion=prepararOclusion(T,train,cat);
    capas=train.capas;
    root=train.raiz;
    axis=train.puertasArmario.get(item.id);
    cleanup=train.liberar;
  }else{
    const generator=crearGenerador(T,data,cat);
    cleanup=generator.liberar;
    root=generator.conjunto(item.id);
  }
  if(!root) throw Error('Sin geometría independiente');
  sesion=abrirSesion(T);
  renderer=sesion.renderer;
  renderer.domElement.setAttribute('aria-label',item.nombre);
  image.append(renderer.domElement);
  scene.add(root);
  const bounds=new T.Box3().setFromObject(root);
  if(item.objeto===objetoTechoM||item.pantografoCaptacion||item.construir)pantografo=movimientoPantografo(root);
  if(pantografo){
    pantografo(1);
    bounds.expandByObject(root);
    pantografo(0);
    root.updateMatrixWorld(true);
  }
  const panel=mode!=='Coche'&&panelDelBloque(item,cat);
  const frontal=panel&&root.getObjectByName(panel.id);
  const encuadre=frontal?new T.Box3().setFromObject(frontal):bounds;
  center=encuadre.getCenter(new T.Vector3());
  radius=encuadre.getBoundingSphere(new T.Sphere()).radius;
  if(mode==='3D'&&(item.modulo||item.construir))limitesPieza=encuadre;
  box=new T.Box3Helper(bounds.clone(),0x009a89);
  box.material.depthTest=false;
  box.renderOrder=100;
  scene.add(box);
  function register(node,path){
    if(node.material?.userData?.tapiceria)tapiceria.add(node.material);
    if(!node.userData.integrado&&(node.isMesh || node.name)){
      nodes.set(path,node);
      node.userData.estudio=path;
      const label=node.userData.id===item.pulsador&&item.pulsador?'Pulsador de puerta':
        node.name||node.userData.componente?.replaceAll('/',' ');
      options.push([path,(label||node.geometry.type.replace('Geometry',''))+' · '+path,node.userData.elementoPupitre]);
    }else if(mode==='3D'&&node.userData.integrado&&node.parent?.userData.estudio){
      nodes.set(path,node);
      node.userData.estudio = node.parent.userData.estudio;
    }
    if(!node.userData.panelSimplificado)node.children.forEach((child,i)=>register(child,path+'.'+i));
  }
  register(root,'1');
  indice=referencias(nodes,mode);
  if(item.pulsador||item.codigo==='paso'){
    const aplicar=mode==='Coche'?tren.puertas.get(item.id)?.aplicar:item.pulsador?controlarApertura(root):null;
    let anterior=0;
    apertura=valor=>{
      if(valor===anterior||!aplicar)return;
      anterior=valor;
      aplicar(valor);
    };
  }
  if((item.pulsador||item.hoja)&&mode!=='Coche')pulsador=controlarPulsador(root);
  if(mode!=='Coche'&&!item.soloVista3D)axis=root.getObjectByName('puerta-armario')||root.getObjectByName('puerta-paso')||root.getObjectByName('metacrilato');
  reset();
  if(mode==='Coche') view.yaw=item.lado==='derecho'?Math.PI:0;
  return options;
}
export function colorearTapiceria(color){
  for(const material of tapiceria)material.color.set(color);
}
export function seleccionOculta(){
  const grupo=tren?.soporte(view.seleccion);
  return grupo&&view.capasOcultas.some(k=>capas[k]===grupo);
}
export function localizar(m,cerca=false,panel){
  const limites=tren?.limites.get(panel?.id??m.id);
  if(!limites)return false;
  const interior=['salon','cabina','armarios'].includes(m.zona);
  const techo=m.zona==='cubierta';
  const cubiertaCompleta=m.objeto===objetoTechoNR||m.objeto===objetoTechoM;
  const bajo=['bajos','bogies'].includes(m.zona);
  const lado=m.lado==='derecho'?Math.PI:0;
  const pupitre=m.objeto===idPupitre;
  const giroPupitre=pupitre?tren.raiz.getObjectByName(m.coche).rotation.y:0;
  const zoomTecho=cubiertaCompleta?Math.max(1,Math.min(1.8,image.clientWidth/image.clientHeight)):1;
  Object.assign(view,{
    seleccion:m.id,solo:'',hidden:[],ghost:[],x:0,y:0,
    capasOcultas:interior||m.zona==='paredes'?['techo']:[],
    yaw:pupitre?Math.PI/2+giroPupitre:interior||m.zona==='paredes'?lado+Math.PI:lado+(panel?vistaPanelNeumatico.yaw:cubiertaCompleta?.22:0),
    pitch:pupitre?.58:interior?1.12:cubiertaCompleta?.72:techo?1.4:panel?vistaPanelNeumatico.pitch:bajo?-.85:.12,
    foco:cerca?limites.getCenter(new T.Vector3()).toArray():null,
    zoom:cerca?Math.min(50,radius/Math.max(.35,limites.getBoundingSphere(new T.Sphere()).radius*1.35)):zoomTecho
  });
  return true;
}
export function panelEncuadrado(m) {
  const limites=tren?.limites.get(m.id);
  if(!limites||!view.foco)return false;
  const lado=m.lado==='derecho'?Math.PI:0;
  return limites.getCenter(new T.Vector3()).distanceTo(new T.Vector3(...view.foco))<.001&&
    Math.cos(view.yaw-lado-vistaPanelNeumatico.yaw)>.99999&&Math.abs(view.pitch-vistaPanelNeumatico.pitch)<.005&&
    Math.abs(view.x)<.001&&Math.abs(view.y)<.001;
}
export function movement(){return pantografo?'pantografo':pulsador?'pulsador':axis?.name}
const original=new WeakMap();
export function draw(selected,cara,pulsacion=view?.pulsacion){
  if(!view)return;
  const {zoom,x,y,yaw,pitch,time}=view;
  if(!root||!renderer)return;
  apertura?.(view.progresoPuerta??0);
  if(cara)pulsador?.(cara,pulsacion/100);
  pantografo?.(time/100);
  if(axis){
    if(axis.name==='metacrilato')axis.rotation.x=-1.89*time/100;
    else girarPuertaArmario(axis,axis.userData.anguloAbierto*time/100);
  }
  for(const [key,node] of nodes){
    if(!original.has(node))original.set(node,{visible:node.visible,material:node.material});
    const base=original.get(node);
    const solo=view.solo;
    node.visible=base.visible && !view.hidden.includes(key) && (!solo||key===solo||key.startsWith(solo+'.')||solo.startsWith(key+'.'));
    if(node.isMesh && !Array.isArray(base.material)){
      if(view.ghost.some(g=>key===g||key.startsWith(g+'.'))){
        base.faded??=Object.assign(base.material.clone(),{transparent:true,opacity:.18,depthWrite:false});
        if(base.material.userData.tapiceria)base.faded.color.copy(base.material.color);
        node.material=base.faded;
      }else node.material=base.material;
    }
  }
  if(capas)for(const nombre of ['techo','izquierdo','derecho','frontal','cabina']){
    capas[nombre].visible=!view.capasOcultas.includes(nombre);
  }
  const w=image.clientWidth,h=image.clientHeight;
  if(!w||!h)return;
  ajustarResolucion(renderer,w,h);
  const scale=(medidasPieza?escalaEncuadre(medidasPieza,w,h):radius*1.08/Math.min(w,h))/zoom;
  cam.near=.001;
  cam.far=radius*12;
  orientar(cam,view.foco?new T.Vector3().fromArray(view.foco):center,radius*5,yaw,pitch);
  proyectarFrontal(cam,w*scale,h*scale,-2*x*w*scale,2*y*h*scale);
  const bounds=tren?.limites.get(view.seleccion);
  locator.hidden=true;
  if(bounds){
    const proyeccion=bounds.clone().applyMatrix4(cam.matrixWorldInverse).applyMatrix4(cam.projectionMatrix);
    const centro=proyeccion.getCenter(new T.Vector3());
    const area=proyeccion.getSize(new T.Vector3());
    const diametro=Math.hypot(area.x*w/2,area.y*h/2);
    if(diametro<85){
      locator.hidden=false;
      Object.assign(locator.style,{left:(centro.x+1)*50+'%',top:(1-centro.y)*50+'%',
        width:diametro+10+'px',height:diametro+10+'px'});
    }
  }
  box.visible=Boolean(bounds)||nodes.has(selected);
  if(bounds){
    box.box.copy(bounds).expandByScalar(.035);
    box.material.color.setHex(0xf97316);
  }else if(box.visible){
    box.material.color.setHex(0x009a89);
    box.box.setFromObject(nodes.get(selected));
  }
  render();
}
function render(){
  tren?.prepararPegatinasInterior();
  const pintar=()=>renderer.render(scene,cam);
  if(oclusion)oclusion.dibujar(cam,tren.puertas.has(view.seleccion)?null:view.seleccion,pintar);
  else pintar();
}
export function coste(){
  if(!root)return '';
  let mallas=0,triangulos=0;
  const formas=new Set(),materiales=new Set();
  root.traverse(n=>{
    if(!n.isMesh)return;
    mallas++;
    formas.add(n.geometry);
    for(const mat of [n.material].flat())materiales.add(mat);
    triangulos+=(n.geometry.index??n.geometry.attributes.position).count/3*(n.isInstancedMesh?n.count:1);
  });
  return [mallas+' mallas',formas.size+' geometrías',materiales.size+' materiales',
    triangulos.toLocaleString('es-ES')+' triángulos'].join(' · ');
}
export function mandoPupitre(clave){
  const pieza=nodes.get(clave);
  return {tecla:pieza?.getObjectByName('accion'),tapa:pieza?.getObjectByName('metacrilato')};
}
export function pick(x,y){
  if(!root)return {};
  const ray=new T.Raycaster();
  ray.setFromCamera({x:x*2-1,y:1-y*2},cam);
  const hit=ray.intersectObject(root).find(h=>{
    for(let n=h.object;n;n=n.parent)if(!n.visible)return false;
    return h.object.isMesh&&(!oclusion||oclusion.visible(h));
  });
  if(!hit)return {};
  const node=hit.object;
  let pieza=node.userData.integrado&&node.userData.estudio?node.parent:node;
  let parent=node;
  while(parent&&(!parent.userData.id||parent.userData.parteCubierta)){
    if(parent.userData.elementoPupitre&&parent.userData.estudio)pieza=parent;
    parent=parent.parent;
  }
  if(parent?.userData.panelSimplificado)pieza=parent;
  const local=pieza.worldToLocal(hit.point.clone());
  if(pieza===node&&node.isInstancedMesh){
    const matrix=new T.Matrix4();
    node.getMatrixAt(hit.instanceId,matrix);
    local.applyMatrix4(matrix.invert());
  }
  return {key:pieza.userData.estudio,rutaParte:pieza===node?componenteImpacto(hit):pieza.name,local:local.toArray(),mundo:hit.point.toArray(),
    montaje:node.userData.ids?.[hit.instanceId]||parent?.userData.id,elementoPupitre:pieza.userData.elementoPupitre,
    tiradorBogie:node.userData.tiradorBogie?node:null};
}
export async function capture(rect){
  const canvas=document.createElement('canvas');
  canvas.width=image.clientWidth;
  canvas.height=image.clientHeight;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#e7edf1';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  if(root){
    render();
    ctx.drawImage(renderer.domElement,0,0,canvas.width,canvas.height);
  }else return null;
  if(rect){
    ctx.strokeStyle='#ee6335';
    ctx.lineWidth=3;
    const {x,y,w,h}=rect;
    if(w)ctx.strokeRect(x*canvas.width,y*canvas.height,w*canvas.width,h*canvas.height);
    else {ctx.beginPath();ctx.arc(x*canvas.width,y*canvas.height,10,0,2*Math.PI);ctx.stroke();}
  }
  return canvas.toDataURL('image/jpeg',.9);
}
