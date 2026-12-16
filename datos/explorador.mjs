import {crearCatalogo,zonas} from '../planos/catalogo.mjs';
import {coleccion,buscar} from './coleccion.mjs';
import {leerContenido} from './contenidos.mjs';

const el=id=>document.getElementById(id);
export async function explorar(biblioteca,version,cargar){
  const datos=await leerContenido('trenes',{version});
  const cat=crearCatalogo(datos,biblioteca);
  const modelos=coleccion(cat,datos);
  const lista=el('lista'),montaje=el('montaje');
  const filtros=['grupo','serie','coche','zona','tipo','accion'];
  function opciones(id,items){
    el(id).add(new Option('Todas las opciones',''));
    for(const [valor,texto] of items)el(id).add(new Option(texto,valor));
  }
  for(const id of ['grupo','tipo'])opciones(id,[...new Set(modelos.map(f=>f[id]))].sort().map(v=>[v,v]));
  opciones('serie',[...new Set(modelos.flatMap(f=>f.series))].sort().map(s=>[s,'UT '+s]));
  opciones('accion',[...new Set(modelos.flatMap(f=>f.acciones))].sort().map(v=>[v,v]));
  opciones('zona',Object.entries(zonas));
  opciones('coche',Array.from(cat.coches.values(),c=>[c.id,'UT '+c.serie+' · '+c.numero]));
  const repetidos=new Set(modelos.filter(o=>modelos.some(f=>f.id!==o.id&&f.nombre===o.nombre)).map(o=>o.nombre));
  let resultados;
  function abrir(metodo){
    const id=montaje.value||lista.value;
    if(metodo)history[metodo](null,'','#'+id);
    return cargar(cat.objetos.get(lista.value),cat.montajes.get(id),datos,cat);
  }
  function instalaciones(id,metodo){
    const {usos}=resultados.find(r=>r.f.id===lista.value);
    montaje.replaceChildren(...usos.map(m=>new Option('UT '+m.serie+' · '+cat.coches.get(m.coche).numero+' · '+m.codigo,m.id)));
    if(usos.some(m=>m.id===id))montaje.value=id;
    el('ubicaciones').hidden=!usos.length;
    return abrir(metodo);
  }
  function filtrar(id,metodo){
    const filtrosActivos=Object.fromEntries(filtros.map(k=>[k,el(k).value]));
    resultados=buscar(modelos,{...filtrosActivos,q:el('buscar').value});
    const grupos=new Map();
    lista.replaceChildren();
    for(const {f} of resultados){
      if(!grupos.has(f.grupo)){
        const grupo=document.createElement('optgroup');
        grupo.label=f.grupo;
        grupos.set(f.grupo,grupo);
        lista.append(grupo);
      }
      const etiqueta=f.tipo==='Sin vista independiente'?' · Sin vista 3D':'';
      grupos.get(f.grupo).append(new Option(f.nombre+(repetidos.has(f.nombre)?' · '+f.series.join('/'):'')+etiqueta,f.id));
    }
    const vacio=!resultados.length;
    el('total').textContent=vacio?'Sin resultados. Prueba otro término o limpia los filtros.':resultados.length+' de '+modelos.length+' fichas';
    lista.hidden=el('detalle').hidden=vacio;
    if(vacio)return cargar();
    const modelo=cat.montajes.get(id)?.objeto??id;
    if(resultados.some(r=>r.f.id===modelo))lista.value=modelo;
    return instalaciones(id,metodo);
  }
  function reset(){
    for(const k of [...filtros,'buscar'])el(k).value='';
  }
  function restaurar(){reset();return filtrar(location.hash.slice(1));}
  el('buscar').oninput=()=>filtrar('', 'replaceState');
  for(const k of filtros)el(k).onchange=()=>filtrar('', 'replaceState');
  el('limpiar').onclick=()=>{reset();filtrar(montaje.value||lista.value,'replaceState')};
  lista.onchange=()=>instalaciones('', 'pushState');
  montaje.onchange=()=>abrir('pushState');
  window.addEventListener('popstate',restaurar);
  return restaurar();
}
