import {cajaPanel,componente,superficie} from './instrumentacion.mjs';
import {modelo as miniPalanca} from './mini-palanca.js';
import {modelo as miniPulsador} from './mini-pulsador.js';

const ancho=560, alto=390;
const palancaX=198, pulsadorX=342, mandosY=72;

function dibujar(ctx){
  ctx.fillStyle='#eae4d3';
  ctx.fillRect(0,0,ancho,alto);

  // Símbolo rojo de 7 aros (1 central + 6 en hexágono vertical).
  const cx=62, cy=112, radio=8.8, dist=18.5;
  ctx.strokeStyle='#be1e20';
  ctx.lineWidth=3.6;
  const dibujarAro=(x,y)=>{
    ctx.beginPath();
    ctx.arc(x,y,radio,0,Math.PI*2);
    ctx.stroke();
  };
  dibujarAro(cx,cy);
  for(let k=0;k<6;k++){
    const angulo=(-90+k*60)*Math.PI/180;
    dibujarAro(cx+Math.cos(angulo)*dist,cy+Math.sin(angulo)*dist);
  }

  // Pequeño detalle metálico de posicionamiento junto a la base de la palanca.
  ctx.fillStyle='#595a55';
  ctx.beginPath();
  ctx.arc(palancaX-33,mandosY+4,4.2,0,Math.PI*2);
  ctx.fill();
  ctx.fillStyle='#2a2b28';
  ctx.beginPath();
  ctx.arc(palancaX-33,mandosY+4,1.8,0,Math.PI*2);
  ctx.fill();

  // Rótulos verticales (se leen de abajo hacia arriba).
  ctx.fillStyle='#161614';
  ctx.font='bold 18px sans-serif';
  ctx.textAlign='left';
  ctx.textBaseline='middle';
  for(const [texto,x,y] of [
    ['MANUAL',178,216],
    ['AUTO',218,216],
    ['RESET',342,216],
  ]){
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(-Math.PI/2);
    ctx.fillText(texto,0,0);
    ctx.restore();
  }

  // Contorno discreto de la ranura inferior.
  ctx.strokeStyle='#242320';
  ctx.lineWidth=2.5;
  ctx.beginPath();
  ctx.roundRect(46,258,468,102,6);
  ctx.stroke();
}

export function modelo(T,{giroFrontal=-28,pulsado=false}={}){
  const raiz=new T.Group();
  componente(raiz,cajaPanel(T,ancho,alto,10,0xeae4d3,8),'Frontal');

  const {plano,ctx,map}=superficie(T,ancho,alto,2);
  componente(raiz,plano,'Dibujo').position.z=1;
  dibujar(ctx);
  map.needsUpdate=true;

  // Mini palanca MANUAL (+28°) / AUTO (-28°).
  const palanca=miniPalanca(T,{giroFrontal});
  palanca.rotation.z=-Math.PI/2;
  palanca.position.set(palancaX-ancho/2,alto/2-mandosY,2);
  palanca.scale.setScalar(34);
  componente(raiz,palanca,'Palanca Manual/Auto');

  // Mini pulsador RESET con pivote propio para no colisionar con la palanca.
  const pulsador=miniPulsador(T,{pulsado});
  pulsador.getObjectByName('accion').name='accion-pulsador';
  raiz.userData.pivotes=['accion-pulsador'];
  pulsador.position.set(pulsadorX-ancho/2,alto/2-mandosY,13);
  pulsador.scale.setScalar(28);
  componente(raiz,pulsador,'Pulsador Reset');

  // Zona derecha simple y con poco relieve.
  const derecha=new T.Group();
  const oscuro=new T.MeshStandardMaterial({color:0x2b2b29,roughness:.58});
  const metalClaro=new T.MeshStandardMaterial({color:0xbec0bc,metalness:.45,roughness:.38});
  const metalRemate=new T.MeshStandardMaterial({color:0x9ea09c,metalness:.42,roughness:.42});
  const marcoDer=new T.Mesh(new T.BoxGeometry(72,166,8),oscuro);
  marcoDer.position.z=4;
  const placaDer=new T.Mesh(new T.BoxGeometry(58,152,12),metalClaro);
  placaDer.position.z=6;
  const remateDer=new T.Mesh(new T.BoxGeometry(62,12,10),metalRemate);
  remateDer.position.set(0,83,5);
  derecha.add(marcoDer,placaDer,remateDer);
  derecha.position.set(488-ancho/2,alto/2-124,0);
  componente(raiz,derecha,'Zona derecha');

  // Zona inferior simple y con poco relieve.
  const inferior=new T.Group();
  const ranuraMat=new T.MeshStandardMaterial({color:0x22211e,roughness:.7});
  const frenteMat=new T.MeshStandardMaterial({color:0xd5cfc0,roughness:.62});
  const rebajeMat=new T.MeshStandardMaterial({color:0xb7b1a2,roughness:.68});
  const ranuraInf=new T.Mesh(new T.BoxGeometry(456,92,4),ranuraMat);
  ranuraInf.position.z=2;
  const frenteInf=new T.Mesh(new T.BoxGeometry(436,78,10),frenteMat);
  frenteInf.position.z=6;
  const rebajeIzq=new T.Mesh(new T.BoxGeometry(74,40,2),rebajeMat);
  rebajeIzq.position.set(-100,-2,11.2);
  const rebajeDer=new T.Mesh(new T.BoxGeometry(74,40,2),rebajeMat);
  rebajeDer.position.set(100,-2,11.2);
  const topeIzq=new T.Mesh(new T.BoxGeometry(14,70,2),rebajeMat);
  topeIzq.position.set(-206,0,11.2);
  const topeDer=new T.Mesh(new T.BoxGeometry(14,70,2),rebajeMat);
  topeDer.position.set(206,0,11.2);
  inferior.add(ranuraInf,frenteInf,rebajeIzq,rebajeDer,topeIzq,topeDer);
  inferior.position.set(280-ancho/2,alto/2-310,0);
  componente(raiz,inferior,'Zona inferior');

  return raiz;
}
