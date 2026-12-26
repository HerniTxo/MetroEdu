import {indexarComponentes} from '../motor/componentes.mjs';

export const plataCarroceria=0xd4d8dd;
export const tipoPuertaViajeros='puerta-viajeros';
export const posicionPulsador={x:115,z:2050};
export const caraExteriorPuerta=2;
export const colorInteriorPuerta=0xe7e6df;
export const colorZocaloInterior=0x374855;

// Dimensiones en milímetros del módulo metálico interior común a todas las series.
export const moduloInteriorPuerta={
  semianchoVano:600,
  anchoPilar:280,
  fondo:240,
  suelo:1050,
  altoVanoInterior:3010,
  baseCapota:3095,
  techoCapota:3470,
  vueloCapotaArriba:50,
  centroPanelLateral:774,
  anchoPanelLateral:168,
  altoDesbloqueo:240,
  altoTirador:252,
  zBasePanelLateral:2410,
  empotradoPanel:16,
  zonaTrampillaInterior:{lado:-1,zMin:1080,zMax:1520,fondoMin:20,fondoMax:220}
};

export function controlarCapota(raiz,actualizar=()=>{}){
  const capota=indexarComponentes(raiz).get('capota')??raiz.getObjectByName('capota-puerta');
  const angulo=capota?.userData.anguloAbierto??1.15;
  const suavizar=t=>{
    const f=Math.max(0,Math.min(1,t));
    return f*f*(3-2*f);
  };
  return progreso=>{
    if(capota)capota.rotation.x=angulo*suavizar(progreso);
    actualizar();
  };
}

export function controlarPulsador(raiz,actualizar=()=>{}){
  const componentes=indexarComponentes(raiz);
  const teclas=['exterior','interior'].map(cara=>{
    const tecla=componentes.get('pulsador/'+cara+'/tecla');
    const movil=tecla.userData.grupo??tecla;
    return {cara,tecla,movil,z:movil.position.z};
  });
  const pulsaciones={exterior:0,interior:0};
  return (cara,progreso)=>{
    if(!Object.hasOwn(pulsaciones,cara)||!Number.isFinite(progreso))
      throw Error('Pulsación inválida');
    const valor=Math.max(0,Math.min(1,progreso));
    if(pulsaciones[cara]===valor)return;
    const {tecla,movil,z}=teclas.find(t=>t.cara===cara);
    pulsaciones[cara]=valor;
    const sentido=tecla.userData.sentidoPulsacion??(cara==='exterior'?-1:1);
    const recorrido=tecla.userData.recorridoPulsacion??.004;
    movil.position.z=z+sentido*recorrido*valor;
    tecla.userData.iluminar?.(valor);
    actualizar();
  };
}

export function controlarApertura(raiz,actualizar=()=>{}){
  const componentes=indexarComponentes(raiz);
  const moviles=[];
  for(const [componente,nodo] of componentes){
    const botonDerecha=componente==='pulsador'&&nodo.userData.hoja==='derecha';
    const hojaA=componente.startsWith('hoja-a/')||botonDerecha;
    const hojaB=componente.startsWith('hoja-b/')||(componente==='pulsador'&&!botonDerecha);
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
