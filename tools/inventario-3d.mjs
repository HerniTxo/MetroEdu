import {createRequire} from 'node:module';
import {crearCatalogo} from '../planos/catalogo.mjs';
import {coleccion,normalizar} from '../datos/coleccion.mjs';
import {crearGenerador} from '../planos/generador.mjs';
import * as T from '../vendor/three/three.module.min.js';
const cargar=createRequire(import.meta.url);
const datos=cargar('../Planos_3D_coches/cotas_maestras.json');
const cat=crearCatalogo(datos,cargar('../models/elementos.json'));
const modelos=coleccion(cat,datos);
const conteo={};
const generadores=[false,true].map(simple=>crearGenerador(T,datos,cat,{simple}));
function medir(g,m){
  const raiz=g.conjunto(m.id);
  let n=0,t=0;
  const formas=new Set(),materiales=new Set();
  raiz.traverse(p=>{
    if(!p.isMesh)return;
    n++;
    formas.add(p.geometry);
    materiales.add(p.material);
    t+=(p.geometry.index??p.geometry.attributes.position).count/3;
  });
  return [n,formas.size,materiales.size,t].join('/');
}
console.log('# Inventario de la colección 3D\n');
console.log('Reproducible con `node tools/inventario-3d.mjs`. Muestra del primer montaje aislable de cada definición, antes de agrupar instancias. Columnas de coste en orden de mallas, geometrías distintas, materiales y triángulos. La versión simple se construye por separado. El guion indica que el generador de trenes no mide esa ficha. No son llamadas de dibujo ni tiempos reales.\n');
console.log('| Modelo | Identificador | Tipo | Usos | Aislables | Detalle | Simple |\n|---|---|---|---:|---:|---|---|');
for(const f of modelos){
  conteo[f.tipo]=(conteo[f.tipo]??0)+1;
  const m=f.montajes[0];
  const costes=generadores.map(g=>m?medir(g,m):'—');
  console.log('| '+[f.nombre,f.id,f.tipo,f.usos.length,f.montajes.length,...costes].join(' | ')+' |');
}
generadores.forEach(g=>g.liberar());
console.log('\n'+modelos.length+' definiciones · '+cat.montajes.size+' montajes · '+cat.coches.size+' coches. '+Object.entries(conteo).map(([k,v])=>k+' ('+v+')').join(' · '));
console.log('\n## Coincidencias para revisar\n\nCompartir nombre o módulo no demuestra equivalencia.\n');
for(const clave of ['nombre','modulo']){
  const grupos=new Map();
  for(const f of modelos)if(f[clave]){
    const k=normalizar(f[clave]);
    if(!grupos.has(k))grupos.set(k,[]);
    grupos.get(k).push(f.id);
  }
  for(const [k,ids] of grupos)if(ids.length>1)console.log('- '+k+' — '+ids.join(', '));
}
