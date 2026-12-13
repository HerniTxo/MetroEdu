import {montarPerfilTermico} from '../models/termico.js';

const grafito=0x293848, metal=0xc6ced4;

export function frenteArmario({ancho,alto,bisagra,montajes}){
  const frente=document.createElement('div');
  frente.className='armario-bt-caja';
  const izquierda=bisagra==='izquierda';
  frente.style.setProperty('--ancho-armario',228*ancho/alto+'px');
  frente.style.setProperty('--bisagra',izquierda?'left':'right');
  frente.style.setProperty('--tirador-derecha',izquierda?'8px':'auto');
  frente.style.setProperty('--tirador-izquierda',izquierda?'auto':'8px');
  frente.style.setProperty('--giro-puerta',izquierda?'-86deg':'86deg');
  for(const montaje of montajes){
    if(montaje.tipo!=='cuadro') continue;
    const cuadro=document.createElement('div');
    cuadro.className='armario-bt-cuadro';
    cuadro.style.top=100*(1-montaje.altura)+'%';
    for(const fila of montaje.filas) cuadro.append(document.createElement('i'));
    frente.append(cuadro);
  }
  const puerta=document.createElement('div');
  puerta.className='armario-bt-puerta';
  frente.append(puerta);
  return frente;
}

function montarCuadro(caja,ancho,fondo,{filas,altura},alto){
  const base=(altura-.5)*alto;
  const paso=175;
  const unidad=ancho/Math.max(...filas.map(fila=>fila.reduce((s,[,,polos])=>s+2*polos+1,0)));
  caja(0x8795a1,0,base,-fondo+115,ancho+18,575,18);
  filas.forEach((fila,i)=>{
    const y=base+((filas.length-1)/2-i)*paso;
    let borde=-ancho/2;
    caja(grafito,0,y,-fondo+101,ancho,106,10);
    for(const [,,polos,cartel] of fila){
      const hueco=(2*polos+1)*unidad, cuerpo=2*polos*unidad;
      const centro=borde+hueco/2;
      montarPerfilTermico(caja,centro,y,-fondo+89,cuerpo);
      for(const desplazamiento of [-65,65])
        caja(0x151518,centro,y+desplazamiento,-fondo+103,hueco-1,18,8);
      if(cartel) caja(0xa70726,centro,y+93,-fondo+101,hueco-1,21,8);
      borde+=hueco;
    }
  });
}

export function montarArmario({T,raiz,caja},color,{ancho,alto,fondo,bisagra,montajes,frente,chaflan=0},tapa){
  if(frente==='E1') raiz.rotation.y=Math.PI/2;
  const x=ancho/2,z=fondo/2;
  caja(color,0,0,z-9,ancho,alto,18);
  for(const signo of [-1,1]){
    const recorte=signo<0?chaflan:0;
    caja(color,signo*(x-9),0,recorte/2,18,alto,fondo-recorte);
    if(chaflan) tapa([[-x,-z+chaflan],[-x+chaflan,-z],[x,-z],[x,z],[-x,z]],18,signo*(alto/2-9));
    else caja(color,0,signo*(alto/2-9),0,ancho,18,fondo);
  }
  if(chaflan) caja(color,-x+chaflan/2+7,0,-z+chaflan/2+7,Math.SQRT2*chaflan,alto,18).rotation.y=Math.PI/4;
  for(const montaje of montajes){
    if(montaje.tipo==='cuadro') montarCuadro(caja,ancho-68,z,montaje,alto);
  }
  const lado=bisagra==='izquierda'?1:-1;
  const pivote=new T.Group();
  pivote.name='puerta-armario';
  pivote.userData.anguloAbierto=-lado*Math.PI*.56;
  const anchoPuerta=ancho-chaflan;
  pivote.position.set((chaflan/2+lado*(anchoPuerta/2-18))/1000,0,-z/1000);
  pivote.add(caja(color,lado*(18-anchoPuerta/2),0,0,anchoPuerta-36,alto-34,18));
  pivote.add(caja(metal,lado*(82-anchoPuerta),0,-21,22,190,28));
  raiz.add(pivote);
}
