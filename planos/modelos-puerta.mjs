import {indexarComponentes} from '../motor/componentes.mjs';

export const plataCarroceria=0xd4d8dd;

const faiveley = Object.freeze({tipo:'puerta-faiveley',proveedor:'Faiveley', hoja:'derecha', series:'500–550'});
const ife = Object.freeze({tipo:'puerta-ife',proveedor:'IFE', hoja:'izquierda', series:'600'});

export function modeloPuerta(serie){
  return serie===600 ? ife : faiveley;
}

// Desplazamiento visual local. El progreso absoluto permite interrumpir y rebobinar.
export function accionesPuerta(raiz,actualizar=()=>{}){
  const componentes=indexarComponentes(raiz);
  const moviles=[];
  const distancia=Math.abs(componentes.get('hoja-a')?.position.x??0)*2;
  for(const [id,nodo] of componentes){
    if(!/^hoja-[ab](\/|$)/.test(id)&&id!=='pulsador')continue;
    const x=nodo.position.x;
    moviles.push({nodo,x,delta:Math.sign(x)*distancia});
  }
  const teclas=[];
  for(const cara of ['exterior','interior']){
    const tecla=componentes.get('pulsador/'+cara+'/tecla');
    if(tecla)teclas.push({cara,tecla,z:tecla.position.z});
  }
  let estado={apertura:0,pulsacion:0,cara:'exterior'};
  function aplicar({apertura=estado.apertura,pulsacion=estado.pulsacion,cara=estado.cara}){
    if(!Number.isFinite(apertura)||!Number.isFinite(pulsacion)||!['interior','exterior'].includes(cara))
      throw Error('Estado de puerta inválido');
    apertura=Math.max(0,Math.min(1,apertura));
    pulsacion=Math.max(0,Math.min(1,pulsacion));
    if(estado.apertura===apertura&&estado.pulsacion===pulsacion&&estado.cara===cara)return;
    for(const {nodo,x,delta} of moviles)nodo.position.x=x+delta*apertura;
    for(const t of teclas){
      const recorrido=t.cara==='exterior'?-.004:.004;
      t.tecla.position.z=t.z+(t.cara===cara?recorrido*pulsacion:0);
    }
    estado={apertura,pulsacion,cara};
    actualizar();
  }
  return {
    componentes,aplicar,
    get estado(){return {...estado}},
    abrir:apertura=>aplicar({apertura}),
    pulsar:(cara,pulsacion)=>aplicar({cara,pulsacion})
  };
}
