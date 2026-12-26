import {modelo} from '../models/termico.js';
import {distribuirAccesoriosBT,instanciarAccesoriosBT} from './accesorios-bt.mjs';

const estados=new WeakMap();
export const pasoPolo=28;
export const altoFila=236;
export const frentePanel=0xf5f5f2;

export function crearEtiquetaBT(texto,clase,anchoHueco){
  const el=document.createElement('span');
  el.className=clase;
  const limpio=String(texto??'');
  el.textContent=limpio;
  if(limpio){
    const lineas=limpio.split('\n');
    const palabras=limpio.split(/\s+/).filter(Boolean);
    const maxPalabra=Math.max(1,...palabras.map(p=>p.length));
    const maxLinea=Math.max(1,...lineas.map(l=>l.length));
    const esCartel=clase==='cartel-bt';
    const altoDisp=esCartel?14:40;
    const anchoDisp=Math.max(40,(anchoHueco||78)-12);
    const porPalabra=anchoDisp/(maxPalabra*0.64);
    const porLinea=lineas.length>1?anchoDisp/(maxLinea*0.58):anchoDisp/(maxLinea*0.62);
    const numLineasEst=Math.max(lineas.length,Math.ceil(limpio.length/Math.max(6,anchoDisp/5.6)));
    const porAlto=altoDisp/(numLineasEst*(esCartel?1.15:1.12));
    const maxPx=esCartel?8.0:9.5;
    const px=Math.max(5.5,Math.min(maxPx,porPalabra,Math.max(porLinea,6.2),porAlto));
    el.style.fontSize=px.toFixed(1)+'px';
    if(esCartel&&lineas.length>1)el.style.lineHeight='1.0';
    if(px<7.2)el.style.letterSpacing='-0.02em';
  }
  return el;
}

export function distribuirPanel(cuadro,catalogo){
  const filas=cuadro.filas.map(ids=>{
    let izquierda=10;
    return ids.map(id=>{
      const termico=catalogo.montajes.get(id);
      const ancho=Math.max(78,termico.polos*pasoPolo+24);
      const hueco={termico,izquierda,ancho,x:izquierda+ancho/2};
      izquierda+=ancho+6;
      return hueco;
    });
  });
  const ancho=Math.max(...filas.filter(fila=>fila.length)
    .map(fila=>fila.at(-1).izquierda+fila.at(-1).ancho+10));
  const altoTermicos=filas.length*altoFila;
  const accesorios=cuadro.accesoriosBT?distribuirAccesoriosBT(ancho):null;
  const alto=altoTermicos+(accesorios?.alto??0);
  for(const [i,fila] of filas.entries()){
    for(const hueco of fila)hueco.y=alto-i*altoFila-128;
  }
  return {filas,ancho,alto,altoTermicos,accesorios};
}

export function estaSubido(termico){
  return estados.get(termico)??true;
}

export function conmutarTermico(termico){
  const subido=!estaSubido(termico);
  estados.set(termico,subido);
  return subido;
}

export function montarPanelBT(T,distribucion,{detalle=false,primitivas,ancho,alto}={}){
  const grupo=new T.Group();
  const {filas,ancho:anchoPlano,alto:altoPlano}=distribucion;
  if(detalle){
    const piezas=new Map(), plantillas=new Map();
    const matPilotoSubido=new T.MeshStandardMaterial({color:'#70231d',roughness:.48});
    const matPilotoBajado=new T.MeshStandardMaterial({color:'#234731',roughness:.48});
    const matsOriginalesPiloto=new Set();
    const estaticos=new Map();
    for(const {termico,x,y} of filas.flat()){
      if(!plantillas.has(termico.polos)){
        plantillas.set(termico.polos,modelo(T,{polos:termico.polos,subido:true},{simple:false}));
      }
      const pieza=plantillas.get(termico.polos).clone();
      pieza.scale.setScalar(pasoPolo);
      pieza.position.set(x,y,0);
      grupo.add(pieza);
      const palanca=pieza.getObjectByName('accion');
      const pilotos=[];
      const moverAInstancia=[];
      pieza.traverse(n=>{
        if(!n.isMesh)return;
        if(n.name==='piloto'){
          matsOriginalesPiloto.add(n.material);
          pilotos.push(n);
          return;
        }
        let p=n;
        while(p && p!==pieza){
          if(p===palanca)return;
          p=p.parent;
        }
        if(Array.isArray(n.material)||n.isInstancedMesh)return;
        moverAInstancia.push(n);
      });
      pieza.updateMatrixWorld(true);
      for(const n of moverAInstancia){
        const key=n.geometry.uuid+'|'+n.material.uuid;
        if(!estaticos.has(key))estaticos.set(key,{geo:n.geometry,mat:n.material,matrices:[]});
        estaticos.get(key).matrices.push(n.matrixWorld.clone());
        n.removeFromParent();
      }
      piezas.set(termico,{palanca,pilotos});
    }
    const lotes=[];
    for(const {geo,mat,matrices} of estaticos.values()){
      const inst=new T.InstancedMesh(geo,mat,matrices.length);
      matrices.forEach((m,i)=>inst.setMatrixAt(i,m));
      inst.instanceMatrix.needsUpdate=true;
      inst.computeBoundingBox();
      inst.computeBoundingSphere();
      grupo.add(inst);
      lotes.push(inst);
    }
    const actualizar=()=>{
      for(const [termico,{palanca,pilotos}] of piezas){
        const subido=estaSubido(termico);
        palanca.rotation.x=subido?-.56:.56;
        for(const piloto of pilotos)piloto.material=subido?matPilotoSubido:matPilotoBajado;
      }
    };
    const liberar=()=>{
      matPilotoSubido.dispose();
      matPilotoBajado.dispose();
      for(const mat of matsOriginalesPiloto)mat.dispose();
      for(const inst of lotes)inst.dispose();
    };
    actualizar();
    return {grupo,actualizar,liberar};
  }
  const termicos=filas.flat();
  const {altoTermicos}=distribucion;
  const escala=Math.min(ancho/anchoPlano,alto/altoTermicos);
  const extra=(altoPlano-altoTermicos)*escala;
  const centroY=altoPlano-altoTermicos/2;
  const s=pasoPolo*escala/1000;
  const ctx=primitivas?primitivas(grupo):null;
  const cubo=ctx?ctx.forma('cubo',()=>new T.BoxGeometry()):new T.BoxGeometry();
  const matBloques=ctx?ctx.material(0xffffff):new T.MeshStandardMaterial({color:0xffffff,roughness:.48});
  const piezasBloque=[];
  const agregar=(color,px,py,pz,sx,sy,sz)=>piezasBloque.push([color,px,py,pz,sx,sy,sz]);
  const proyectarX=x=>(x-anchoPlano/2)*escala/1000;
  const proyectarY=y=>(y-centroY)*escala/1000;
  agregar(frentePanel,0,-extra/2000,-9/1000,ancho/1000,(alto+extra)/1000,18/1000);
  for(const {termico,x,y,ancho:hueco} of termicos){
    const cx=proyectarX(x), cy=proyectarY(y);
    const n=termico.polos;
    agregar(0xe6dfce,cx,cy,1/1000,n*s,2.55*s,2/1000);
    agregar(0xc8261a,cx,cy+1.095*s,2.5/1000,(n-.018)*s,.205*s,1/1000);
    agregar(0x202126,cx,cy,2.5/1000,(n-.247)*s,.243*s,1/1000);
    if(termico.placaSuperior)
      agregar(0x151518,cx,cy+68*escala/1000,1.5/1000,(hueco-10)*escala/1000,22*escala/1000,1/1000);
    if(termico.placaInferior)
      agregar(0x151518,cx,cy-68*escala/1000,1.5/1000,(hueco-10)*escala/1000,22*escala/1000,1/1000);
    if(termico.placaRoja)
      agregar(0xa70726,cx,cy+98*escala/1000,1.5/1000,(hueco-10)*escala/1000,18*escala/1000,1/1000);
  }
  instanciarAccesoriosBT(distribucion,agregar,proyectarX,proyectarY,escala/1000);
  const matriz=new T.Matrix4(), pos=new T.Vector3(), quat=new T.Quaternion();
  const dim=new T.Vector3(), color=new T.Color();
  const bloques=new T.InstancedMesh(cubo,matBloques,piezasBloque.length);
  piezasBloque.forEach(([hex,px,py,pz,sx,sy,sz],i)=>{
    matriz.compose(pos.set(px,py,pz),quat.identity(),dim.set(sx,sy,sz));
    bloques.setMatrixAt(i,matriz);
    bloques.setColorAt(i,color.setHex(hex));
  });
  bloques.instanceMatrix.needsUpdate=true;
  if(bloques.instanceColor)bloques.instanceColor.needsUpdate=true;
  bloques.computeBoundingBox();
  bloques.computeBoundingSphere();
  grupo.add(bloques);
  return {grupo,actualizar:()=>{}};
}
