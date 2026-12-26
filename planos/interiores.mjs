import {posicionPulsador,moduloInteriorPuerta} from './modelos-puerta.mjs';
import datos from '../datos/interiores.mjs';
import {cotasPupitre,idPupitre} from '../models/pupitre-ut500.js';
import {
  configuracionesBT, fichasCuadroBTN600, fichasCuadroBTM600, grupoIndicacionCabina600
} from './cuadro-bt-datos.mjs';

export const zonasInteriores={
  cabina:'Cabina', salon:'Salón y PMR', paredes:'Paredes y puertas', armarios:'Armarios interiores'
};
export const guiaInterior='Planos_Interiores_3D/README_Equipamiento_Interior.md';
const base='Planos_Interiores_3D/cotas_interiores_maestras.json#/cars/';
const g=datos.interior_envelope;
const lados=['izquierdo','derecho'];
// Primer grupo junto a P4 en la primera semiunidad y junto a P3 en la segunda.
// Los números de grupo siguen el sentido local E1–E2 de cada coche.
const gruposReservados={
  M1:[2,'derecho'], N2:[3,'derecho'], R5:[3,'derecho'],
  M3:[2,'izquierdo'], N4:[3,'izquierdo']
};
const nombres={
  cab_bt:'Armario BT',cab_aux:'Armario auxiliar',cab_aa:'Armario de climatización de viajeros',
  cab_esc:'Armario de dotación'
};
const frontalPasarela={
  pegatinaArmario:'pegatina-armario-pasarela',
  tapaExtintor:'tapa-extintor-abc'
};

export function equiparInterior(coche,instalar,montajes,vincularUso=()=>{}){
  const modelo=datos.cars[coche.modelo];
  if(modelo.length!==coche.longitud) throw Error('Longitud interior incompatible en '+coche.id);
  const fuente=base+coche.modelo;
  const suelo=g.floor_z;
  const pared=g.interior_wall_half_width_y;
  coche.interior={plazas:modelo.seat_count_fixed,carpeta:modelo.folder,
    vistas:datos.png_calibration_interior[coche.modelo],sentidoYPlanta:1};

  function agregar(codigo,tipo,nombre,zona,posicion,apartado,opciones={}){
    const m=instalar(codigo,'interior-'+tipo,nombre,zona,{
      posicion,apartado,fuente:guiaInterior+' §'+apartado,estado:'Según plano interior',...opciones
    });
    m.modelo3d=true;
    return m;
  }
  modelo.cabinets.forEach(([a,b,c,d,tipo,codigo,detalle,chaflan],i)=>{
    const haciaE1=a<coche.longitud/2;
    const frontal=coche.letra==='M' && haciaE1;
    const tieneVariante=tipo==='cab_bt' || tipo==='cab_aux';
    const variante=tieneVariante && !frontal?tipo+'-coche':tipo;
    const nombre=tieneVariante?nombres[tipo]+(frontal?' de cabina':' de coche'):nombres[tipo];
    const armario=agregar(codigo,variante,nombre,'armarios',
      {x:[a,b],y:[c,d],z:[suelo,g.cabinet_top_z]},4,{
        fuente:fuente+'/cabinets/'+i,detalle,lado:c>0?'izquierdo':'derecho'
      });
    armario.extremo=haciaE1?'E1':'E2';
    armario.chaflan=chaflan?160:0;
    armario.armarioModular={
      ancho:frontal?d-c:b-a,alto:g.cabinet_top_z-suelo,fondo:frontal?b-a:d-c,
      frente:frontal?'E1':undefined,
      desplazamientoX:frontal?0:haciaE1?100:-100,
      tipo,
      bisagra:tipo==='cab_bt' || tipo==='cab_esc'?'derecha':'izquierda',
      plegable:frontal && tipo==='cab_aux',
      chaflan:armario.chaflan
    };
    if(tipo==='cab_esc'){
      if(coche.letra==='M')armario.pegatinaArmario='pegatina-armario-escalera-con-apoyo';
      if(coche.numero==='N2'||coche.numero==='N4')armario.pegatinaArmario='pegatina-armario-escalera-simple';
      const pasarela=coche.serie===500&&coche.numero==='R5';
      if(pasarela){
        Object.assign(armario,frontalPasarela);
        vincularUso(armario.pegatinaArmario,armario.id);
      }
      if(coche.serie===500||coche.serie===550){
        if(coche.letra==='M')armario.tapaExtintor='tapa-extintor-fuegos-electricos';
        if(coche.letra==='N')armario.tapaExtintor='tapa-extintor-abc';
        if(armario.tapaExtintor)vincularUso(armario.tapaExtintor,armario.id);
      }
    }
    const serie600=coche.serie===600;
    const config=configuracionesBT[coche.serie]?.[coche.letra];
    if(tipo==='cab_bt' && config){
      const cabina=coche.letra==='M';
      const {filas,codigoArriba,referencia}=config;
      const fuente='Transcripción del cuadro '+referencia;
      const fichas=serie600?{M:fichasCuadroBTM600,N:fichasCuadroBTN600}[coche.letra]:undefined;
      const codigos=filas.flat().map(([,superior,inferior])=>codigoArriba?superior:inferior);
      const cuadro=instalar('cuadro-termicos','cuadro-termicos-bt','Cuadro de térmicos','armarios',{
        padre:armario, lado:armario.lado, fuente,
        estado:cabina || serie600?'Altura aproximada':'A media altura', apartado:4
      });
      armario.cuadroBT=cuadro.id;
      let orden=0;
      cuadro.filas=filas.map((fila,i)=>fila.map(([polos,superior,inferior,cartel],j)=>{
        const codigo=codigos[orden];
        orden++;
        const rotulo=fichas?.[codigo]?.descripcion ?? (codigoArriba?inferior:superior).replaceAll('\n',' ');
        const repetido=codigos.indexOf(codigo)!==codigos.lastIndexOf(codigo);
        const ficha=fichas?.[codigo];
        const termico=instalar(codigo || 'Sin rótulo','termico-bt','Térmico modular','armarios',{
          idObjeto:'termico-modular',
          padre:cuadro, lado:armario.lado, fuente,
          detalle:rotulo, estado:'Según transcripción', apartado:4,
          claveMontaje:codigo?(repetido?codigo+'-'+orden:codigo):'sin-rotulo-'+(i+1)+'-'+(j+1)
        });
        termico.polos=polos;
        termico.placaSuperior=superior;
        termico.placaInferior=inferior;
        termico.nombresAlternativos=ficha?.nombresAlternativos ?? [];
        termico.funciones=ficha?.funciones ?? [];
        termico.conexiones=[];
        if(ficha?.observaciones) termico.observaciones=ficha.observaciones;
        if(serie600) termico.orden=orden;
        if(cartel){
          termico.cartel=cartel.replaceAll('\n',' ');
          termico.placaRoja=cartel;
        }
        return termico.id;
      }));
      if(cabina && serie600){
        cuadro.grupoIndicacion=grupoIndicacionCabina600.map(codigo=>cuadro.id+'-'+codigo.toLowerCase());
        cuadro.accesoriosBT=true;
      }
    }
  });
  if(modelo.is_m){
    const tabique=g.cab_bulkhead_outer_x;
    const mitad=g.cab_corridor_width/2;
    const adaptado=coche.serie===500;
    const pupitre=agregar('pupitre','pupitre','Pupitre de cabina','cabina',
      adaptado?cotasPupitre(suelo):{x:[460,1090],y:[-pared,pared],z:[suelo,1980]},4,
      adaptado?{idObjeto:idPupitre,lado:'E2',estado:'Distribución según fotografías, cotas aproximadas'}:{});
    pupitre.fuente='Planos_Interiores_3D/SVG_Interior/color_funcional/'+modelo.folder+'/interior_planta_suelo.svg#cabinets_cab';
    if(!adaptado){
      pupitre.perfil=[[620,-1300],[500,-900],[460,0],[500,900],[620,1300],[1090,1300],
        [1090,460],[940,380],[940,-440],[1090,-520],[1090,-1300]];
      pupitre.paneles=[[640,-660,210,320],[620,140,240,340],[690,-1140,240,320]];
    }
    agregar('butaca','butaca','Butaca de conducción','cabina',
      {x:[1240,1660],y:[-250,250],z:[suelo,2220]},4);
    agregar('tabique','tabique','Tabique de cabina','cabina',
      {x:tabique,y:[-pared,pared],z:[suelo,3350]},4);
    const paso=agregar('paso','paso','Puerta de comunicación con el salón','cabina',
      {x:[tabique-48,tabique],y:[-mitad,mitad],z:[suelo,2950]},4,
      {fuente:pupitre.fuente.replace('planta_suelo.svg#cabinets_cab','secciones_transversales.svg#shell_walls_windows')});
    for(const idUso of ['manilla-puerta','bombin-llave-t','pegatina-prohibido-paso','pegatina-prohibiciones-salon','pegatina-utzi-atea-libre']){
      vincularUso(idUso,paso.id);
    }
    coche.interior.accesoExterior=coche.id+'-cabina';
    coche.interior.zonaPMR=modelo.pmr_zone;
  }

  const borde=g.aisle_between_seats/2;
  const [numeroReservado,ladoReservado]=gruposReservados[coche.numero]??[];
  modelo.tertulias.forEach(([a,b],i)=>{
    for(const lado of lados){
      const reservado=i+1===numeroReservado&&lado===ladoReservado;
      if(reservado)coche.interior.cristalAsientosReservados={x:(a+b)/2,lado};
      const izq=lado==='izquierdo';
      const y=izq?[borde,borde+g.seat_bench_width]:[-borde-g.seat_bench_width,-borde];
      for(const sentido of [1,-1]){
        const x=sentido===1?[a,a+g.seat_bench_depth]:[b-g.seat_bench_depth,b];
        const extremo=sentido===1?'e1':'e2';
        const costado=izq?'izq':'der';
        // Conserva los identificadores de montaje usados por enlaces y comentarios.
        const claveMontaje='tertulia-'+(i+1)+'-'+costado+'-banco-'+extremo;
        const asiento=agregar('asiento-doble-'+(i+1)+'-'+costado+'-'+extremo,'asiento-doble','Asiento doble',
          'salon',{x,y,z:[suelo,g.seat_back_top_z]},3,{claveMontaje,lado,fuente:fuente+'/tertulias/'+i});
        asiento.sentido=sentido;
        asiento.plazas=2;
        asiento.alturaAsiento=g.seat_cushion_z;
        if(reservado)asiento.reservado=true;
      }
    }
  });
  const serie600=coche.serie===600;
  const numeroCoche=Number(coche.numero.slice(1));
  const paredModulo=pared-moduloInteriorPuerta.fondo;
  for(const campo of ['unlock_panels','alarms']){
    const alarma=campo==='alarms';
    modelo[campo].forEach(([x,side,codigo,detalle],i)=>{
      const izq=side==='left', fondo=20;
      const puerta=alarma?(modelo.is_m?[2,3,6]:[1,4,5])[i]:Number(codigo.at(-1));
      const doorX=modelo.doors_x[Math.floor((puerta-1)/2)];
      const signoX=Math.sign(x-doorX)||1;
      const xPanel=doorX+signoX*moduloInteriorPuerta.centroPanelLateral;
      const semiAncho=moduloInteriorPuerta.anchoPanelLateral/2;
      const altoPanel=alarma?moduloInteriorPuerta.altoTirador:moduloInteriorPuerta.altoDesbloqueo;
      const y=izq?[paredModulo-fondo,paredModulo]:[-paredModulo,-paredModulo+fondo];
      const idObjeto=alarma
        ?(serie600?'tirador-emergencia-600':'tirador-emergencia')
        :(serie600?'desbloqueo-puertas-600':'desbloqueo-puertas');
      const equipo=agregar(codigo,alarma?'interfono':'desbloqueo',
        alarma?'Tirador de alarma e interfono':'Panel de desbloqueo interior','paredes',
        {x:[xPanel-semiAncho,xPanel+semiAncho],y,z:[moduloInteriorPuerta.zBasePanelLateral,moduloInteriorPuerta.zBasePanelLateral+altoPanel]},5,
        {lado:izq?'izquierdo':'derecho',detalle,fuente:fuente+'/'+campo+'/'+i,idObjeto});
      equipo.puerta=coche.id+'-p'+puerta;
      if(!alarma){
        equipo.numeroCoche=numeroCoche;
        equipo.numeroPuerta=puerta;
        vincularUso(serie600?'pegatina-desbloqueo-puertas-600':'pegatina-desbloqueo-puertas',equipo.id);
      }
    });
  }
  modelo.doors_x.forEach((x,i)=>{
    for(const [j,lado] of lados.entries()){
      const puerta='p'+(2*i+j+1);
      const serie600=coche.serie===600;
      // El sufijo histórico conserva enlaces y notas de las instalaciones.
      const extremo=(j===0)===serie600?'-e2':'-e1';
      const dx=serie600?posicionPulsador.x:-49;
      const boton=agregar('apertura-'+puerta+extremo,'apertura',
        serie600?'Pulsador de puerta (600)':'Pulsador de puerta (500/550)','paredes',
        {x:x+(j?-1:1)*dx,y:j?-pared:pared,z:serie600?posicionPulsador.z:2135},5,
        {lado,estado:'Geometría aproximada a partir de fotografías',idObjeto:serie600?'pulsador-puerta':'pulsador-puerta-500'});
      boton.puerta=coche.id+'-'+puerta;
      montajes.get(boton.puerta).pulsador=boton.id;
      boton.hoja=serie600?'izquierda':'derecha';
      boton.simboloAlzado={x,z:2050,original:true};
    }
  });
}

export function dotacion(numero,cantidad){
  if(numero.startsWith('M')) return {nombre:'Escalera amarilla con barandilla'};
  if(numero==='N2'&&cantidad===4){
    return {nombre:'Plataforma de traspaso entre unidades',frontal:frontalPasarela};
  }
  return {nombre:numero==='R5'?'Plataforma de traspaso entre unidades':'Escalera negra sin barandilla'};
}
