import {idPupitre} from '../models/pupitre-ut500.js';

export function impactoVisible({object}){
  for(let nodo=object;nodo;nodo=nodo.parent) if(!nodo.visible) return false;
  return true;
}

export function componenteImpacto({object,instanceId}){
  return object.userData.componentes?.[instanceId] ?? object.userData.componente ?? null;
}

export function identidadImpacto({object,instanceId}){
  if(object.userData.ids?.[instanceId]) return object.userData.ids[instanceId];
  for(let nodo=object;nodo;nodo=nodo.parent) if(nodo.userData.id) return nodo.userData.id;
  return null;
}

export function prepararOclusion(T,tren,catalogo){
  const ray=new T.Raycaster(), punto=new T.Vector3(), direccion=new T.Vector3();
  const ocultos=new Set(), instancias=new Map();
  const matrizNula=new T.Matrix4().makeScale(0,0,0);
  const capas=new Set(Object.entries(tren.capas??{}).filter(([nombre])=>nombre!=='base').map(([,grupo])=>grupo));

  function pertenece(id,seleccion){
    if(id===seleccion) return true;
    for(let m=catalogo.montajes.get(id);m;m=catalogo.montajes.get(m.padre)){
      if(m.id===seleccion || m.puerta===seleccion || m.pulsador===seleccion || m.coche===seleccion) return true;
    }
    return false;
  }

  function visible(hit){
    for(let nodo=hit.object;nodo;nodo=nodo.parent) if(ocultos.has(nodo)) return false;
    return !instancias.get(hit.object)?.has(hit.instanceId);
  }

  function dibujar(cam,seleccion,render){
    ocultos.clear();
    instancias.clear();
    const caja=tren.limites.get(seleccion);
    if(!caja) return render();
    caja.getCenter(punto);
    cam.getWorldDirection(direccion);
    const distancia=punto.clone().sub(cam.position).dot(direccion);
    if(distancia<=cam.near) return render();
    const derecha=new T.Vector3().setFromMatrixColumn(cam.matrixWorld,0);
    const arriba=new T.Vector3().setFromMatrixColumn(cam.matrixWorld,1);
    const radio=caja.getSize(new T.Vector3()).multiplyScalar(.5);
    const alcance=eje=>Math.abs(eje.x)*radio.x+Math.abs(eje.y)*radio.y+Math.abs(eje.z)*radio.z;
    const ancho=alcance(derecha)*.75, alto=alcance(arriba)*.75;
    const centro=punto.clone().addScaledVector(direccion,-distancia);
    const obstaculos=new Set();
    function quitar(mesh,i){
      if(i===undefined){ocultos.add(mesh);return;}
      if(!instancias.has(mesh))instancias.set(mesh,new Map());
      const lote=instancias.get(mesh);
      if(!lote.has(i)){
        const matriz=new T.Matrix4();
        mesh.getMatrixAt(i,matriz);
        lote.set(i,matriz);
      }
    }
    // Muestrear también los bordes de la pieza para detectar obstáculos parciales.
    ray.near=cam.near;
    ray.far=distancia-.005;
    tren.raiz.updateMatrixWorld(true);
    const piezaActual=catalogo.montajes.get(seleccion);
    const soporte=tren.soporte(seleccion);
    const puertaLateral=Boolean(piezaActual?.pulsador||piezaActual?.hoja||piezaActual?.codigo==='cabina');
    const ampliar=!piezaActual||piezaActual.pulsador||piezaActual.armarioModular||piezaActual.objeto===idPupitre||
      piezaActual.codigo==='cabina'||piezaActual.codigo==='paso';
    for(const x of ampliar?[-ancho,-ancho/2,0,ancho/2,ancho]:[0])for(const y of ampliar?[-alto,0,alto]:[0]){
      ray.set(centro.clone().addScaledVector(derecha,x).addScaledVector(arriba,y),direccion);
      for(const hit of ray.intersectObject(tren.raiz,true)){
        if(!impactoVisible(hit))continue;
        const id=identidadImpacto(hit);
        if(pertenece(id,seleccion))break;
        let capa=hit.object;
        while(capa&&!capas.has(capa))capa=capa.parent;
        // Las puertas de viajeros y sus pulsadores conservan siempre su propio costado.
        if(puertaLateral&&capa&&capa===soporte)continue;
        if((piezaActual?.pulsador||piezaActual?.hoja)&&capa===tren.capas?.techo&&punto.z*direccion.z<0)continue;
        if(capa&&capa!==soporte){
          ocultos.add(capa);
          continue;
        }
        const montaje=catalogo.montajes.get(id);
        const conjunto=montaje?.puerta??id;
        const pieza=catalogo.montajes.get(conjunto);
        if(pieza?.armarioModular||pieza?.pulsador||pieza?.modelo3d)obstaculos.add(conjunto);
        else if(!capa||capa===soporte)quitar(hit.object,hit.instanceId);
      }
    }
    // Eliminar también los detalles del armario o puerta que bloquea la vista.
    if(obstaculos.size)tren.raiz.traverse(mesh=>{
      if(!mesh.isMesh||!impactoVisible({object:mesh}))return;
      const revisar=i=>{
        const id=identidadImpacto({object:mesh,instanceId:i});
        if(!pertenece(id,seleccion)&&[...obstaculos].some(o=>pertenece(id,o)))quitar(mesh,i);
      };
      if(mesh.isInstancedMesh){for(let i=0;i<mesh.count;i++)revisar(i);}
      else revisar(undefined);
    });
    // Los cambios duran un solo dibujo. La visibilidad manual sigue en la escena.
    for(const nodo of ocultos) nodo.visible=false;
    for(const [lote,matrices] of instancias){
      for(const i of matrices.keys()) lote.setMatrixAt(i,matrizNula);
      lote.instanceMatrix.needsUpdate=true;
    }
    try { render(); }
    finally{
      for(const nodo of ocultos) nodo.visible=true;
      for(const [lote,matrices] of instancias){
        for(const [i,matriz] of matrices) lote.setMatrixAt(i,matriz);
        lote.instanceMatrix.needsUpdate=true;
      }
    }
  }
  return {dibujar,visible};
}
