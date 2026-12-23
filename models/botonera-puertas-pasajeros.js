import {componente,superficie} from './instrumentacion.mjs';

const ancho=1000, alto=550, diametro=128;
export const teclas=[
  ['abrir-izquierda',350,148,diametro,diametro,'Abrir izquierda',true,-1],
  ['abrir-derecha',650,148,diametro,diametro,'Abrir derecha',true,1],
  ['cerrar-izquierda',136,365,diametro,diametro,'Cerrar izquierda',false,-1],
  ['cerrar-derecha',864,365,diametro,diametro,'Cerrar derecha',false,1]
];

function dibujarPanel(ctx){
  ctx.strokeStyle='#e7e2d4';
  ctx.fillStyle=ctx.strokeStyle;
  ctx.lineWidth=3.5;
  ctx.lineJoin='round';
  for(const [x,pomo] of [[443,481],[507,515]]){
    ctx.strokeRect(x,226,50,123);
    ctx.beginPath();
    ctx.roundRect(x+8,236,34,34,4);
    ctx.stroke();
    ctx.fillRect(pomo,284,11,4);
  }
  for(const [y,h] of [[34,172],[362,113]]){
    ctx.beginPath();
    ctx.roundRect(495,y,10,h,4);
    ctx.stroke();
  }
  for(const lado of [-1,1]){
    ctx.save();
    ctx.translate(500,0);
    ctx.scale(lado,1);
    ctx.beginPath();
    ctx.moveTo(88,307);
    ctx.lineTo(197,307);
    ctx.lineTo(197,285);
    ctx.lineTo(269,328);
    ctx.lineTo(197,372);
    ctx.lineTo(197,349);
    ctx.lineTo(88,349);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }
  ctx.font='bold 20px sans-serif';
  ctx.textAlign='center';
  ctx.fillText('PUERTAS',371,264);
  ctx.fillText('PASAJEROS',371,288);
}

function dibujarTecla(ctx,abrir,lado){
  ctx.translate(diametro/2,diametro/2);
  ctx.beginPath();
  ctx.arc(0,0,diametro/2-1,0,Math.PI*2);
  ctx.clip();
  ctx.fillStyle='#161616';
  ctx.strokeStyle=ctx.fillStyle;
  ctx.lineWidth=3;
  ctx.strokeRect(-10,-24,20,48);
  ctx.strokeRect(-6,-19,12,14);
  ctx.fillRect(2,1,6,3);
  ctx.fillRect(lado*52-5,-diametro/2,10,diametro);
  for(const sentido of [-1,1]){
    const base=sentido*(abrir?16:44), punta=sentido*(abrir?44:16);
    ctx.beginPath();
    ctx.moveTo(base,-24);
    ctx.lineTo(punta,0);
    ctx.lineTo(base,24);
    ctx.closePath();
    ctx.fill();
  }
}

export function modelo(T,{teclasActivas=[]}={}){
  const raiz=new T.Group();
  const forma=new T.Shape();
  forma.moveTo(0,258)
    .bezierCurveTo(190,258,370,145,464,10)
    .bezierCurveTo(548,-111,470,-280,327,-267)
    .bezierCurveTo(232,-254,157,-213,0,-213)
    .bezierCurveTo(-157,-213,-232,-254,-327,-267)
    .bezierCurveTo(-470,-280,-548,-111,-464,10)
    .bezierCurveTo(-370,145,-190,258,0,258).closePath();
  const placa=componente(raiz,new T.Mesh(
    new T.ExtrudeGeometry(forma,{depth:9,curveSegments:8,bevelSegments:1,bevelThickness:2,bevelSize:2}),
    [new T.MeshStandardMaterial({color:0x151515,roughness:.43}),
      new T.MeshStandardMaterial({color:0x99978c,roughness:.48})]),'placa');
  placa.position.z=-11;
  const grafico=superficie(T,ancho,alto,1);
  componente(raiz,grafico.plano,'dibujo del panel').position.z=.3;
  dibujarPanel(grafico.ctx);
  grafico.map.needsUpdate=true;

  const perfil=[[63,1],[84,1],[88,6],[85,14],[69,18],[63,14],[63,1]];
  const aro=new T.LatheGeometry(perfil.map(([r,z])=>new T.Vector2(r,z)),24);
  aro.rotateX(Math.PI/2);
  const aros=new T.InstancedMesh(aro,new T.MeshStandardMaterial({
    color:0xbdb9ae,metalness:.37,roughness:.32,side:T.DoubleSide
  }),teclas.length);
  componente(raiz,aros,'aros metálicos');
  const disco=new T.CylinderGeometry(64,65,13,24);
  disco.rotateX(Math.PI/2);
  const apagado=new T.Color(0xaaa79c), encendido=new T.Color(0xffffff);
  const pulsadores=teclas.map(([id,x,y,,,nombre,abrir,lado],i)=>{
    x-=ancho/2;
    y=alto/2-y;
    aros.setMatrixAt(i,new T.Matrix4().makeTranslation(x,y,0));
    const pulsador=componente(raiz,new T.Group(),'pulsador/'+id);
    pulsador.position.set(x,y,15);
    const lente=new T.Mesh(disco,new T.MeshBasicMaterial({color:apagado,toneMapped:false}));
    lente.name=nombre;
    lente.userData.tecla=id;
    pulsador.add(lente);
    const simbolo=superficie(T,diametro,diametro,1);
    simbolo.plano.geometry.dispose();
    simbolo.plano.geometry=new T.CircleGeometry(diametro/2,24);
    simbolo.plano.userData.tecla=id;
    simbolo.plano.position.z=6.6;
    pulsador.add(simbolo.plano);
    dibujarTecla(simbolo.ctx,abrir,lado);
    simbolo.map.needsUpdate=true;
    return {id,pulsador,lente};
  });
  raiz.userData.actualizar=({teclasActivas},animar)=>{
    const transiciones=pulsadores.map(({id,pulsador,lente})=>{
      const inicio=pulsador.position.z;
      const activa=teclasActivas.includes(id);
      if(activa)lente.material.color.copy(encendido);
      const color=lente.material.color.clone();
      return t=>{
        pulsador.position.z=T.MathUtils.lerp(inicio,activa?9:15,t);
        lente.material.color.lerpColors(color,activa?encendido:apagado,t);
      };
    });
    const aplicar=t=>transiciones.forEach(transicion=>transicion(t));
    if(animar)animar(aplicar);
    else aplicar(1);
  };
  raiz.userData.actualizar({teclasActivas});
  return raiz;
}
