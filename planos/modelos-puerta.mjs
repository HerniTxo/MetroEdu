import {indexarComponentes} from '../motor/componentes.mjs';

const faiveley = Object.freeze({tipo:'puerta-faiveley',proveedor:'Faiveley', hoja:'derecha', series:'500–550'});
const ife = Object.freeze({tipo:'puerta-ife',proveedor:'IFE', hoja:'izquierda', series:'600'});

export function modeloPuerta(serie){
  return serie===600 ? ife : faiveley;
}

// Desplazamiento visual local. El progreso absoluto permite interrumpir y rebobinar.
export function accionesPuerta(raiz){
  const componentes=indexarComponentes(raiz);
  const teclas=[];
  for(const cara of ['exterior','interior']){
    const tecla=componentes.get('pulsador/'+cara+'/tecla');
    if(tecla)teclas.push({cara,tecla,z:tecla.position.z});
  }
  return {
    componentes,
    pulsar(cara,progreso){
      const fraccion=Math.max(0,Math.min(1,progreso));
      for(const t of teclas){
        const recorrido=t.cara==='exterior'?-.004:.004;
        t.tecla.position.z=t.z+(t.cara===cara?recorrido*fraccion:0);
      }
    }
  };
}
