import {componente,superficie} from './instrumentacion.mjs';
import {modelo as bombinLlaveT} from './bombin-llave-t.js';

const ancho=280, alto=420, fondo=54;
const anchoTapa=276, altoTapa=416;

function dibujarTapa(ctx,es600){
  ctx.clearRect(0,0,anchoTapa,altoTapa);

  // Marco superior discontinuo negro con esquinas redondeadas.
  ctx.save();
  ctx.strokeStyle='#18191b';
  ctx.lineWidth=3.5;
  ctx.setLineDash([28,6]);
  ctx.beginPath();
  ctx.roundRect(74,18,128,160,10);
  ctx.stroke();
  ctx.restore();

  // Textos de advertencia en amarillo (euskera y castellano).
  ctx.save();
  ctx.fillStyle='#f5e11c';
  ctx.shadowColor='rgba(30,28,18,0.55)';
  ctx.shadowBlur=1.5;
  ctx.shadowOffsetX=0.5;
  ctx.shadowOffsetY=0.5;
  if(es600){
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.font='bold 12.5px sans-serif';
    ctx.fillText('LARRIALDI - DEIA',138,46,112);
    ctx.font='bold 9.2px sans-serif';
    ctx.fillText('Ez erabili larrialdi',138,65,112);
    ctx.fillText('arazorik izan ezean',138,78,112);
    ctx.font='bold 13.5px sans-serif';
    ctx.fillText('ALARMA',138,104,112);
    ctx.font='bold 9.2px sans-serif';
    ctx.fillText('No utilizar sin',138,123,112);
    ctx.fillText('causa justificada',138,136,112);
  }else{
    ctx.textAlign='left';
    ctx.textBaseline='middle';
    ctx.font='bold 9.2px sans-serif';
    ctx.fillText('Ez erabili arrazoi barik.',84,46,108);
    ctx.fillText('6000 €rainoko isuna,',84,61,108);
    ctx.fillText('39/2003 legearen arabera.',84,74,108);

    ctx.textAlign='center';
    ctx.font='bold 14.5px sans-serif';
    ctx.fillText('ALARMA',138,97,108);

    ctx.textAlign='left';
    ctx.font='bold 8.5px sans-serif';
    ctx.fillText('No utilizar sin causa justificada.',84,120,108);
    ctx.fillText('Sanción de hasta 6000 €,',84,135,108);
    ctx.fillText('según ley 39/2003.',84,148,108);
  }
  ctx.restore();

  if(es600){
    // Enrejillado UT 600 en tres bloques de 6 filas × 3 columnas.
    ctx.fillStyle='#1f2123';
    const gx=94, colW=26, gapCol=5, filas=6, pasoY=6.2, altoRanura=3.0;
    for(const inicioY of [198,268,332]){
      for(let f=0;f<filas;f++){
        const y=inicioY+f*pasoY;
        for(let c=0;c<3;c++){
          ctx.fillRect(gx+c*(colW+gapCol),y,colW,altoRanura);
        }
      }
    }

    // Rótulo amarillo en la franja libre entre el primer y segundo bloque.
    ctx.save();
    ctx.fillStyle='#f5e11c';
    ctx.shadowColor='rgba(20,20,16,0.75)';
    ctx.shadowBlur=2;
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.font='bold 7.4px sans-serif';
    ctx.fillText('LARRIALDITARAKO INTERKOMUNIKATZAILEA',138,245,156);
    ctx.fillText('INTERCOMUNICADOR DE ALARMA',138,257,156);
    ctx.restore();
  }else{
    // Enrejillado de la tapa en dos bloques dejando libre la franja del texto.
    ctx.fillStyle='#1f2123';
    const gx=94, colW=41, gapCol=6, filas=6, pasoY=6.8, altoRanura=3.2;
    for(const inicioY of [204,276]){
      for(let f=0;f<filas;f++){
        const y=inicioY+f*pasoY;
        ctx.fillRect(gx,y,colW,altoRanura);
        ctx.fillRect(gx+colW+gapCol,y,colW,altoRanura);
      }
    }

    // Rótulo amarillo en la franja central libre entre rejillas.
    ctx.save();
    ctx.fillStyle='#f5e11c';
    ctx.shadowColor='rgba(20,20,16,0.75)';
    ctx.shadowBlur=2;
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.font='bold 7.6px sans-serif';
    ctx.fillText('ALARMA INTERKOMUNIKATZAILEA',138,254,108);
    ctx.fillText('INTERCOMUNICADOR DE ALARMA',138,265,108);
    ctx.restore();
  }
}

function crearFormaRedondeada(T,w,h,r,origenX=0){
  const x0=origenX, x1=origenX+w, y0=-h/2, y1=h/2;
  const forma=new T.Shape();
  forma.moveTo(x0+r,y0).lineTo(x1-r,y0).quadraticCurveTo(x1,y0,x1,y0+r)
    .lineTo(x1,y1-r).quadraticCurveTo(x1,y1,x1-r,y1)
    .lineTo(x0+r,y1).quadraticCurveTo(x0,y1,x0,y1-r)
    .lineTo(x0,y0+r).quadraticCurveTo(x0,y0,x0+r,y0);
  return forma;
}

export function modelo(T,{tapaAbierta=false,accionado=false,varianteTirador='500',simple=false}={}){
  const es600=varianteTirador==='600';
  const raiz=new T.Group();

  const cajaMat=new T.MeshStandardMaterial({color:0x26282a,roughness:.68,metalness:.08});
  const huecoMat=new T.MeshStandardMaterial({color:0x111214,roughness:.85});
  const lamaMat=new T.MeshStandardMaterial({color:0x323538,roughness:.62,metalness:.1});
  const acero=new T.MeshStandardMaterial({color:0x9ea2a6,metalness:.65,roughness:.35});
  const rojo=new T.MeshStandardMaterial({color:0xd81216,roughness:.42,metalness:.05});
  const rojoOscuro=new T.MeshStandardMaterial({color:0xb30e12,roughness:.48,metalness:.05});

  // Caja interior (sin marco metálico exterior).
  const caja=new T.Group();
  function bloque(w,h,d,x,y,z,mat=cajaMat,padre=caja){
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat);
    mesh.position.set(x,y,z);
    padre.add(mesh);
    return mesh;
  }
  if(simple){
    // Versión ligera para montaje estático cerrado dentro del tren.
    const cajaSimple=new T.Mesh(new T.BoxGeometry(ancho,alto,fondo-6),cajaMat);
    cajaSimple.position.z=-fondo/2-3;
    caja.add(cajaSimple);
    componente(raiz,caja,'Caja interior');

    const tiradorPivote=new T.Group();
    tiradorPivote.position.set(0,66,-6);
    tiradorPivote.rotation.x=accionado?70*Math.PI/180:0;
    tiradorPivote.userData.accionTirador='tirar';
    bloque(124,112,6,0,56,3,rojo,tiradorPivote);
    componente(raiz,tiradorPivote,'Tirador');

    const bombinInf=bombinLlaveT(T,{giroFrontal:accionado?-90:0,segmentos:10});
    bombinInf.getObjectByName('accion').name='bombin-rearme';
    bombinInf.position.set(-24,-138,-2.5);
    bombinInf.scale.setScalar(22);
    componente(raiz,bombinInf,'Bombín de rearme');

    if(es600){
      const micro=new T.Mesh(new T.CylinderGeometry(14,15,4,12),new T.MeshStandardMaterial({color:0xc6c0b8,metalness:.55,roughness:.38}));
      micro.rotation.x=Math.PI/2;
      micro.position.set(28,-138,-4);
      componente(raiz,micro,'Micrófono');
    }

    const bisagra=new T.Mesh(new T.CylinderGeometry(4.5,4.5,360,8),acero);
    bisagra.position.set(-ancho/2+4,0,2);
    componente(raiz,bisagra,'Bisagra');
  }else{
    // Fondo trasero y paredes perimetrales hasta z = 0.
    bloque(ancho,alto,10,0,0,-fondo+5);
    bloque(12,alto,fondo,-ancho/2+6,0,-fondo/2);
    bloque(12,alto,fondo,ancho/2-6,0,-fondo/2);
    bloque(ancho,14,fondo,0,alto/2-7,-fondo/2);
    bloque(ancho,14,fondo,0,-alto/2+7,-fondo/2);

    // Columnas laterales y tabiques horizontales que definen los 3 huecos.
    bloque(62,alto-28,30,-ancho/2+43,0,-fondo+25);
    bloque(62,alto-28,30,ancho/2-43,0,-fondo+25);
    bloque(132,12,30,0,48,-fondo+25);
    bloque(132,12,30,0,-72,-fondo+25);

    // Fondo interior de cada hueco.
    bloque(132,138,6,0,124,-fondo+13,huecoMat);
    bloque(132,108,6,0,-12,-fondo+13,huecoMat);
    bloque(132,118,6,0,-137,-fondo+13,cajaMat);

    // Tornillo superior visible detrás del tirador rojo.
    const tornillo=new T.Mesh(new T.CylinderGeometry(11,11,5,16),acero);
    tornillo.rotation.x=Math.PI/2;
    tornillo.position.set(0,180,-fondo+18);
    caja.add(tornillo);
    const ranuraTornillo=new T.Mesh(new T.BoxGeometry(12,2.5,2),huecoMat);
    ranuraTornillo.position.set(0,180,-fondo+20.6);
    caja.add(ranuraTornillo);

    componente(raiz,caja,'Caja interior');

    // Enrejillado interior (hueco central).
    const rejilla=new T.Group();
    bloque(116,98,6,0,0,0,huecoMat,rejilla);
    bloque(116,6,8,0,46,2,lamaMat,rejilla);
    bloque(116,6,8,0,-46,2,lamaMat,rejilla);
    bloque(6,98,8,-55,0,2,lamaMat,rejilla);
    bloque(6,98,8,55,0,2,lamaMat,rejilla);
    const lamas=new T.InstancedMesh(new T.BoxGeometry(104,4.5,6),lamaMat,11);
    const mL=new T.Matrix4();
    for(let i=0;i<11;i++)lamas.setMatrixAt(i,mL.makeTranslation(0,35-i*7,2));
    lamas.instanceMatrix.needsUpdate=true;lamas.computeBoundingBox();lamas.computeBoundingSphere();
    rejilla.add(lamas);
    rejilla.position.set(0,-14,-22);
    componente(raiz,rejilla,'Rejilla interior');

    // Tirador rojo superior: pivota en su base ~70° hacia delante (+Z).
    const tiradorPivote=new T.Group();
    tiradorPivote.name='tirador-rojo';
    tiradorPivote.position.set(0,66,-24);
    tiradorPivote.rotation.x=accionado?70*Math.PI/180:0;
    tiradorPivote.userData.accionTirador='tirar';
    bloque(124,106,16,0,53,8,rojo,tiradorPivote);
    bloque(128,16,20,0,104,12,rojo,tiradorPivote);
    // 3 nervaduras horizontales discretas en el borde superior.
    const nervaduras=new T.InstancedMesh(new T.BoxGeometry(126,1.6,1.8),rojoOscuro,3);
    const mNerv=new T.Matrix4();
    [-4,0,4].forEach((yOff,i)=>nervaduras.setMatrixAt(i,mNerv.makeTranslation(0,104+yOff,22.4)));
    nervaduras.instanceMatrix.needsUpdate=true;nervaduras.computeBoundingBox();nervaduras.computeBoundingSphere();
    tiradorPivote.add(nervaduras);
    componente(raiz,tiradorPivote,'Tirador');

    // Bombín de llave T inferior (gira 90° horario al accionarse el tirador).
    const bombinInf=bombinLlaveT(T,{giroFrontal:accionado?-90:0});
    bombinInf.getObjectByName('accion').name='bombin-rearme';
    bombinInf.position.set(-24,-138,-22);
    bombinInf.scale.setScalar(22);
    bombinInf.userData.accionTirador='rearmar';
    componente(raiz,bombinInf,'Bombín de rearme');

    // Micrófono sencillo interior en la variante UT 600.
    if(es600){
      const micro=new T.Group();
      const metalMicro=new T.MeshStandardMaterial({color:0xc6c0b8,metalness:.55,roughness:.38});
      const cuerpo=new T.Mesh(new T.CylinderGeometry(14,15,6,16),metalMicro);
      cuerpo.rotation.x=Math.PI/2;
      micro.add(cuerpo);
      const orificios=new T.InstancedMesh(new T.CylinderGeometry(1.5,1.5,1.2,8),huecoMat,7);
      const mO=new T.Matrix4(), pO=new T.Vector3(), qO=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2), sO=new T.Vector3(1,1,1);
      orificios.setMatrixAt(0,mO.compose(pO.set(0,0,3.1),qO,sO));
      for(let k=0;k<6;k++){
        const ang=k*Math.PI/3;
        orificios.setMatrixAt(k+1,mO.compose(pO.set(Math.cos(ang)*5.2,Math.sin(ang)*5.2,3.1),qO,sO));
      }
      orificios.instanceMatrix.needsUpdate=true;orificios.computeBoundingBox();orificios.computeBoundingSphere();
      micro.add(orificios);
      micro.position.set(28,-138,-22);
      componente(raiz,micro,'Micrófono');
    }

    // Bisagra metálica izquierda.
    const bisagra=new T.Group();
    const ejeBisagra=new T.Mesh(new T.CylinderGeometry(4.5,4.5,360,14),acero);
    ejeBisagra.position.set(-ancho/2+4,0,2);
    bisagra.add(ejeBisagra);
    const nudoYs=[-150,-90,-30,30,90,150];
    const nudos=new T.InstancedMesh(new T.CylinderGeometry(5.6,5.6,22,12),acero,nudoYs.length);
    const mN=new T.Matrix4();
    nudoYs.forEach((y,i)=>nudos.setMatrixAt(i,mN.makeTranslation(-ancho/2+4,y,2)));
    nudos.instanceMatrix.needsUpdate=true;nudos.computeBoundingBox();nudos.computeBoundingSphere();
    bisagra.add(nudos);
    componente(raiz,bisagra,'Bisagra');
  }

  // Tapa translúcida (sin mecanismo de cerradura por detrás).
  const tapaPivote=new T.Group();
  tapaPivote.name='tapa-tirador';
  tapaPivote.position.set(-ancho/2+4,0,4);
  tapaPivote.rotation.y=tapaAbierta?-115*Math.PI/180:0;
  tapaPivote.userData.accionTirador='tapa';

  const geoTapa=new T.ExtrudeGeometry(
    crearFormaRedondeada(T,anchoTapa,altoTapa,12,0),
    simple?{depth:8,bevelEnabled:false,curveSegments:4}:{depth:8,bevelEnabled:true,bevelSize:1.2,bevelThickness:1,bevelSegments:1,curveSegments:8}
  );
  const matTapa=new T.MeshStandardMaterial({
    color:0xeaf0f6,transparent:true,opacity:.72,roughness:.34,metalness:.02,depthWrite:false
  });
  const hojaTapa=new T.Mesh(geoTapa,matTapa);
  hojaTapa.renderOrder=2;
  tapaPivote.add(hojaTapa);

  if(!simple){
    const bordeTapa=new T.LineSegments(
      new T.EdgesGeometry(geoTapa,30),
      new T.LineBasicMaterial({color:0xf8fbff,transparent:true,opacity:.55})
    );
    bordeTapa.renderOrder=2;
    tapaPivote.add(bordeTapa);
  }

  const {plano,ctx,map}=superficie(T,anchoTapa,altoTapa,simple?1:2);
  plano.material.side=T.DoubleSide;
  plano.position.set(anchoTapa/2,0,9.2);
  plano.renderOrder=3;
  if(ctx){
    dibujarTapa(ctx,es600);
    map.needsUpdate=true;
  }
  tapaPivote.add(plano);

  // Bombín de llave T fijo en la tapa (sin animación).
  const bombinTapa=bombinLlaveT(T,{giroFrontal:0,segmentos:simple?10:24});
  bombinTapa.getObjectByName('accion').name='bombin-tapa-rotor';
  bombinTapa.position.set(224,14,8.5);
  bombinTapa.scale.setScalar(22);
  tapaPivote.add(bombinTapa);

  componente(raiz,tapaPivote,'Tapa');

  raiz.userData.pivotes=['Tapa','Tirador','bombin-rearme'];
  return raiz;
}
