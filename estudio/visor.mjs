import {identificarPivotes} from '../motor/componentes.mjs';
import {referencias} from './referencias.mjs';
import {accionesPuerta} from '../planos/modelos-puerta.mjs';
import {componenteImpacto} from '../planos/oclusion.mjs';
import {abrirSesion} from '../motor/sesion.mjs';
import {ajustarResolucion, iluminarPieza, liberarPieza, orientar, proyectarFrontal} from '../motor/grafica.mjs';
import {recursoModelo} from '../datos/modelos.mjs';
import * as T from '../vendor/three/three.module.min.js';
import {crearGenerador} from '../planos/generador.mjs';
import {montarTren} from '../planos/trenes.mjs';

const image=document.querySelector('#image');
const cam=new T.OrthographicCamera();
const scene=new T.Scene();
iluminarPieza(T,scene);
let capas,puerta,instalada,root,renderer,cleanup,box,center,radius,axis;
const nodes=new Map();
export let indice;
export let view;
export function reset(){
  view={capasOcultas:[],yaw:root?.children[0]?.rotation.y||0,pitch:0,zoom:1,x:0,y:0,time:0,accion:'pulsar',apertura:0,pulsacion:0,hidden:[],ghost:[],solo:''};
}
export function dispose(){
  cleanup?.();
  cleanup=capas=null;
  if(root)scene.remove(root);
  if(box)scene.remove(box);
  for(const node of nodes.values()){
    const base=original.get(node);
    if(base){base.faded?.dispose();node.material=base.material}
  }
  box?.dispose();
  nodes.clear();
  indice=referencias(nodes,null);
  instalada=puerta=root=axis=box=null;
  image.replaceChildren();
}
export async function build(item,mode,data,cat){
  dispose();
  const options=[];
  if(mode==='Prueba'){
    const frame=document.createElement('iframe');
    frame.src='../catalogo.html?embed=1#'+item.id;
    frame.title=item.nombre;
    image.append(frame);
    reset();
    return options;
  }
  if(item.modulo){
    const mod=await import(recursoModelo(item.modulo));
    const f=structuredClone(item);
    root=identificarPivotes(await mod.modelo(T,f));
    cleanup=()=>liberarPieza(root);
  }else if(mode==='Coche'){
    const unit=[...cat.unidades.values()].find(u=>u.coches.some(c=>c.id===item.coche));
    const train=montarTren(T,data,cat,unit,item.coche);
    capas=train.capas;
    root=train.raiz;
    instalada=train.puertas.get(item.id);
    cleanup=train.liberar;
  }else{
    const generator=crearGenerador(T,data,cat);
    cleanup=generator.liberar;
    root=generator.conjunto(item.id);
  }
  if(!root) throw Error('Sin geometría independiente');
  renderer??=abrirSesion(T).renderer;
  image.append(renderer.domElement);
  scene.add(root);
  const bounds=new T.Box3().setFromObject(root);
  center=bounds.getCenter(new T.Vector3());
  radius=bounds.getBoundingSphere(new T.Sphere()).radius;
  box=new T.Box3Helper(bounds.clone(),0x009a89);
  box.material.depthTest=false;
  box.renderOrder=100;
  scene.add(box);
  function register(node,path){
    if(node.isMesh || node.name){
      nodes.set(path,node);
      node.userData.estudio=path;
      const label=node.userData.id===item.pulsador&&item.pulsador?'Pulsador de apertura':
        node.name||node.userData.componente?.replaceAll('/',' ');
      options.push([path,(label||node.geometry.type.replace('Geometry',''))+' · '+path]);
    }
    node.children.forEach((child,i)=>register(child,path+'.'+i));
  }
  register(root,'1');
  indice=referencias(nodes,mode);
  if(item.pulsador&&mode==='3D')puerta=accionesPuerta(root);
  if(mode!=='Coche')axis=root.getObjectByName('puerta-armario')||root.getObjectByName('metacrilato');
  reset();
  if(mode==='Coche') view.yaw=item.lado==='derecho'?Math.PI:0;
  return options;
}
export function movement(){return puerta||instalada?'pulsador':axis?.name}
const original=new WeakMap();
export function draw(selected,cara){
  if(!view)return;
  const {zoom,x,y,yaw,pitch,time}=view;
  if(!root||!renderer)return;
  const control=puerta||instalada;
  control?.aplicar({cara,apertura:view.apertura/100,pulsacion:view.pulsacion/100});
  if(axis){
    if(axis.name==='metacrilato')axis.rotation.x=-1.89*time/100;
    else axis.rotation.y=axis.userData.anguloAbierto*time/100;
  }
  for(const [key,node] of nodes){
    if(!original.has(node))original.set(node,{visible:node.visible,material:node.material});
    const base=original.get(node);
    const solo=view.solo;
    node.visible=base.visible && !view.hidden.includes(key) && (!solo||key===solo||key.startsWith(solo+'.')||solo.startsWith(key+'.'));
    if(node.isMesh && !Array.isArray(base.material)){
      if(view.ghost.some(g=>key===g||key.startsWith(g+'.'))){
        base.faded??=Object.assign(base.material.clone(),{transparent:true,opacity:.18,depthWrite:false});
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
  const scale=radius*1.08/Math.min(w,h)/zoom;
  cam.near=.001;
  cam.far=radius*12;
  orientar(cam,center,radius*5,yaw,pitch);
  proyectarFrontal(cam,w*scale,h*scale,-2*x*w*scale,2*y*h*scale);
  box.visible=nodes.has(selected);
  if(box.visible)box.box.setFromObject(nodes.get(selected));
  renderer.render(scene,cam);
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
export function pick(x,y){
  if(!root)return {};
  const ray=new T.Raycaster();
  ray.setFromCamera({x:x*2-1,y:1-y*2},cam);
  const hit=ray.intersectObject(root).find(h=>{
    for(let n=h.object;n;n=n.parent)if(!n.visible)return false;
    return h.object.isMesh;
  });
  if(!hit)return {};
  const node=hit.object;
  let parent=node;
  while(parent&&!parent.userData.id)parent=parent.parent;
  const local=node.worldToLocal(hit.point.clone());
  if(node.isInstancedMesh){
    const matrix=new T.Matrix4();
    node.getMatrixAt(hit.instanceId,matrix);
    local.applyMatrix4(matrix.invert());
  }
  return {key:node.userData.estudio,rutaParte:componenteImpacto(hit),local:local.toArray(),mundo:hit.point.toArray(),
    montaje:node.userData.ids?.[hit.instanceId]||parent?.userData.id};
}
export async function capture(rect){
  const canvas=document.createElement('canvas');
  canvas.width=image.clientWidth;
  canvas.height=image.clientHeight;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#e7edf1';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  if(root){
    renderer.render(scene,cam);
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
