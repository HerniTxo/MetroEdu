import assert from 'node:assert/strict';
import {leerContenido} from '../datos/contenidos.mjs';
import {crearCatalogo} from '../planos/catalogo.mjs';
import {destinos,referenciasDe} from '../manual/referencias.mjs';
const guia=await leerContenido('manual'),datos=await leerContenido('referencias');
const fichas=await leerContenido('biblioteca');
const {montajes}=crearCatalogo(await leerContenido('trenes'),fichas);
assert.equal(datos.edicion,guia.edition);
for(const ref of datos.enlaces){
  const c=guia.chapters.find(c=>c.id===ref.capitulo);
  const origen=c.content.filter(b=>referenciasDe(datos,guia.edition,c.id,b).includes(ref));
  assert.equal(origen.length,1,ref.texto);
  assert.deepEqual(referenciasDe(datos,'otra',c.id,origen[0]),[]);
  assert.ok(destinos(ref).length);
  if(ref.objeto)assert.ok(fichas.some(f=>f.id===ref.objeto));
  else for(const id of ref.montajes){
    const m=montajes.get(id);
    assert.equal(m.codigo,ref.texto);
    assert.ok(c.series.split('-').includes(String(m.serie)));
  }
}
console.log(datos.enlaces.length,'referencias verificadas');
