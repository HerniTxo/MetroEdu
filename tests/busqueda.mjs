import assert from 'node:assert/strict';
import {access} from 'node:fs/promises';
import {crearIndice,buscar,prioridades} from '../datos/busqueda.mjs';
import {documentos} from '../datos/documentos.mjs';

const indice=await crearIndice();
const consulta=(q,filtros={})=>buscar(indice,{q,...filtros});
assert.equal(new Set(indice.map(i=>i.id)).size,indice.length);
assert.equal(indice.filter(i=>i.montaje).length,1276);
assert.equal(consulta('TECHO-N-R')[0].instalaciones.length,8);
assert.equal(consulta('TECHO-M')[0].instalaciones.length,6);
assert.ok(indice.filter(i=>i.montaje).every(i=>!/pararrayos|01f01|pna-z|zapatas de limpieza/i.test(i.texto)));
assert.equal(indice.filter(i=>i.montaje&&i.grupo==='tren-interior-asiento-doble').length,200);
assert.equal(indice.filter(i=>i.tipo==='Manual').length,27);
for(const doc of documentos)await access(new URL('../'+doc.ruta,import.meta.url));
assert.equal(consulta('ut600-m1-p1')[0].id,'ut600-m1-p1');
assert.equal(consulta('42-Q 01')[0].codigo,'42Q01');
assert.deepEqual(consulta('42Q01').map(r=>r.id),consulta('42 Q 01').map(r=>r.id));
assert.equal(consulta('HOMBRE muerto')[0].codigo,'42Q01');
assert.equal(consulta('avería puertas',{serie:'600'})[0].tipo,'Manual');
assert.equal(consulta('freno')[0].tipo,'Manual');
assert.equal(consulta('velocim',{tipo:'Catálogo 3D'})[0].id,'velocimetro');
assert.ok(consulta('42Q01',{tipo:'Térmicos'}).length>0);
assert.ok(consulta('42Q01',{tipo:'Térmicos'}).every(r=>r.termico));
assert.ok(consulta('cochecito',{tipo:'Pegatinas'}).length>0);
assert.ok(consulta('cochecito',{tipo:'Pegatinas'}).every(r=>r.tipo==='Catálogo 3D'&&r.categoria==='Pegatinas'));
assert.equal(consulta('térmico').length,consulta('termico').length);
assert.equal(consulta('sincoincidencias9999').length,0);
for(const coche of ['N2','N4'])for(const [q,n] of [['74Q01',17],['74Q02',18]]){
  const filas=consulta(q,{serie:'600',coche}).flatMap(g=>g.instalaciones);
  assert.equal(filas.length,1);
  assert.ok(filas[0].info.includes('Posición '+n));
}
for(const coche of ['M1','M3'])for(const [q,patron] of [['90Q03',/pantografo/i],['90Q04',/BOCINA/i],['90Q05',/LED/i],['90Q06',/PILOTOS/i],['90Q07',/ESPEJO/i]]){
  const grupo=consulta(q,{serie:'600',coche})[0];
  assert.equal(grupo.instalaciones.length,1);
  assert.match(grupo.texto,patron);
}
assert.ok(indice.every(i=>!i.id.includes('sin-rotulo-3-17')));
const puertas=consulta('puerta de viajeros',{serie:'600',coche:'M1'})[0];
assert.equal(puertas.instalaciones.length,6);
assert.ok(puertas.instalaciones.every(m=>m.id.startsWith('ut600-m1-')));
const base=indice.find(i=>i.id==='velocimetro');
const matriz=Object.values(prioridades).reverse().map(n=>({...base,prioridad:n,id:'objeto'+n,grupo:'grupo'+n}));
assert.deepEqual(buscar(matriz,{q:'velocim'}).map(r=>r.prioridad),[4,3,2,1]);
console.log('Búsqueda validada sobre',indice.length,'entradas');
