import {caraExteriorPuerta} from '../planos/modelos-puerta.mjs';
import {modelo as modeloPulsador600} from './pulsador-puerta.js';
import {modelo as modeloPulsador500} from './pulsador-puerta-500.js';

export function construirPulsadorPuerta({T,raiz,a,m,g,forma,material,registrarRecurso,simple=false}){
  const exterior=g.half_width-Math.abs(a.origen[1])+caraExteriorPuerta;
  if(m.serie===600){
    const zCristal=exterior/2;
    for(const [cara,z,rotY,lado] of [['exterior',zCristal+2,0,-1],['interior',zCristal-2,Math.PI,1]]){
      const ruta='pulsador/'+cara+'/';
      const nodo=modeloPulsador600(T,{segmentos:10,lado,forma,material,simple});
      nodo.scale.setScalar(.1);
      nodo.position.set(.026,0,z/1000);
      nodo.rotation.y=rotY;
      const accion=nodo.getObjectByName('accion');
      const tecla=nodo.getObjectByName('Tecla');
      tecla.userData.componente=ruta+'tecla';
      tecla.userData.grupo=accion;
      tecla.userData.sentidoPulsacion=-7.5;
      tecla.userData.iluminar=accion.userData.iluminar;
      let i=0;
      nodo.traverse(n=>{
        if(!n.isMesh||n===tecla)return;
        if(n.name.startsWith('Flecha')||n.name==='Aro luminoso'){
          if(!simple){
            n.userData.agrupar=false;
            registrarRecurso?.(n);
          }
          n.userData.componente=ruta+(n.name==='Aro luminoso'?'aro-luz':'flecha-'+(n.name.endsWith('izquierda')?'izq':'der'));
          return;
        }
        n.userData.componente=ruta+'parte-'+(++i);
      });
      raiz.add(nodo);
    }
    return;
  }
  for(const [cara,z,sentido] of [['exterior',exterior+1.6,1],['interior',-2,-1]]){
    const ruta='pulsador/'+cara+'/';
    const nodo=modeloPulsador500(T,{segmentos:12,sentido,forma,material});
    nodo.scale.setScalar(.1);
    nodo.position.set(0,0,z/1000);
    const tecla=nodo.getObjectByName('accion');
    tecla.name='';
    tecla.userData.componente=ruta+'tecla';
    tecla.userData.recorridoPulsacion=.025;
    let i=0;
    nodo.traverse(n=>{
      if(!n.isMesh||n===tecla)return;
      n.userData.componente=ruta+'parte-'+(++i);
    });
    raiz.add(nodo);
  }
}
