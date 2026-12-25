import {cajaPanel,componente,superficie} from './instrumentacion.mjs';
import {modelo as display,ajustarValor,maximoCaracteres} from './display.js';
import {modelo as miniPulsador} from './mini-pulsador.js';
import {modelo as pulsadorProtegido} from './pulsador.js';

export {ajustarValor,maximoCaracteres};
export const teclas=['F','S','A','R'];
const ancho=880, alto=240;
const centros=[695,728,761,794];

function dibujar(ctx,cesis){
  ctx.fillStyle='#e3d8c5';
  ctx.fillRect(0,0,ancho,alto);
  ctx.strokeStyle='#282723';
  ctx.lineWidth=1.5;
  function marco(x,y,w,h,r){
    ctx.beginPath();
    ctx.roundRect(x,y,w,h,r);
    ctx.stroke();
  }
  marco(350,22,198,195,32);
  marco(358,30,182,179,25);
  marco(590,22,244,195,18);
  if(!cesis){
    ctx.beginPath();
    ctx.moveTo(207,10);
    ctx.lineTo(207,229);
    ctx.stroke();
  }

  // El emblema y las inscripciones forman parte de la misma superficie plana.
  const trazos=[
    [[382,65],[435,65]],[[395,88],[443,88],[461,65]],
    [[410,111],[432,111],[461,155]],[[464,134],[450,111],[477,65]],
    [[478,110],[505,65]],[[424,134],[452,177]],
    [[382,177],[420,177]],[[466,177],[505,177]]
  ];
  ctx.lineCap=ctx.lineJoin='round';
  for(const [color,grosor] of [['#282723',17],['#e3d8c5',14]]){
    ctx.strokeStyle=color;
    ctx.lineWidth=grosor;
    for(const [[x,y],...puntos] of trazos){
      ctx.beginPath();
      ctx.moveTo(x,y);
      for(const punto of puntos)ctx.lineTo(...punto);
      ctx.stroke();
    }
  }
  ctx.fillStyle='#173f78';
  ctx.fillRect(cesis?58:25,44,28,28);
  ctx.fillStyle='#fff';
  ctx.font='bold 20px sans-serif';
  ctx.fillText('S',cesis?65:32,65);
  ctx.fillStyle='#171715';
  ctx.font='bold '+(cesis?31:25)+'px sans-serif';
  ctx.fillText('SEPSA - CAF',cesis?91:58,69);
  ctx.fillStyle='#124780';
  ctx.font='bold '+(cesis?41:35)+'px sans-serif';
  ctx.fillText(cesis?'Cesis':'IRIS',cesis?59:30,192);
  ctx.fillStyle='#171715';
  ctx.font='bold 13px sans-serif';
  ctx.fillText(cesis?'UCR':'CIM',cesis?60:31,210);

  ctx.textAlign='center';
  ctx.font='bold 16px sans-serif';
  for(const [i,x] of centros.entries()){
    ctx.beginPath();
    ctx.roundRect(x-13,112,26,43,5);
    ctx.strokeStyle='#282723';
    ctx.lineWidth=1;
    ctx.stroke();
    ctx.fillStyle='#171715';
    ctx.fillRect(x-10.5,114,21,20);
    ctx.fillStyle='#fff';
    ctx.fillText(teclas[i],x,130);
  }
  if(cesis){
    ctx.fillStyle='#171715';
    ctx.beginPath();
    ctx.roundRect(676,171,66,29,5);
    ctx.fill();
    ctx.fillStyle='#fff';
    ctx.font='bold 11px sans-serif';
    ctx.fillText('ANULADO',709,184);
    ctx.fillText('HM',709,196);
  }
}

export async function modelo(T,{panelEquipo,display:lectura,panelPulsado,tapaPanel='cerrada'}){
  const cesis=panelEquipo==='cesis';
  const raiz=new T.Group();
  componente(raiz,cajaPanel(T,ancho,alto,7,0xe3d8c5,7),'Frontal');
  const {plano,ctx,map}=superficie(T,ancho,alto,1);
  componente(raiz,plano,'Dibujo').position.z=1;
  dibujar(ctx,cesis);
  map.needsUpdate=true;

  function montar(pieza,nombre,x,y,escala){
    componente(raiz,pieza,nombre);
    pieza.position.set(x-ancho/2,alto/2-y,3);
    pieza.scale.setScalar(escala);
  }
  montar(display(T,{display:{caracteres:8,valor:lectura.valor}}),'Display',747,55,.30);
  raiz.userData.pivotes=teclas.map(id=>'tecla-'+id);
  for(const [i,id] of teclas.entries()){
    const pulsador=miniPulsador(T,{pulsado:panelPulsado===id});
    pulsador.getObjectByName('accion').name='tecla-'+id;
    pulsador.userData.teclaPanel=id;
    montar(pulsador,id,centros[i],149,16.5);
  }
  if(cesis){
    const anulado=panelPulsado==='HM'&&tapaPanel==='abierta';
    const boton=await pulsadorProtegido(T,{id:'anulado-hm',color:anulado?'#ff1624':'#76151c',texto:[],
      encendido:anulado,tapa:tapaPanel,pulsado:anulado});
    boton.userData.teclaPanel='HM';
    montar(boton,'Anulado HM',643,176,8.6);
  }
  return raiz;
}
