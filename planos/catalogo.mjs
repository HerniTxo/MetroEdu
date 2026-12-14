import {modeloPuerta} from '../planos/modelos-puerta.mjs';
import {funciones} from './funciones.mjs';

// Coordenadas locales en mm. X parte de E1. Y positivo a la izquierda. Z desde el carril.
const guia = 'Planos_3D_coches/README_Guia_Tecnica_y_Modelado_3D.md';
const cotas = 'Planos_3D_coches/cotas_maestras.json';
const clave = texto => texto.toLowerCase().replaceAll('/', '-').replaceAll('_', '-');

export const zonas = {
  ...zonasInteriores,
  caja: 'Carrocería y puertas', cubierta: 'Cubierta', bajos: 'Bajo bastidor',
  bogies: 'Bogies y rodadura', uniones: 'Enganches y uniones'
};

const tipos = {
  cab_ac_louver: 'Toma de climatización de cabina', smooth_shroud: 'Carenado liso',
  rear_cap: 'Carenado extremo', hvac_550: 'Climatización MERAK', hvac_600: 'Climatización de viajeros',
  panto_bay_abb: 'Pantógrafo ABB', panto_bay_schunk: 'Pantógrafo Schunk',
  uhf_antenna: 'Antena UHF Tren-Tierra', resistor_600: 'Resistencia de freno KLK',
  aux_panel: 'Panel auxiliar frontal', resistor_uf: 'Resistencias de freno ABB',
  inductor: 'Inductancias de filtro', cau_beacon: 'Antena de baliza CAU',
  breaker: 'Cofre de disyuntores', switchgear: 'Cofre de seccionadores',
  battery: 'Caja de baterías', motor_b1: 'Bogie motor de cabina',
  motor_std: 'Bogie motor estándar', trailer_r: 'Bogie remolque'
};

function variante(tipo, ref, serie, letra) {
  if (tipo === 'inverter') return ['traccion-' + serie, {
    500: 'Ondulador Bombardier GTO · ALG', 550: 'Convertidor Bombardier IGBT · DCU',
    600: 'Convertidor CAF IGBT'
  }[serie]];
  if (tipo === 'brake_block') return ['bloque-' + letra.toLowerCase(), 'Bloque de freno ' + letra];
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
    ...ficha, categoria: 'Mandos e instrumentación', fuente: 'models/elementos.json', instalaciones: []
  });

  function equipar(coche, modelo) {
    const { id, serie, letra } = coche;
    const base = cotas + '#/cars/' + modelo.code;
    function instalar(codigo, tipo, nombre, zona, opciones = {}) {
      const interior=Object.hasOwn(zonasInteriores,zona);
      const { padre, posicion = null, lado = null, fuente = guia, detalle = '',
        apartado = 3, estado = 'Ubicación parcial', claveMontaje = codigo } = opciones;
      const objeto = 'tren-' + tipo;
      const categoria = zona === 'bajos' ?
        (apartado === 5 ? 'Neumática y freno' : 'Tracción y equipos eléctricos') : zonas[zona];
      if (!objetos.has(objeto)) registrar(objetos, {
        id: objeto, nombre, funcion:funciones[tipo] ?? '', categoria, series: [], instalaciones: [], interior, fuente: interior?guiaInterior:guia, apartado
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

    for (const [zona, lista] of [['cubierta','roof_items'], ['bajos','under_items']]) {
      modelo[lista].forEach((fila, i) => {
        const [x0,x1,y0,y1] = fila;
        const [tipo, ref, detalle] = fila.slice(-3);
        const bajo = zona === 'bajos';
        const apartado = !bajo ? 3 : ['brake_block','aux_panel'].includes(tipo) ? 5 : 4;
        const equipo = instalar(ref, ...variante(tipo, ref, serie, letra), zona, {
          fuente: base + '/' + lista + '/' + i, apartado, detalle,
          posicion: { x:[x0,x1], y:[y0,y1], z:bajo ? fila.slice(4,6) : null },
          estado: bajo ? 'Volumen acotado' : 'Planta acotada'
        });
        function parte(codigo, tipo, nombre, padre = equipo, lado = null) {
          return instalar(codigo, tipo, nombre, zona, { padre, lado, apartado,
            estado:'Sin cotas internas', fuente:guia + ' §' + apartado });
        }
        if (tipo.startsWith('panto_bay')) parte(serie === 600 ? '01F01' : 'pararrayos', 'pararrayos', 'Pararrayos');
        if (tipo !== 'brake_block') return;
        const panel = parte('panel', 'panel-freno-' + letra.toLowerCase(), 'Panel de freno ' + letra, equipo, 'derecho');
        parte('transductores', 'transductores', 'Panel de transductores');
        for (const ref of ['B1','B2']) parte(ref,'llave-cilindros','Llave de anulación de cilindros',panel);
        parte('estacionamiento','llave-estacionamiento','Llave de freno de estacionamiento',panel);
        parte('suspension','llave-suspension','Llave de suspensión',panel);
        if (letra !== 'R') parte('areneros','llave-areneros','Llave de areneros',panel);
        parte('auxiliares','depositos-50','Depósitos auxiliares de 50 L');
        if (letra === 'M') parte('principales','depositos-100','Depósitos principales de 100 L');
        if (letra === 'N') {
          parte('compresor','compresor-' + serie, {
            500:'Motocompresor de pistones Knorr-Bremse', 550:'Motocompresor principal',
            600:'Motocompresor de tornillo'
          }[serie]);
          parte('secador','secador','Secador de aire');
          parte('filtro','filtro','Filtro de aceite');
          parte('retencion','retencion','Válvula de retención');
          parte('NHS','seguridad','Válvula de seguridad');
        }
      });
    }

    modelo.doors_x.forEach((x,i) => {
      for (const signo of [1,-1]) {
        const {proveedor}=modeloPuerta(serie);
        const w = g.passenger_door_width/2;
        instalar('P' + (2*i + (signo === 1 ? 1 : 2)), 'puerta-' + clave(proveedor),
          'Puerta de viajeros ' + proveedor, 'caja', {
            posicion:{ x:[x-w,x+w], y:signo*g.half_width, z:[g.floor_height_z,g.window_top_z] },
            lado:signo === 1 ? 'izquierdo' : 'derecho', fuente:base + '/doors_x/' + i,
            estado:'Contorno SVG', detalle:'Altura nominal de paso ' + g.passenger_door_height + ' mm'
          });
      }
    });
    if (modelo.is_m) instalar('cabina','puerta-cabina','Puerta exterior de cabina','caja',{
      lado:'izquierdo', posicion:{x:[1120,1870],y:g.half_width,z:[1050,3220]},
      fuente:'Planos_3D_coches/SVG/cad_line/' + modelo.folder + '/alzado_izquierdo.svg', estado:'Contorno SVG'
    });
    modelo.bogie_centers.forEach((x,i) => {
      const tipo = modelo.bogie_types[i];
      const l = modelo.bogie_frame_length/2;
      const bogie = instalar('B'+(i+1),clave(tipo),tipos[tipo],'bogies',{
        apartado:6, posicion:{x:[x-l,x+l],y:0,z:null}, fuente:base+'/bogie_centers/'+i
      });
      for (const n of [1,2]) {
        const ejeX = x + (n === 1 ? -1 : 1)*g.bogie_wheelbase/2;
        instalar('eje-'+n,'eje','Eje montado','bogies',{padre:bogie, apartado:6,
          posicion:{x:ejeX,y:0,z:g.wheel_diameter_new/2}, fuente:cotas+'#/shared_geometry', estado:'Centro calculado'});
      }
      const puerta = i === 0 ? 'p2' : 'p5';
      const ancla = montajes.get(id+'-'+puerta);
      instalar('PNA-Z-'+(i+1),'pna-z','Panel auxiliar de zapatas de limpieza','bajos',{
        apartado:5, lado:ancla.lado, fuente:guia+' §5', detalle:'Bajo ' + ancla.codigo,
        posicion:{referencia:ancla.id}
      });
    });
    for (const extremo of ['E1','E2']) {
      const x = extremo === 'E1' ? 0 : modelo.length;
      const frontal = modelo.is_m && extremo === 'E1';
      instalar('enganche-'+extremo,frontal ? 'scharfenberg':'semipermanente',
        frontal ? 'Enganche Scharfenberg':'Enganche semipermanente','uniones',{
          apartado:6, lado:extremo, posicion:{x,y:0,z:g.coupler_z}, fuente:guia+' §6', estado:'Anclaje'
        });
      if (!frontal) instalar('fuelle-'+extremo,'fuelle','Semifuelle de intercomunicación','uniones',{
        apartado:3, lado:extremo, fuente:cotas+'#/shared_geometry', estado:'Volumen acotado',
        posicion:{x: x ? [x,x+g.semi_gangway_depth] : [-g.semi_gangway_depth,0],
          y:[-g.gangway_outer_width/2,g.gangway_outer_width/2], z:[g.gangway_z_min,g.gangway_z_max]}
      });
    }
    coche.exteriores=Object.values(coche.zonas).flat();
    equiparInterior(coche,instalar,montajes);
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
          dotacion:{armario:id+'-arm-esc',nombre:dotacion(numero,cantidad),fuente:guiaInterior+' §5'}});
      }
      unidad.plazas=unidad.coches.reduce((suma,p)=>suma+coches.get(p.id).interior.plazas,0);
    }
  }
  return { objetos, coches, montajes, unidades };
}
import {equiparInterior, zonasInteriores, guiaInterior, dotacion} from './interiores.mjs';
