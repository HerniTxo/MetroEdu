import {coleccion,buscar} from '../datos/coleccion.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { crearCatalogo, enUnidad } from '../planos/catalogo.mjs';
import { distribuirPanel } from '../planos/panel-bt-3d.mjs';

const leer = ruta => JSON.parse(readFileSync(new URL('../' + ruta, import.meta.url), 'utf8'));
const ref = leer('planos/referencia.json');
const datos = leer('Planos_3D_coches/cotas_maestras.json');
const fichas = leer('models/elementos.json');
const { objetos, montajes, coches, unidades } = crearCatalogo(datos, fichas);
const modelos=coleccion({objetos,montajes},datos);
assert.equal(modelos.length,Array.from(objetos.values()).filter(o=>!o.soloEnTren).length);
const pantografos=modelos.filter(f=>f.id==='pantografo-captacion'||f.id==='tren-pantografo-cubierta-m');
assert.equal(pantografos.length,1);
assert.ok(pantografos[0].usos.length>0);
assert.deepEqual(pantografos[0].series,[500,550,600]);
const resistencias=objetos.get('tren-resistencia-freno-cubierta-m');
assert.ok(resistencias.soloEnTren);
assert.equal(resistencias.instalaciones.length,2*pantografos[0].usos.length);
assert.ok(objetos.get('tren-antena-cubierta-m').soloEnTren);
assert.equal(buscar(modelos,{q:'UT500-M1-P1'})[0].usos.length,1);
assert.equal(buscar(modelos,{q:'asientos',serie:500,coche:'ut600-m1'}).length,0);
assert.equal(objetos.has('tren-termico-bt'),false);
const termicosBuscados=buscar(modelos,{q:'termico modular'});
assert.equal(termicosBuscados.length,1);
assert.equal(termicosBuscados[0].f.id,'termico-modular');
assert.equal(termicosBuscados[0].f.tipo,'Ficha 3D');
assert.equal(termicosBuscados[0].f.grupo,'Protecciones eléctricas');
assert.equal(termicosBuscados[0].usos.length,528);
assert.ok(buscar(modelos,{q:'puerta viajeros',accion:'Pulsar',serie:600}).some(r=>r.f.id==='tren-puerta-viajeros'));
assert.ok(buscar(modelos,{q:'voltimetro'}).some(r=>r.f.id==='voltimetro'&&!r.usos.length));
const pupitres=modelos.filter(f=>f.id.startsWith('tren-interior-pupitre'));
assert.equal(pupitres.length,1);
assert.deepEqual([...pupitres[0].series].sort(),[550,600]);
const pupitre500=objetos.get('pupitre-ut500');
assert.deepEqual(pupitre500.series,[500]);
assert.deepEqual(pupitre500.instalaciones.sort(),['ut500-m1-pupitre','ut500-m3-pupitre']);
for(const id of pupitre500.instalaciones){
  const montaje=montajes.get(id);
  assert.equal(montaje.zona,'cabina');
  assert.ok(montaje.posicion.x[0]<200&&montaje.posicion.x[1]<1240);
  assert.ok(montaje.posicion.y[1]<1300);
}
for(const pupitre of pupitres[0].usos){
  assert.equal(pupitre.objeto,'tren-interior-pupitre');
  assert.deepEqual(pupitre.paneles,pupitres[0].usos[0].paneles);
}
assert.deepEqual(datos.shared_geometry, ref.geometria);
assert.equal(coches.size, 14);
assert.equal(unidades.size, 4);
for(const [ruta,hash] of Object.entries(leer('planos/huellas-interiores.json'))){
  const archivo=readFileSync(new URL('../Planos_Interiores_3D/'+ruta,import.meta.url));
  assert.equal(createHash('sha256').update(archivo).digest('hex'),hash,ruta);
}
const filasBT={
  500:{M:[20,20,9],N:[12,12,9],R:[4,10,4]},
  550:{M:[20,20,9],N:[12,13,8]},
  600:{M:[16,16,16,0,7],N:[10,14,4],R:[2,11,3]}
};
for(const c of coches.values()){
  if(c.letra==='N'||c.letra==='R'){
    assert.deepEqual(c.zonas.cubierta,[c.id+'-techo-n-r']);
    assert.equal(montajes.get(c.zonas.cubierta[0]).objeto,'tren-techo-exterior-n-r');
  }else if(c.letra==='M'){
    assert.deepEqual(c.zonas.cubierta,[c.id+'-techo-m']);
    assert.equal(montajes.get(c.zonas.cubierta[0]).objeto,'tren-techo-exterior-m');
  }
  const dentro=[...montajes.values()].filter(m=>m.coche===c.id && m.interior);
  const piezas=tipo=>dentro.filter(m=>m.objeto==='tren-interior-'+tipo);
  assert.equal(c.zonas.armarios.length,4);
  if(c.letra==='M'){
    const bt=piezas('cab_bt')[0];
    assert.equal(bt.armarioModular.frente,'E1');
    assert.equal(bt.armarioModular.bisagra,'derecha');
    assert.equal(bt.armarioModular.ancho,bt.posicion.y[1]-bt.posicion.y[0]);
    assert.equal(bt.armarioModular.fondo,bt.posicion.x[1]-bt.posicion.x[0]);
    assert.equal(montajes.get(bt.cuadroBT).padre,bt.id);
  }
  const cuadros=dentro.filter(m=>m.filas);
  assert.equal(cuadros.length,1);
  for(const cuadro of cuadros){
    const cabina=c.letra==='M';
    const distribucion=distribuirPanel(cuadro,{montajes});
    assert.equal(Boolean(distribucion.accesorios),c.serie===600&&cabina);
    assert.equal(montajes.get(cuadro.padre).codigo,'ARM-BT-'+c.letra);
    assert.deepEqual(cuadro.filas.map(fila=>fila.length),filasBT[c.serie][c.letra]);
    const termicos=cuadro.filas.flat().map(id=>montajes.get(id));
    if(c.letra==='R'){
      assert.equal(termicos[0].codigo,c.serie===500?'1-Q320':'14Q03');
      assert.equal(termicos[0].placaInferior,termicos[0].codigo);
      continue;
    }
    if(c.serie===600){
      if(cabina){
        assert.ok(Number.isFinite(distribucion.ancho));
        assert.equal(distribucion.filas[3].length,0);
        assert.deepEqual(distribucion.accesorios.piezas.map(p=>p.id),['46S10','10P01','06X02']);
        assert.ok(distribucion.filas[4].every(p=>p.y-59>distribucion.accesorios.alto));
        assert.ok(distribucion.accesorios.piezas.every(p=>
          p.placaY-p.placaAlto/2>p.y+p.alto/2 && p.y-p.alto/2>0));
        assert.equal(montajes.get(cuadro.filas[2].at(-1)).placaInferior,'90Q07');
        assert.deepEqual(cuadro.filas[2].slice(-7).map(id=>montajes.get(id).codigo),
          ['90Q01','90Q02','90Q03','90Q04','90Q05','90Q06','90Q07']);
        assert.deepEqual(cuadro.filas[4].map(id=>montajes.get(id).codigo),
          ['06Q01','06Q02','06Q03','06Q05','06Q07','06Q09','06Q10']);
        assert.deepEqual(cuadro.grupoIndicacion.map(id=>montajes.get(id).codigo),['83Q01','83Q02','84Q01']);
        assert.deepEqual(termicos.find(m=>m.codigo==='42Q01').nombresAlternativos,['Hombre Muerto','Interruptor H.M.']);
      }else {
        assert.deepEqual(termicos.filter(m=>m.codigo==='74Q01').map(m=>[m.orden,m.detalle]),[[17,'ALUMBRADO EMERGENCIA']]);
        assert.deepEqual(termicos.filter(m=>m.codigo==='74Q02').map(m=>[m.orden,m.detalle]),[[18,'ALUMBRADO LIMPIEZA']]);
      }
      assert.deepEqual(termicos.filter(m=>['21Q01','21Q02'].includes(m.codigo))
        .map(m=>m.nombresAlternativos),[['TCU 1'],['TCU 2']]);
      continue;
    }
    const mgrf=montajes.get(cuadro.filas.flat().find(id=>id.endsWith('-mgrf')));
    assert.equal(mgrf.codigo,'MGRF');
    assert.equal(mgrf.polos,3);
    assert.equal(mgrf.cartel,'BAJAR SI REMOLCADORA');
    if(cabina){
      assert.equal(termicos.find(m=>m.codigo==='1-Q110').polos,c.serie===500?2:1);
      assert.equal(montajes.get(cuadro.filas[2][0]).codigo,'1-Q176');
      assert.equal(termicos.some(m=>m.codigo==='1-Q180'),c.serie===550);
    }else if(c.serie===550){
      assert.equal(montajes.get(cuadro.filas[1].at(-1)).codigo,'1-Q276');
      assert.equal(montajes.get(cuadro.filas[2].at(-1)).codigo,'1-Q208');
    }
  }
  assert.equal(piezas('cab_aa')[0].chaflan,c.letra==='R'?160:0);
  const idDesbloqueo=c.serie===600?'desbloqueo-puertas-600':'desbloqueo-puertas';
  const idTirador=c.serie===600?'tirador-emergencia-600':'tirador-emergencia';
  assert.equal(dentro.filter(m=>m.objeto===idDesbloqueo).length,6);
  const aperturas=dentro.filter(m=>m.hoja);
  assert.equal(aperturas.length,6);
  for(const b of aperturas){
    const delta=b.posicion.x-b.simboloAlzado.x;
    const serie600=b.serie===600;
    assert.equal(delta,(serie600?115:-49)*(b.lado==='izquierdo'?1:-1));
    assert.equal(b.hoja,serie600?'izquierda':'derecha');
    assert.equal(b.posicion.z,serie600?2050:2135);
  }
  for(const m of dentro.filter(m=>m.puerta)) assert.equal(montajes.get(m.puerta).lado,m.lado,m.id);
  assert.deepEqual(dentro.filter(m=>m.objeto===idTirador).map(m=>montajes.get(m.puerta).codigo),
    c.letra==='M'?['P2','P3','P6']:['P1','P4','P5']);
  assert.equal(c.interior.plazas,c.letra==='M'?24:32);
  assert.equal(piezas('asiento-doble').reduce((n,a)=>n+a.plazas,0),c.interior.plazas);
}
for(const u of unidades.values()){
  const cuatro=u.coches.length===4;
  assert.equal(u.plazas,cuatro?112:144);
  const n2=u.coches[1].dotacion;
  assert.match(n2.nombre,cuatro?/Plataforma/:/negra/);
  assert.deepEqual(n2.frontal,cuatro?{
    pegatinaArmario:'pegatina-armario-pasarela',tapaExtintor:'tapa-extintor-abc'
  }:undefined,u.id);
  assert.equal(montajes.get(n2.armario).pegatinaArmario,'pegatina-armario-escalera-simple');
  if(!cuatro) assert.match(u.coches[2].dotacion.nombre,/Plataforma/);
  for(const p of u.coches) assert.equal(montajes.get(p.dotacion.armario).coche,p.id);
}
assert.equal(new Set([...coches.values()].map(c=>c.modelo)).size, 6);
assert.equal(new Set([...objetos.keys(),...montajes.keys(),...coches.keys(),...unidades.keys()]).size,
  objetos.size + montajes.size + coches.size + unidades.size);

assert.equal(objetos.has('tren-interior-desbloqueo'),false);
assert.equal(objetos.has('tren-interior-interfono'),false);
const usosEsperados=new Map([
  ['pulsador-puerta',30],['pulsador-puerta-500',54],['manilla-puerta',12],['bombin-llave-t',12],
  ['desbloqueo-puertas',54],['desbloqueo-puertas-600',30],
  ['pegatina-desbloqueo-puertas',54],['pegatina-desbloqueo-puertas-600',30],
  ['tirador-emergencia',27],['tirador-emergencia-600',15],
  ['pegatina-prohibido-paso',6],['pegatina-prohibiciones-salon',6],['pegatina-utzi-atea-libre',6],
  ['pegatina-seguridad-puerta',84],['pegatina-pulsador-puerta-izq',84],['pegatina-pulsador-puerta-der',84],
  ['pegatina-pmr-puerta',4],['pegatina-suelo-silla-ruedas',4],['pegatina-cristal-cochecito',4],['pegatina-asiento-preferente',28],['termico-modular',528],
  ['pegatina-armario-pasarela',1],['tapa-extintor-abc',5],['tapa-extintor-fuegos-electricos',4],['pupitre-ut500',2]
]);
for (const ficha of fichas) {
  const objeto = objetos.get(ficha.id);
  assert.equal(objeto.nombre, ficha.nombre);
  if(usosEsperados.has(ficha.id))assert.equal(objeto.instalaciones.length,usosEsperados.get(ficha.id),ficha.id);
  else if(!ficha.pantografoCaptacion)assert.deepEqual(objeto.instalaciones, []);
}
for (const item of montajes.values()) {
  const def = objetos.get(item.objeto);
  assert.ok(def.nombre && def.categoria && item.fuente && item.estado);
  assert.ok(def.series.includes(item.serie) && def.instalaciones.includes(item.id));
  const coche = coches.get(item.coche);
  assert.equal(item.serie,coche.serie);
  if (item.padre) {
    const padre = montajes.get(item.padre);
    assert.ok(padre.hijos.includes(item.id));
    assert.equal(padre.coche, item.coche);
    assert.equal(padre.zona, item.zona);
  } else assert.ok(coche.zonas[item.zona].includes(item.id));
}

for (const {serie,orden,longitud} of ref.composiciones) {
  const unidad = unidades.get('ut'+serie+'-'+orden.length);
  assert.equal(unidad.longitud,longitud);
  assert.deepEqual(unidad.semiunidades.map(s=>s.coches),
    [orden.length === 5 ? ['M1','N2','R5'] : ['M1','N2'], ['N4','M3']]);
  assert.deepEqual(unidad.coches.map(p=>p.semiunidad),orden.length === 5 ? [1,1,1,2,2] : [1,1,2,2]);
  assert.deepEqual(unidad.coches.map(p=>coches.get(p.id).numero),
    orden.length === 4 ? ['M1','N2','N4','M3'] : ['M1','N2','R5','N4','M3']);
  let inicio = 0;
  for (const p of unidad.coches) {
    const coche = coches.get(p.id);
    const modelo = ref.coches[coche.modelo];
    assert.ok(modelo.series.includes(serie));
    assert.equal(coche.longitud,modelo.longitud);
    const sentido = ['M3','N4'].includes(coche.numero) ? -1 : 1;
    const origen = inicio + (sentido === 1 ? 0 : modelo.longitud);
    assert.deepEqual(enUnidad(p,[120,1400,1050]),[origen+sentido*120,sentido*1400,1050]);
    inicio += modelo.longitud + 640;
    const tomar = codigo => montajes.get(p.id+'-'+codigo.toLowerCase().replaceAll('/','-'));
    for (const zona of ['cubierta','bajos']) {
      for (const {codigo,tipo,x,y,z} of modelo[zona]) {
        assert.equal(tomar(codigo).zona,zona);
        assert.deepEqual(tomar(codigo).posicion,{x,y:tipo.startsWith('brake_block')?[y[0],y[1]+250]:y,z});
      }
    }
    for (const {codigo,centroX,lado} of modelo.puertas) {
      const puerta = tomar(codigo);
      assert.equal(puerta.lado,lado);
      assert.deepEqual(puerta.posicion.x,[centroX-600,centroX+600]);
      assert.equal(puerta.posicion.y,lado === 'izquierdo' ? 1400 : -1400);
    }
    assert.equal(Boolean(tomar('cabina')),coche.letra === 'M');
    modelo.bogies.forEach(({centroX,bastidor},i)=>{
      const bogie = tomar('b'+(i+1));
      assert.deepEqual(bogie.posicion.x,[centroX-bastidor/2,centroX+bastidor/2]);
      assert.equal(bogie.objeto,'tren-bogie');
      assert.equal(bogie.motorizado,coche.letra!=='R');
      assert.deepEqual(bogie.hijos,[]);
      assert.equal(tomar('pna-z-'+(i+1)),undefined);
    });
    const bloque = tomar('bf-'+coche.letra);
    const panel = tomar('bf-'+coche.letra+'-panel');
    assert.equal(bloque.objeto,'tren-bloque-neumatico');
    assert.equal(bloque.bomba,coche.letra==='N');
    assert.deepEqual(bloque.hijos,[panel.id]);
    assert.equal(panel.objeto,'tren-panel-neumatico');
    assert.equal(panel.lado,'derecho');
    assert.ok(panel.posicion);
    const [yMin]=modelo.bajos.find(fila=>fila.codigo===bloque.codigo).y;
    assert.deepEqual(panel.posicion.y,[yMin,yMin+10]);
    assert.ok(panel.posicion.x[0]>bloque.posicion.x[0]&&panel.posicion.x[1]<bloque.posicion.x[1]);
    assert.ok(panel.posicion.z[0]<bloque.posicion.z[0]&&panel.posicion.z[1]<bloque.posicion.z[1]);
    assert.deepEqual(panel.hijos,[]);
    for (const extremo of ['e1','e2']) {
      assert.equal(tomar('enganche-'+extremo),undefined);
      assert.equal(tomar('fuelle-'+extremo),undefined);
    }
  }
  assert.equal(inicio-640,longitud);
}
assert.notEqual(montajes.get('ut500-m1-ond').objeto,montajes.get('ut550-m1-ond').objeto);
assert.ok(!coches.has('ut550-r5'));
assert.throws(()=>crearCatalogo(datos,[...fichas,fichas[0]]),/repetida/);
console.log(objetos.size,'definiciones,',montajes.size,'registros de montaje,',coches.size,'coches por serie y posición,',unidades.size,'composiciones.');
