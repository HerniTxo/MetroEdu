import {modelo as tiradorEmergencia} from '../models/tirador-emergencia.js';
import {modelo as desbloqueoPuertas} from '../models/desbloqueo-puertas.js';
import {moduloInteriorPuerta} from './modelos-puerta.mjs';

// Milímetros relativos al centro del montaje. +Z local mira hacia el exterior.
export function construirSalon({T,m,a,raiz,pegatina,registrarRecurso}){
  const esTirador=m.objeto==='tirador-emergencia'||m.objeto==='tirador-emergencia-600';
  const esDesbloqueo=m.objeto==='desbloqueo-puertas'||m.objeto==='desbloqueo-puertas-600';
  if(!esTirador&&!esDesbloqueo)return;

  const serie600=m.serie===600;
  const fondoModelo=esTirador?54:52;
  const altoModelo=esTirador?420:400;
  const escala=(a.alto/1000)/altoModelo;
  const superficieZ=a.ancho/2000;

  const pieza=esTirador
    ?tiradorEmergencia(T,{tapaAbierta:false,accionado:false,varianteTirador:serie600?'600':'500',simple:true})
    :desbloqueoPuertas(T,{
      tapaAbierta:false,bombinActivo:false,palancaActiva:false,
      numeroCoche:m.numeroCoche,numeroPuerta:m.numeroPuerta,varianteDesbloqueo:serie600?'600':'500',simple:true
    });
  pieza.rotation.y=Math.PI;
  pieza.scale.setScalar(escala);
  pieza.position.set(0,0,superficieZ+moduloInteriorPuerta.empotradoPanel/1000-fondoModelo*escala);
  raiz.add(pieza);
  registrarRecurso?.(pieza);

  if(esDesbloqueo){
    const anchoPeg=.152, altoPeg=anchoPeg/1.7;
    const mesh=pegatina({
      imagen:serie600?'desbloqueo-puertas-600.webp':'desbloqueo-puertas.webp',
      ancho:anchoPeg,alto:altoPeg,transp:true
    });
    mesh.rotation.y=Math.PI;
    const offsetY=(a.alto/2000)+.014+altoPeg/2;
    mesh.position.set(0,serie600?-offsetY:offsetY,superficieZ-.0015);
    raiz.add(mesh);
  }
}
