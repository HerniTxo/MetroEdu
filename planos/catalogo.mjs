import {tipoPuertaViajeros} from './modelos-puerta.mjs';
import {funciones} from './funciones.mjs';
import {objetoTechoM,partesTechoM} from '../models/techo-m.mjs';
import {posicionPanelNeumatico} from '../models/bloque-neumatico.mjs';

// Coordenadas locales en mm. X parte de E1. Y positivo a la izquierda. Z desde el carril.
const guia = 'Planos_3D_coches/README_Guia_Tecnica_y_Modelado_3D.md';
const cotas = 'Planos_3D_coches/cotas_maestras.json';
const clave = texto => texto.toLowerCase().replaceAll('/', '-').replaceAll('_', '-');

export const zonas = {
  ...zonasInteriores,
  caja: 'Carrocería y puertas', cubierta: 'Cubierta', bajos: 'Bajo bastidor',
  bogies: 'Bogies y rodadura'
};

const tipos = {
  'techo-exterior-n-r': 'Techo exterior · unidades N y R',
  'techo-exterior-m': 'Techo exterior · coches M',
  aux_panel: 'Panel auxiliar frontal', resistor_uf: 'Resistencias de freno ABB',
  inductor: 'Inductancias de filtro', cau_beacon: 'Antena de baliza CAU',
  breaker: 'Cofre de disyuntores', switchgear: 'Cofre de seccionadores',
  battery: 'Caja de baterías', bogie: 'Bogie'
};

function variante(tipo, ref, serie) {
  if (tipo === 'inverter') return ['traccion-' + serie, {
    500: 'Ondulador Bombardier GTO · ALG', 550: 'Convertidor Bombardier IGBT · DCU',
    600: 'Convertidor CAF IGBT'
  }[serie]];
  if (tipo === 'brake_block') return ['bloque-neumatico', 'Bloque neumático'];
  if (ref === 'INV2') return ['inv2', 'Inversor estático de emergencia'];
  if (tipo === 'aux_conv') return [clave(ref), 'Convertidor auxiliar SEPSA'];
  if (!tipos[tipo]) throw Error('Tipo sin definición: ' + tipo);
  return [clave(tipo), tipos[tipo]];
}

// La rotación de la segunda semiunidad cambia ambos ejes horizontales.
export function enUnidad(posicion, [x, y, z]) {
  const { sentido, origenX } = posicion;
  return [x == null ? null : origenX + sentido*x, y == null ? null : sentido*y, z];
}

export function crearCatalogo(datos, biblioteca) {
  if (datos.units !== 'millimeters') throw Error('Se requieren cotas en mm');
  const g = datos.shared_geometry;
  const objetos = new Map(), coches = new Map(), montajes = new Map(), unidades = new Map();
  function registrar(mapa, item) {
    if (mapa.has(item.id)) throw Error('Identidad repetida: ' + item.id);
    mapa.set(item.id, item);
    return item;
  }
  for (const ficha of biblioteca) registrar(objetos, {
    categoria: 'Mandos e instrumentación', ...ficha, fuente: 'models/elementos.json', instalaciones: []
  });

  function equipar(coche, modelo) {
    const { id, serie, letra } = coche;
    const base = cotas + '#/cars/' + modelo.code;
    function instalar(codigo, tipo, nombre, zona, opciones = {}) {
      const interior=Object.hasOwn(zonasInteriores,zona);
      const { padre, posicion = null, lado = null, fuente = guia, detalle = '',
        apartado = 3, estado = 'Ubicación parcial', claveMontaje = codigo, idObjeto, soloEnTren, nombreObjeto = nombre } = opciones;
      const objeto = idObjeto??'tren-' + tipo;
      const categoria = zona === 'bajos' ?
        (apartado === 5 ? 'Neumática y freno' : 'Tracción y equipos eléctricos') : zonas[zona];
      if (!objetos.has(objeto)) registrar(objetos, {
        id: objeto, nombre:nombreObjeto, soloEnTren, funcion:funciones[tipo] ?? '', categoria, series: [], instalaciones: [], interior, fuente: interior?guiaInterior:guia, apartado
      });
      const def = objetos.get(objeto);
      if (!def.series.includes(serie)) def.series.push(serie);
      const montaje = registrar(montajes, {
        id: (padre?.id ?? id) + '-' + clave(claveMontaje), codigo, objeto, coche: id, serie,
        zona, interior, lado, posicion, fuente, estado, detalle, padre: padre?.id ?? null, hijos: []
      });
      def.instalaciones.push(montaje.id);
      if (padre) padre.hijos.push(montaje.id);
      else coche.zonas[zona].push(montaje.id);
      return montaje;
    }

    function vincularUso(idObjeto, montajeId) {
      const def = objetos.get(idObjeto);
      if (def && !def.instalaciones.includes(montajeId)) def.instalaciones.push(montajeId);
    }

    for (const [zona, lista] of [['cubierta','roof_items'], ['bajos','under_items']]) {
      modelo[lista].forEach((fila, i) => {
        const [x0,x1,y0,y1] = fila;
        const [tipo, ref, detalleOriginal] = fila.slice(-3);
        const bloqueNeumatico=tipo==='brake_block';
        const varianteEquipo=variante(tipo, ref, serie);
        const detalle=bloqueNeumatico?'':detalleOriginal;
        const bajo = zona === 'bajos';
        const apartado = !bajo ? 3 : ['brake_block','aux_panel'].includes(tipo) ? 5 : 4;
        const equipo = instalar(ref, ...varianteEquipo, zona, {
          fuente: base + '/' + lista + '/' + i, apartado, detalle,
          lado:bloqueNeumatico?'derecho':null,
          // La ampliación parte del lado opuesto al panel.
          posicion: { x:[x0,x1], y:[y0,bloqueNeumatico?y1+250:y1], z:bajo ? fila.slice(4,6) : null },
          estado: bloqueNeumatico ? 'Geometría aproximada' : bajo ? 'Volumen acotado' : 'Planta acotada'
        });
        if(equipo.objeto===objetoTechoM){
          for(const {id,nombre,tipo,idObjeto,soloEnTren} of partesTechoM){
            const parte=instalar(nombre,tipo??id+'-cubierta-m',nombre,zona,{
              padre:equipo,claveMontaje:id,fuente:equipo.fuente,estado:'Geometría aproximada',
              idObjeto,soloEnTren,nombreObjeto:tipo?'Resistencia de freno':nombre
            });
            parte.parteCubierta=id;
            parte.nombre=nombre;
          }
        }
        if (!bloqueNeumatico) return;
        equipo.bomba=letra==='N';
        instalar('panel','panel-neumatico','Panel Neumático',zona,{
          padre:equipo,lado:equipo.lado,apartado,fuente:equipo.fuente,estado:'Geometría aproximada',
          posicion:posicionPanelNeumatico(equipo.posicion)
        });
      });
    }

    modelo.doors_x.forEach((x,i) => {
      for (const signo of [1,-1]) {
        const w = g.passenger_door_width/2;
        const puerta = instalar('P' + (2*i + (signo === 1 ? 1 : 2)), tipoPuertaViajeros,
          'Puerta de viajeros', 'caja', {
            posicion:{ x:[x-w,x+w], y:signo*g.half_width, z:[g.floor_height_z,g.window_top_z] },
            lado:signo === 1 ? 'izquierdo' : 'derecho', fuente:base + '/doors_x/' + i,
            estado:'Contorno SVG', detalle:'Altura nominal de paso ' + g.passenger_door_height + ' mm'
          });
        for (const idPegatina of ['pegatina-seguridad-puerta','pegatina-pulsador-puerta-izq','pegatina-pulsador-puerta-der']) {
          vincularUso(idPegatina, puerta.id);
        }
        if(modelo.is_m&&i===0){
          if(serie===500||serie===550){
            puerta.pegatinaBaja=signo===1?'pegatina-suelo-silla-ruedas':'pegatina-cristal-cochecito';
            vincularUso(puerta.pegatinaBaja,puerta.id);
          }else vincularUso('pegatina-pmr-puerta',puerta.id);
        }
        if(i===1){
          puerta.pegatinaPreferente='pegatina-asiento-preferente';
          vincularUso('pegatina-asiento-preferente',puerta.id);
        }
      }
    });
    if (modelo.is_m){
      const acceso=instalar('cabina','puerta-cabina','Puerta exterior de cabina','caja',{
        lado:'izquierdo', posicion:{x:[1120,1870],y:g.half_width,z:[1050,3220]},
        fuente:'Planos_3D_coches/SVG/cad_line/' + modelo.folder + '/alzado_izquierdo.svg', estado:'Contorno SVG'
      });
      vincularUso('manilla-puerta',acceso.id);
      vincularUso('bombin-llave-t',acceso.id);
    }
    modelo.bogie_centers.forEach((x,i) => {
      const l = modelo.bogie_frame_length/2;
      const bogie=instalar('B'+(i+1),'bogie',tipos.bogie,'bogies',{
        apartado:6, posicion:{x:[x-l,x+l],y:0,z:null}, fuente:base+'/bogie_centers/'+i
      });
      bogie.motorizado=letra!=='R';
    });
    coche.exteriores=Object.values(coche.zonas).flat();
    equiparInterior(coche,instalar,montajes,vincularUso);
  }

  for (const serie of [500,550,600]) {
    for (const cantidad of serie === 500 ? [4,5] : [serie === 550 ? 4 : 5]) {
      const semiunidades = [
        { numero:1, coches:cantidad === 5 ? ['M1','N2','R5'] : ['M1','N2'], sentido:1 },
        { numero:2, coches:['N4','M3'], sentido:-1 }
      ];
      const unidad = registrar(unidades,{id:`ut${serie}-${cantidad}`, serie, semiunidades, coches:[], longitud:0});
      for (const semi of semiunidades) for (const numero of semi.coches) {
        const letra = numero[0];
        const id = `ut${serie}-${numero.toLowerCase()}`;
        const modelo = Object.values(datos.cars).find(c => c.car_type === letra &&
          c.series.split('-').includes(String(serie)));
        if (!modelo) throw Error('Falta modelo para ' + id);
        if (!coches.has(id)) {
          const coche = registrar(coches,{id, serie, numero, letra, modelo:modelo.code,
            longitud:modelo.length, zonas:Object.fromEntries(Object.keys(zonas).map(k=>[k,[]]))});
          equipar(coche, modelo);
        }
        const { sentido } = semi;
        const inicio = unidad.longitud + (unidad.coches.length ? g.inter_car_gap : 0);
        unidad.longitud = inicio + modelo.length;
        unidad.coches.push({id, semiunidad:semi.numero, sentido, origenX:sentido === 1 ? inicio : unidad.longitud,
          dotacion:{armario:id+'-arm-esc',...dotacion(numero,cantidad),fuente:guiaInterior+' §5'}});
      }
      unidad.plazas=unidad.coches.reduce((suma,p)=>suma+coches.get(p.id).interior.plazas,0);
    }
  }
  return { objetos, coches, montajes, unidades };
}
import {equiparInterior, zonasInteriores, guiaInterior, dotacion} from './interiores.mjs';
