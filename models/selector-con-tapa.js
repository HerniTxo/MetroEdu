import {montarPlacaRedondeada} from './selector-configurable.js';

export function modelo(T,{nombre,posicionesGiro,giroFrontal=0,tapaAbierta=false}){
  const raiz=new T.Group();
  const placa=new T.MeshStandardMaterial({color:0x151515,roughness:.36});
  const negro=new T.MeshStandardMaterial({color:0x262626,roughness:.62});
  const mando=new T.MeshStandardMaterial({color:0x323232,roughness:.55});
  const metal=new T.MeshStandardMaterial({color:0xaaa49a,metalness:.65,roughness:.38});
  const blanco=new T.MeshBasicMaterial({color:0xf5f2eb});
  const ancho=2;
  montarPlacaRedondeada(T,raiz,ancho,ancho,.06,-.061,.05,placa,'Placa');
  function montar(geometria,material,etiqueta,padre,x=0,y=0,z=0){
    const pieza=new T.Mesh(geometria,material);
    pieza.name=etiqueta;
    pieza.position.set(x,y,z);
    padre.add(pieza);
    return pieza;
  }

  const giro=new T.Group();
  giro.name='accion';
  giro.rotation.z=T.MathUtils.degToRad(giroFrontal);
  raiz.add(giro);
  montar(new T.CylinderGeometry(.56,.57,.115,24),placa,'Aro fijo',raiz,0,0,.06).rotation.x=Math.PI/2;
  montar(new T.CylinderGeometry(.43,.45,.065,24),negro,'Ruleta',giro,0,0,.143).rotation.x=Math.PI/2;
  montar(new T.BoxGeometry(.152,.596,.116),mando,'Empuñadura',giro,0,0,.222);
  montar(new T.PlaneGeometry(.058,.17),blanco,'Marca blanca',giro,0,-.196,.281);

  const bisagraY=.574;
  const bisagraZ=.18;
  const tapa=new T.Group();
  tapa.name='tapa-abatible';
  tapa.position.set(0,bisagraY,bisagraZ);
  tapa.rotation.x=tapaAbierta?-Math.PI*.56:0;
  raiz.add(tapa);
  raiz.userData.pivotes=[tapa.name];

  const frente=new T.Shape();
  frente.absarc(0,0,.555,0,Math.PI*2,false);
  const ranura=new T.Path();
  ranura.moveTo(.098,-.256).lineTo(.098,.256)
    .absarc(0,.256,.098,0,Math.PI,false).lineTo(-.098,-.256)
    .absarc(0,-.256,.098,Math.PI,Math.PI*2,false).closePath();
  frente.holes.push(ranura);
  montar(new T.ExtrudeGeometry(frente,{depth:.085,bevelEnabled:false,curveSegments:12}),
    negro,'Tapa ranurada',tapa,0,-bisagraY,0);
  montar(new T.BoxGeometry(.22,.09,.078),negro,'Pestaña',tapa,0,-1.15,.027);
  for(const x of [-.178,.178]){
    montar(new T.BoxGeometry(.095,.12,.17),negro,'Soporte de bisagra',raiz,x,bisagraY,.09);
  }
  montar(new T.CylinderGeometry(.036,.036,.28,12),metal,'Eje de bisagra',raiz,0,bisagraY,bisagraZ).rotation.z=Math.PI/2;

  const mapa=document.createElement('canvas');
  mapa.width=mapa.height=512;
  const ctx=mapa.getContext('2d');
  ctx.fillStyle='#f5f2eb';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.font='27px sans-serif';
  ctx.fillText(nombre.toUpperCase(),256,46,440);
  ctx.font='24px sans-serif';
  for(const {rotulo,grados} of posicionesGiro){
    const a=T.MathUtils.degToRad(grados);
    ctx.save();
    ctx.translate(256+Math.sin(a)*180,256+Math.cos(a)*180);
    ctx.rotate(-a);
    ctx.fillRect(-2.5,-12,5,24);
    ctx.restore();
    if(rotulo==='SOCORRO'){
      ctx.save();
      ctx.translate(35,256);
      ctx.rotate(-Math.PI/2);
      ctx.fillText(rotulo,0,0);
      ctx.restore();
    }else{
      ctx.fillText(rotulo,256+Math.sin(a)*221,256+Math.cos(a)*221);
    }
  }
  const textura=new T.CanvasTexture(mapa);
  textura.colorSpace=T.SRGBColorSpace;
  montar(new T.PlaneGeometry(ancho,ancho),
    new T.MeshBasicMaterial({map:textura,transparent:true,depthWrite:false}), 'Rótulos',raiz,0,0,0);
  return raiz;
}
