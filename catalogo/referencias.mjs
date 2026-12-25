// Construir en reposo. No depender del orden de inserción ni de los UUID de Three.
function firma(nodo,anterior=false){
  const datos=[nodo.geometry?.type||nodo.type,...nodo.position.toArray(),
    ...nodo.quaternion.toArray(),...nodo.scale.toArray()];
  if(nodo.isInstancedMesh){
    datos.push(nodo.count,nodo.material.color?.getHex());
    if(nodo.userData.ids){
      const miembros=nodo.userData.ids.map((id,i)=>[id,nodo.userData.componentes?.[i]]);
      if(anterior)datos.push(...new Set(nodo.userData.ids));
      else datos.push(JSON.stringify(miembros.sort()));
    }
  }
  return datos.map(v=>typeof v==='number'?+v.toFixed(6):v).join(',');
}

export function referencias(nodos,modo){
  const claves=new Map(),rutas=new Map(),impactos=new Map();
  function registrar(mapa,ruta,key){
    mapa.set(ruta,mapa.has(ruta)?'':key);
  }
  for(const [key,n] of nodos){
    const partes=[];
    for(let p=n;p;p=p.parent){
      if(p.isScene)break;
      if(p.userData.componente){
        partes.unshift(p.userData.componente);
        if(modo!=='Coche')break;
      }else if(p.name)partes.unshift(p.name);
      else partes.unshift(firma(p));
    }
    const ruta=partes.join('/');
    claves.set(key,ruta);
    registrar(rutas,ruta,key);
    // Las primeras notas de formato 2 guardaban los montajes en orden de inserción.
    if(n.isInstancedMesh&&!n.name&&!n.userData.componente){
      registrar(rutas,[...partes.slice(0,-1),firma(n,true)].join('/'),key);
    }
    n.userData.ids?.forEach((id,i)=>{
      const parte=n.userData.componentes?.[i];
      if(id&&parte)registrar(impactos,id+'/'+parte,key);
    });
  }
  function ruta(key){
    return key?claves.get(key):'';
  }
  function resolver(nota){
    const {montaje,rutaParte}=nota.impacto??{};
    if(modo==='Coche'&&montaje&&rutaParte){
      return impactos.get(montaje+'/'+rutaParte)||'';
    }
    if(nota.rutaParte)return rutas.get(nota.rutaParte)||'';
    if(!nodos.has(nota.parte))return '';
    // En el formato antiguo el selector guardaba la etiqueta seguida del índice.
    const n=nodos.get(nota.parte);
    const etiqueta=nota.componente?.split(' · ').slice(0,-1).join(' · ');
    const nombre=n.name||n.geometry?.type.replace('Geometry','');
    if(etiqueta&&etiqueta!==nombre&&etiqueta!==n.userData.componente?.replaceAll('/',' ')&&!(etiqueta==='Pulsador de apertura'&&n.userData.componente==='pulsador'))return '';
    return nota.parte;
  }
  function filtros(v){
    return {solo:ruta(v.solo),hidden:v.hidden.map(ruta),ghost:v.ghost.map(ruta)};
  }
  function restaurar(nota,v){
    const seleccion=resolver(nota);
    let falta=!!(nota.parte||nota.rutaParte)&&!seleccion;
    const f=nota.filtros??v;
    function buscar(id){
      if(!id)return '';
      const key=nota.filtros?rutas.get(id):nodos.has(id)&&id;
      if(!key)falta=true;
      return key||'';
    }
    v.solo=buscar(f.solo);
    for(const k of ['hidden','ghost'])v[k]=(f[k]??[]).map(buscar).filter(Boolean);
    if(falta)Object.assign(v,{solo:'',hidden:[],ghost:[]});
    return {seleccion,falta};
  }
  return {ruta,filtros,restaurar};
}
