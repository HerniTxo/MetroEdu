import {esDemo} from '../modo-demo.mjs';

// Solo los bloques identificados en la edición revisada admiten enlaces.
export function destinos(ref){
  if(ref.objeto){
    if(esDemo())return [];
    const params=new URLSearchParams();
    if(ref.vista)params.set('vista',ref.vista);
    if(ref.componente)params.set('componente',ref.componente);
    return [{nombre:'Ver '+ref.texto+' en el Catálogo',href:'../catalogo/'+
      (params.size?'?'+params:'')+'#'+encodeURIComponent(ref.objeto)+'/Prueba'}];
  }
  return ref.montajes.map(id=>{
    const coche=id.split('-')[1].toUpperCase();
    const params=new URLSearchParams({elemento:id,vista:'3d'});
    if(ref.vista)params.set('camara',ref.vista);
    return {nombre:ref.texto+' · '+coche,href:'../planos.html?'+params};
  });
}

export function referenciasDe(datos,edicion,capitulo,bloque){
  if(datos?.edicion!==edicion||typeof bloque.value!=='string')return [];
  return datos.enlaces.filter(r=>r.capitulo===capitulo&&r.pagina===bloque.source&&bloque.value.includes(r.texto));
}
