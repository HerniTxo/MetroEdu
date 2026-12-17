import {modeloPuerta} from '../planos/modelos-puerta.mjs';
import datos from '../datos/interiores.mjs';
import {
  filasCuadroBT, fotosCuadroBT, filasCuadroBTM, fotosCuadroBTM,
  filasCuadroBTN600, fotosCuadroBTN600, fichasCuadroBTN600,
  filasCuadroBTM600, fotosCuadroBTM600, fichasCuadroBTM600, grupoIndicacionCabina600
} from './cuadro-bt-datos.mjs';

export const zonasInteriores={
  cabina:'Cabina', salon:'Salón y PMR', paredes:'Paredes y puertas', armarios:'Armarios interiores'
};
export const guiaInterior='Planos_Interiores_3D/README_Equipamiento_Interior.md';
const base='Planos_Interiores_3D/cotas_interiores_maestras.json#/cars/';
const g=datos.interior_envelope;
const lados=['izquierdo','derecho'];
const nombres={
  cab_bt:'Armario BT',cab_aux:'Armario auxiliar',cab_aa:'Armario de climatización de viajeros',
  cab_esc:'Armario de dotación'
};

export function equiparInterior(coche,instalar,montajes){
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
    const serie600=coche.serie===600;
    if(tipo==='cab_bt' && ['M','N'].includes(coche.letra)){
      const cabina=coche.letra==='M';
      const filas=cabina?(serie600?filasCuadroBTM600:filasCuadroBTM):(serie600?filasCuadroBTN600:filasCuadroBT);
      const fotos=cabina?(serie600?fotosCuadroBTM600:fotosCuadroBTM):(serie600?fotosCuadroBTN600:fotosCuadroBT);
      const fichas=serie600?(cabina?fichasCuadroBTM600:fichasCuadroBTN600):{};
      const codigos=filas.flat().map(([codigo])=>codigo);
      const cuadro=instalar('cuadro-termicos','cuadro-termicos-bt','Cuadro de térmicos','armarios',{
        padre:armario, lado:armario.lado, fuente:fotos.join(' · '),
        estado:cabina || serie600?'Altura aproximada':'A media altura', apartado:4
      });
      cuadro.fotos=fotos;
      armario.cuadroBT=cuadro.id;
      let orden=0;
      cuadro.filas=filas.map((fila,i)=>fila.map(([codigo,rotulo,polos,cartel])=>{
        orden++;
        const repetido=codigos.indexOf(codigo)!==codigos.lastIndexOf(codigo);
        const ficha=fichas[codigo];
        const termico=instalar(codigo,'termico-bt','Térmico modular','armarios',{
          padre:cuadro, lado:armario.lado, fuente:fotos[serie600 || i<2?0:1],
          detalle:rotulo, estado:serie600?'Según esquema':'Rótulos según fotografía', apartado:4,
          claveMontaje:repetido?codigo+'-'+orden:codigo
        });
        if(serie600&&!cabina&&orden===17){
          termico.estado='Referencia corregida';
          termico.fuente+=' · Corrección confirmada por el responsable de MetroEdu, 14/12/2026';
        }
        termico.polos=polos;
        termico.nombresAlternativos=ficha?.nombresAlternativos ?? [];
        termico.funciones=ficha?.funciones ?? [];
        termico.conexiones=[];
        if(ficha?.observaciones) termico.observaciones=ficha.observaciones;
        if(serie600) termico.orden=orden;
        if(cartel) termico.cartel=cartel;
        return termico.id;
      }));
      if(cabina && serie600)
        cuadro.grupoIndicacion=grupoIndicacionCabina600.map(codigo=>cuadro.id+'-'+codigo.toLowerCase());
    }
  });
  if(modelo.is_m){
    const tabique=g.cab_bulkhead_outer_x;
    const mitad=g.cab_corridor_width/2;
    const sistema=coche.serie===600?'IHM COSMOS':'IRIS/TMS';
    const pupitre=agregar('pupitre','pupitre-'+coche.serie,'Pupitre '+sistema,'cabina',
      {x:[460,1090],y:[-pared,pared],z:[suelo,1980]},4);
    pupitre.fuente='Planos_Interiores_3D/SVG_Interior/color_funcional/'+modelo.folder+'/interior_planta_suelo.svg#cabinets_cab';
    pupitre.perfil=[[620,-1300],[500,-900],[460,0],[500,900],[620,1300],[1090,1300],
      [1090,460],[940,380],[940,-440],[1090,-520],[1090,-1300]];
    pupitre.paneles=coche.serie===600?[[640,-680,220,340],[620,160,240,360]]:[[640,-660,210,320],[620,140,240,340]];
    pupitre.paneles.push([690,-1140,240,320]);
    agregar('butaca','butaca','Butaca de conducción','cabina',
      {x:[1240,1660],y:[-250,250],z:[suelo,2220]},4);
    agregar('tabique','tabique','Tabique de cabina','cabina',
      {x:tabique,y:[-pared,pared],z:[suelo,3350]},4);
    agregar('paso','paso','Puerta de comunicación con el salón','cabina',
      {x:[tabique-48,tabique],y:[-mitad,mitad],z:[suelo,2950]},4,
      {fuente:pupitre.fuente.replace('planta_suelo.svg#cabinets_cab','secciones_transversales.svg#shell_walls_windows')});
    coche.interior.accesoExterior=coche.id+'-cabina';
    coche.interior.zonaPMR=modelo.pmr_zone;
  }

  const borde=g.aisle_between_seats/2;
  modelo.tertulias.forEach(([a,b],i)=>{
    for(const lado of lados){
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
      }
    }
  });
  for(const campo of ['unlock_panels','alarms']){
    const alarma=campo==='alarms';
    modelo[campo].forEach(([x,side,codigo,detalle],i)=>{
      const izq=side==='left', fondo=alarma?80:70;
      const y=izq?[pared-fondo,pared]:[-pared,-pared+fondo];
      const puerta=alarma?(modelo.is_m?[2,3,6]:[1,4,5])[i]:Number(codigo.at(-1));
      const equipo=agregar(codigo,alarma?'interfono':'desbloqueo',
        alarma?'Tirador de alarma e interfono':'Panel de desbloqueo interior','paredes',
        {x:[x-75,x+75],y,z:alarma?[1980,2280]:[2240,2500]},5,
        {lado:izq?'izquierdo':'derecho',detalle,fuente:fuente+'/'+campo+'/'+i});
      equipo.puerta=coche.id+'-p'+puerta;
    });
  }
  modelo.doors_x.forEach((x,i)=>{
    for(const [j,lado] of lados.entries()){
      const puerta='p'+(2*i+j+1);
      // En P1 el viajero mira hacia +Y y su derecha apunta a E1.
      const derecha=modeloPuerta(coche.serie).hoja==='derecha';
      const signo=(j?1:-1)*(derecha?1:-1);
      const boton=agregar('apertura-'+puerta+(signo<0?'-e1':'-e2'),'apertura',
        'Pulsador de apertura de viajeros','paredes',{x:x+signo*100,y:j?-pared:pared,z:1750},5,
        {lado,estado:'Misma hoja y altura confirmadas · separación de la junta estimada'});
      boton.puerta=coche.id+'-'+puerta;
      montajes.get(boton.puerta).pulsador=boton.id;
      boton.hoja=derecha?'derecha':'izquierda';
      boton.exterior={z:boton.posicion.z,fuente:'Alzado exterior · details'};
      boton.simboloAlzado={x,z:2050,original:true};
    }
  });
}

export function dotacion(numero,cantidad){
  if(numero.startsWith('M')) return 'Escalera amarilla con barandilla';
  if(numero==='R5' || (numero==='N2' && cantidad===4)) return 'Plataforma de traspaso entre unidades';
  return 'Escalera negra sin barandilla';
}
