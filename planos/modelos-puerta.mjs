import {indexarComponentes} from '../motor/componentes.mjs';

export const plataCarroceria=0xd4d8dd;
export const tipoPuertaViajeros='puerta-viajeros';
export const posicionPulsador={x:115,z:2050};
export const caraExteriorPuerta=2;
export const colorInteriorPuerta=0xe7e6df;

export function controlarPulsador(raiz,actualizar=()=>{}){
  const componentes=indexarComponentes(raiz);
  const teclas=['exterior','interior'].map(cara=>{
    const tecla=componentes.get('pulsador/'+cara+'/tecla');
    return {cara,tecla,z:tecla.position.z};
  });
  const pulsaciones={exterior:0,interior:0};
  return (cara,progreso)=>{
    if(!Object.hasOwn(pulsaciones,cara)||!Number.isFinite(progreso))
      throw Error('Pulsación inválida');
    const valor=Math.max(0,Math.min(1,progreso));
    if(pulsaciones[cara]===valor)return;
    const {tecla,z}=teclas.find(t=>t.cara===cara);
    pulsaciones[cara]=valor;
    tecla.position.z=z+(cara==='exterior'?-.004:.004)*valor;
    actualizar();
  };
}

export function controlarApertura(raiz,actualizar=()=>{}){
  const componentes=indexarComponentes(raiz);
  const moviles=[];
  for(const [componente,nodo] of componentes){
    const hojaA=componente.startsWith('hoja-a/');
    const hojaB=componente.startsWith('hoja-b/')||componente==='pulsador';
    if(hojaA||hojaB)moviles.push({nodo,x:nodo.position.x,z:nodo.position.z,sentido:hojaA?-1:1});
  }
  const suavizar=t=>{
    const f=Math.max(0,Math.min(1,t));
    return f*f*(3-2*f);
  };
  return progreso=>{
    const salida=.18*suavizar(progreso/.32);
    const recorrido=.6*suavizar((progreso-.32)/.68);
    for(const {nodo,x,z,sentido} of moviles){
      nodo.position.x=x+sentido*recorrido;
      nodo.position.z=z+salida;
    }
    actualizar();
  };
}
