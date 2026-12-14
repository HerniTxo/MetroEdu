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
      if(m.id===seleccion || m.puerta===seleccion || m.coche===seleccion) return true;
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
    ray.set(punto.clone().addScaledVector(direccion,-distancia),direccion);
    ray.near=cam.near;
    ray.far=distancia-.005;
    tren.raiz.updateMatrixWorld(true);
    for(const hit of ray.intersectObject(tren.raiz,true)){
      if(!impactoVisible(hit)) continue;
      if(pertenece(identidadImpacto(hit),seleccion)) break;
      let capa=hit.object;
      while(capa && !capas.has(capa)) capa=capa.parent;
      if(capa && capa!==tren.soporte(seleccion)){
        ocultos.add(capa);
      }else if(hit.instanceId!==undefined){
        if(!instancias.has(hit.object)) instancias.set(hit.object,new Map());
        const lote=instancias.get(hit.object);
        if(!lote.has(hit.instanceId)){
          const matriz=new T.Matrix4();
          hit.object.getMatrixAt(hit.instanceId,matriz);
          lote.set(hit.instanceId,matriz);
        }
      }else ocultos.add(hit.object);
    }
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
