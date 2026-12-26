import {anclaje} from '../planos/generador.mjs';
import {zonas} from '../planos/catalogo.mjs';

export const normalizar=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
const alias={
  'pantografo-captacion':'tren-pantografo-cubierta-m',
  'tren-interior-asiento-doble':'asientos viajeros',
  'tren-interior-butaca':'asiento conductor',
  'tren-interior-cab_bt':'armario baja tensión',
  'tren-interior-cab_bt-coche':'armario baja tensión',
  'tren-interior-cab_aa':'armario aire acondicionado',
  'pupitre-ut500':'iris tms tren-interior-pupitre tren-interior-pupitre-500 tren-interior-pupitre-550',
  'pupitre-ut600':'cosmos tms tren-interior-pupitre tren-interior-pupitre-600',
  'tren-puerta-viajeros':'tren-puerta-faiveley tren-puerta-ife',
  'tren-techo-exterior-m':'carenado pantógrafo resistencias de freno antena ventiladores climatización',
  'tren-techo-exterior-n-r':'carenado ventiladores climatización'
};
export function aislable(m,datos){
  return m.objeto==='tren-cuadro-termicos-bt'||(m.modelo3d||['armarios','cabina','caja','cubierta','bajos','bogies'].includes(m.zona))&&
    Boolean(anclaje(m,datos.shared_geometry));
}
function acciones(o,m){
  const lista=[];
  if(m?.pulsador||m?.armarioModular||o.tapa||o.proteccion)lista.push('Abrir');
  if(m?.pulsador||m?.hoja||'pulsado' in o||o.teclasActivas||o.panelEquipo)lista.push('Pulsar');
  if(o.medida||o.presiones||o.display||'actual' in o)lista.push('Regular lectura');
  if('encendido' in o)lista.push('Encender');
  if('giroFrontal' in o||o.mando||o.selector||o.llave||o.inversor||o.polos||'subido' in o||o.colorManeta||o.panelNeumatico)lista.push('Cambiar posición');
  return lista;
}
function categoria(o,m){
  if(o.pantografoCaptacion)return 'Captación de corriente';
  if(o.id==='termico-modular')return 'Protecciones eléctricas';
  if(!m){
    if(o.panelNeumatico||o.colorManeta)return 'Neumática';
    if(o.id==='pantografo')return 'Captación de corriente';
    return o.categoria;
  }
  if(m.pulsador||m.hoja||m.zona==='caja'||o.id==='tren-interior-paso')return 'Puertas y accesos';
  if(m.zona==='salon')return 'Mobiliario interior';
  return o.categoria;
}
export function coleccion(cat,datos){
  return Array.from(cat.objetos.values()).filter(o=>!o.soloEnTren).map(o=>{
    const usos=o.instalaciones.map(id=>cat.montajes.get(id));
    const montajes=usos.filter(m=>aislable(m,datos));
    const propio=usos[0]?.objeto===o.id?usos[0]:null;
    const grupo=categoria(o,propio);
    const tipo=o.modulo?'Ficha 3D':montajes.length?'Montaje 3D':'Sin vista independiente';
    const extra=alias[o.id]??'';
    const texto=normalizar([o.id,o.nombre,grupo,extra,o.ubicacion,propio?.pulsador?'puerta viajeros':''].join(' '));
    return { ...o,grupo,tipo,texto,usos,montajes,acciones:acciones(o,montajes[0]?.objeto===o.id?montajes[0]:null) };
  });
}

// Todos los términos y filtros deben coincidir en la misma instalación.
export function buscar(modelos,{q='',grupo,serie,coche,zona,tipo,accion}={}){
  const palabras=normalizar(q).split(/\s+/);
  const directos=[], indirectos=[];
  for(const f of modelos){
    if(accion&&!f.acciones.includes(accion))continue;
    if(grupo&&grupo!==f.grupo||tipo&&tipo!==f.tipo||serie&&!f.series.includes(+serie))continue;
    const falta=palabras.filter(p=>!f.texto.includes(p));
    const usos=f.usos.filter(m=>{
      if(coche&&m.coche!==coche||serie&&m.serie!==+serie||zona&&m.zona!==zona)return false;
      const texto=normalizar([m.id,m.codigo,m.coche,zonas[m.zona],...(m.nombresAlternativos??[])].join(' '));
      return falta.every(p=>texto.includes(p));
    });
    if(!usos.length&&(f.usos.length||coche||zona||falta.length))continue;
    (falta.length?indirectos:directos).push({f,usos});
  }
  const resultados=[...directos,...indirectos];
  const exacto=normalizar(q);
  if(exacto){
    const porId=resultados.find(r=>r.f.id===exacto);
    if(porId)return [porId];
    for(const {f,usos} of resultados){
      const montaje=usos.find(m=>m.id===exacto&&m.objeto===f.id);
      if(montaje)return [{f,usos:[montaje]}];
    }
    for(const {f,usos} of resultados){
      const montaje=usos.find(m=>m.id===exacto);
      if(montaje)return [{f,usos:[montaje]}];
    }
  }
  return resultados;
}
