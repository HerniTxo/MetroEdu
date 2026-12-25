import {cajaPanel,componente,superficie} from './instrumentacion.mjs';

export const dimensionesTapaExtintor={ancho:390,alto:640};
const {ancho,alto}=dimensionesTapaExtintor;

function pintarRotulo(ctx,lineas,y){
  ctx.fillStyle='#ffe465';
  ctx.textAlign='center';
  for(const [i,linea] of lineas.entries()){
    ctx.font=i===0?'700 17px sans-serif':'600 12px sans-serif';
    ctx.fillText(linea,ancho/2,y+(i===0?0:4)+i*14);
  }
}

function pintarExtintor(ctx,color){
  if(typeof Path2D==='undefined')return;
  ctx.save();
  ctx.translate(130,382);
  ctx.fillStyle=color;
  const figura=new Path2D(
    'M79 0h44v8H101v8h24v17h-25v11l17 16v141q0 7-7 7H56q-6 0-6-6v-8H36v-28h14v-3H37v-19C14 118 3 93 3 67 3 39 19 21 47 20l32-2Z '+
    'M74 34l-25 1C28 36 17 47 17 68c0 25 14 49 32 73V67l25-24Z'
  );
  ctx.fill(figura,'evenodd');
  ctx.restore();
}

export function modelo(T,{pictogramaColor,rotulos}){
  const raiz=new T.Group();
  componente(raiz,cajaPanel(T,ancho,alto,9,0x979fae,7),'Tapa');
  const impresion=superficie(T,ancho,alto,1);
  if(impresion.ctx){
    pintarRotulo(impresion.ctx,rotulos.euskera,120);
    pintarRotulo(impresion.ctx,rotulos.castellano,245);
    pintarExtintor(impresion.ctx,pictogramaColor);
  }
  componente(raiz,impresion.plano,'Rótulos y pictograma').position.z=.35;

  const acero=new T.MeshStandardMaterial({color:0xbec4c6,metalness:.65,roughness:.36});
  const ranura=new T.MeshStandardMaterial({color:0x34383b,roughness:.7});
  const bisagra=new T.Mesh(new T.CylinderGeometry(3.2,3.2,600,10),acero);
  componente(raiz,bisagra,'Bisagra').position.set(-ancho/2-2,0,-5);

  const x=ancho/2-43,y=-43;
  const placa=new T.Shape();
  placa.moveTo(41,25).lineTo(0,25).absarc(0,0,25,Math.PI/2,Math.PI*1.5)
    .lineTo(41,-25).closePath();
  const placaCierre=new T.Mesh(new T.ExtrudeGeometry(placa,{depth:.8,bevelEnabled:false,curveSegments:8}),acero);
  componente(raiz,placaCierre,'Placa del cierre').position.set(x,y,.5);
  const bombin=new T.Mesh(new T.CylinderGeometry(14,15,4,16),acero);
  bombin.rotation.x=Math.PI/2;
  componente(raiz,bombin,'Bombín').position.set(x,y,3.1);
  const boca=new T.Mesh(new T.CylinderGeometry(9,9,1,14),ranura);
  boca.rotation.x=Math.PI/2;
  componente(raiz,boca,'Boca del bombín').position.set(x,y,5.3);
  const leva=new T.Mesh(new T.BoxGeometry(8,2.4,.7),acero);
  leva.rotation.z=.35;
  componente(raiz,leva,'Ranura del cierre').position.set(x,y,6);
  return raiz;
}
