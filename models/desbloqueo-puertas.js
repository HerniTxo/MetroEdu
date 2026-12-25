import {componente,superficie} from './instrumentacion.mjs';
import {modelo as bombinLlaveT} from './bombin-llave-t.js';

const ancho=280, alto=400, fondo=52;
const anchoTapa=276, altoTapa=396;

function dibujarRotulo(ctx,coche,puerta){
  ctx.clearRect(0,0,130,56);
  ctx.fillStyle='#f4f4f1';
  ctx.strokeStyle='#222426';
  ctx.lineWidth=3;
  ctx.fillRect(3,3,58,50);
  ctx.strokeRect(3,3,58,50);
  ctx.fillRect(69,3,58,50);
  ctx.strokeRect(69,3,58,50);

  ctx.fillStyle='#141517';
  ctx.font='bold 34px sans-serif';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.fillText('C'+coche,32,29,52);
  ctx.fillText('P'+puerta,98,29,52);
}

function dibujarTapa(ctx){
  ctx.clearRect(0,0,anchoTapa,altoTapa);

  // Cabecera amarilla superior.
  ctx.save();
  ctx.fillStyle='#f5e11c';
  ctx.shadowColor='rgba(30,28,18,0.6)';
  ctx.shadowBlur=1.5;
  ctx.shadowOffsetX=0.5;
  ctx.shadowOffsetY=0.5;
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.font='bold 14px sans-serif';
  ctx.fillText('ATEAK LOKATZEA',138,34,200);
  ctx.fillText('DESBLOQUEO DE PUERTAS',138,58,230);
  ctx.restore();

  // Marco inferior negro discontinuo con chaflán diagonal inferior derecho.
  ctx.save();
  ctx.strokeStyle='#18191b';
  ctx.lineWidth=3;
  ctx.setLineDash([28,6]);
  ctx.beginPath();
  ctx.moveTo(64,154);
  ctx.lineTo(246,154);
  ctx.quadraticCurveTo(256,154,256,164);
  ctx.lineTo(256,282);
  ctx.lineTo(182,366);
  ctx.lineTo(64,366);
  ctx.quadraticCurveTo(54,366,54,356);
  ctx.lineTo(54,164);
  ctx.quadraticCurveTo(54,154,64,154);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  // Textos legales en amarillo (euskera y castellano) con separador.
  ctx.save();
  ctx.fillStyle='#f5e11c';
  ctx.shadowColor='rgba(30,28,18,0.65)';
  ctx.shadowBlur=1.6;
  ctx.shadowOffsetX=0.5;
  ctx.shadowOffsetY=0.5;
  ctx.textAlign='left';
  ctx.textBaseline='middle';
  ctx.font='bold 8.4px sans-serif';
  const euskera=[
    'Larriunetan estalkia puskatu eta giltza zapaldu',
    'geziak seinalatzen duen norabidera.',
    'Debekatuta eragitea trena martxan dagoela.',
    'Ez erabili arrazoi barik.',
    '6000 €rainoko isuna, 39/2003 legearen arabera.',
  ];
  euskera.forEach((linea,i)=>ctx.fillText(linea,66,178+i*14,180));

  ctx.strokeStyle='#f5e11c';
  ctx.lineWidth=1.2;
  ctx.beginPath();
  ctx.moveTo(118,255);
  ctx.lineTo(192,255);
  ctx.stroke();

  const castellano=[
    'En caso de emergencia romper la tapa y accionar',
    'la llave según la dirección de la flecha.',
    'Prohibido accionar con tren en marcha.',
    'No utilizar sin causa justificada.',
    'Sanción de hasta 6000 €,',
    'según ley 39/2003.',
  ];
  castellano.forEach((linea,i)=>ctx.fillText(linea,66,274+i*14,174-Math.max(0,i-2)*16));
  ctx.restore();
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

function crearFormaEstadio(T,w,h){
  const r=w/2, recto=h/2-r;
  const forma=new T.Shape();
  forma.absarc(0,recto,r,0,Math.PI,false);
  forma.lineTo(-r,-recto);
  forma.absarc(0,-recto,r,Math.PI,Math.PI*2,false);
  forma.closePath();
  return forma;
}

function normalizarEtiqueta(valor,max){
  if(valor===null||valor===undefined||valor===''||String(valor).toUpperCase()==='X')return 'X';
  const n=Number(valor);
  if(!Number.isFinite(n)||n<1)return 'X';
  return String(Math.min(max,Math.max(1,Math.round(n))));
}

export function modelo(T,{tapaAbierta=false,bombinActivo=false,palancaActiva=false,numeroCoche='X',numeroPuerta='X',varianteDesbloqueo='500',simple=false}={}){
  const es600=varianteDesbloqueo==='600';
  const c=normalizarEtiqueta(numeroCoche,5);
  const p=normalizarEtiqueta(numeroPuerta,6);
  const raiz=new T.Group();

  const acero=new T.MeshStandardMaterial({color:0xb4b7b8,metalness:.58,roughness:.36});
  const aceroPlaca=new T.MeshStandardMaterial({color:0xc2c5c6,metalness:.62,roughness:.32});
  const aceroOscuro=new T.MeshStandardMaterial({color:0x66686a,metalness:.45,roughness:.52});
  const topeMat=new T.MeshStandardMaterial({color:0x2a2b2d,roughness:.7});
  const rojo=new T.MeshStandardMaterial({color:0xdc1a1c,roughness:.38,metalness:.06});
  const laton=new T.MeshStandardMaterial({color:0xb39752,metalness:.68,roughness:.36});

  // Caja interior metálica (sin marco exterior).
  const caja=new T.Group();
  function bloque(w,h,d,x,y,z,mat=acero,padre=caja){
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat);
    mesh.position.set(x,y,z);
    padre.add(mesh);
    return mesh;
  }
  if(simple){
    // Versión ligera para montaje estático cerrado dentro del tren.
    const cajaSimple=new T.Mesh(new T.BoxGeometry(ancho,alto,fondo-6),acero);
    cajaSimple.position.z=-fondo/2-3;
    caja.add(cajaSimple);
    componente(raiz,caja,'Caja interior');

    const rotulo=superficie(T,130,56,1);
    rotulo.plano.position.set(-46,132,-5.2);
    if(rotulo.ctx){
      dibujarRotulo(rotulo.ctx,c,p);
      rotulo.map.needsUpdate=true;
    }
    componente(raiz,rotulo.plano,'Rótulo coche/puerta');

    const interiorSimple=new T.Group();
    if(es600){
      bloque(116,116,6,0,-28,-3,rojo,interiorSimple);
      bloque(84,14,4,0,-28,1.5,rojo,interiorSimple);
    }else{
      const aroSimple=new T.Mesh(new T.CylinderGeometry(24,24,6,12),rojo);
      aroSimple.rotation.x=Math.PI/2;
      aroSimple.position.set(-26,-56,-3);
      interiorSimple.add(aroSimple);
      bloque(108,12,6,28,-56,-3,rojo,interiorSimple);
    }
    componente(raiz,interiorSimple,'Palanca');

    const bisagra=new T.Mesh(new T.CylinderGeometry(4.5,4.5,340,8),aceroPlaca);
    bisagra.position.set(-ancho/2+4,0,2);
    componente(raiz,bisagra,'Bisagra');
  }else{
    bloque(ancho,alto,10,0,0,-fondo+5);
    bloque(12,alto,fondo,-ancho/2+6,0,-fondo/2);
    bloque(12,alto,fondo,ancho/2-6,0,-fondo/2);
    bloque(ancho,12,fondo,0,alto/2-6,-fondo/2);
    bloque(ancho,12,fondo,0,-alto/2+6,-fondo/2);

    // 4 tornillos de esquina discretos.
    const tornilloGeo=new T.CylinderGeometry(5,5,3,12);
    const tornillos=new T.InstancedMesh(tornilloGeo,aceroOscuro,4);
    const mT=new T.Matrix4(), pT=new T.Vector3(), qT=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2), sT=new T.Vector3(1,1,1);
    [[-114,172],[114,172],[-114,-172],[114,-172]].forEach(([tx,ty],i)=>{
      tornillos.setMatrixAt(i,mT.compose(pT.set(tx,ty,-fondo+11),qT,sT));
    });
    tornillos.instanceMatrix.needsUpdate=true;tornillos.computeBoundingBox();tornillos.computeBoundingSphere();
    caja.add(tornillos);

    // Tope oscuro en la pared interior derecha.
    bloque(18,52,22,ancho/2-21,42,-fondo+24,topeMat);

    // Placa ovalada/estadio solo en UT 500/550.
    if(!es600){
      const placaGeo=new T.ExtrudeGeometry(crearFormaEstadio(T,116,188),{
        depth:4,bevelEnabled:true,bevelSize:1.2,bevelThickness:.8,bevelSegments:1,curveSegments:10
      });
      const placa=new T.Mesh(placaGeo,aceroPlaca);
      placa.position.set(-26,-26,-fondo+10);
      caja.add(placa);
    }

    componente(raiz,caja,'Caja interior');

    // Rótulo editable de coche (C1-C5) y puerta (P1-P6).
    const rotulo=superficie(T,130,56,2);
    rotulo.plano.position.set(-46,132,-fondo+11.5);
    if(rotulo.ctx){
      dibujarRotulo(rotulo.ctx,c,p);
      rotulo.map.needsUpdate=true;
    }
    componente(raiz,rotulo.plano,'Rótulo coche/puerta');

    if(es600){
      // Base cuadrada redondeada roja con cazoleta circular hundida.
      const baseRuleta=new T.Group();
      const formaBase=crearFormaRedondeada(T,116,116,12,-58);
      const huecoCazoleta=new T.Path();
      huecoCazoleta.absarc(0,0,36,0,Math.PI*2,true);
      formaBase.holes.push(huecoCazoleta);
      const geoBase=new T.ExtrudeGeometry(formaBase,{
        depth:12,bevelEnabled:true,bevelSize:1.2,bevelThickness:1,bevelSegments:1,curveSegments:10
      });
      const placaRoja=new T.Mesh(geoBase,rojo);
      baseRuleta.add(placaRoja);

      const fondoCazoleta=new T.Mesh(
        new T.CylinderGeometry(37,37,2,20),
        new T.MeshStandardMaterial({color:0xa81012,roughness:.45,metalness:.06})
      );
      fondoCazoleta.rotation.x=Math.PI/2;
      fondoCazoleta.position.z=1;
      baseRuleta.add(fondoCazoleta);

      const aroCentro=new T.Mesh(
        new T.CylinderGeometry(20,20,4,16),
        new T.MeshStandardMaterial({color:0x161718,roughness:.65})
      );
      aroCentro.rotation.x=Math.PI/2;
      aroCentro.position.z=3.5;
      baseRuleta.add(aroCentro);

      const tornilloBaseGeo=new T.CylinderGeometry(6,6,3,12);
      const tornillosBase=new T.InstancedMesh(tornilloBaseGeo,aceroPlaca,4);
      [[-44,44],[44,44],[-44,-44],[44,-44]].forEach(([tx,ty],i)=>{
        tornillosBase.setMatrixAt(i,mT.compose(pT.set(tx,ty,13.5),qT,sT));
      });
      tornillosBase.instanceMatrix.needsUpdate=true;tornillosBase.computeBoundingBox();tornillosBase.computeBoundingSphere();
      baseRuleta.add(tornillosBase);
      baseRuleta.position.set(0,-28,-fondo+11);
      componente(raiz,baseRuleta,'Base ruleta');

      // Ruleta central simétrica giratoria 90° en sentido horario.
      const ruletaPivote=new T.Group();
      ruletaPivote.position.set(0,-28,-fondo+23);
      ruletaPivote.rotation.z=palancaActiva?-Math.PI/2:0;
      ruletaPivote.userData.accionDesbloqueo='palanca';

      const aletaShape=new T.Shape();
      aletaShape.moveTo(-36,-5.5)
        .lineTo(-10,-9.5).quadraticCurveTo(0,-12.5,10,-9.5)
        .lineTo(36,-5.5).quadraticCurveTo(42,-5,42,0)
        .quadraticCurveTo(42,5,36,5.5)
        .lineTo(10,9.5).quadraticCurveTo(0,12.5,-10,9.5)
        .lineTo(-36,5.5).quadraticCurveTo(-42,5,-42,0)
        .quadraticCurveTo(-42,-5,-36,-5.5);
      const aleta=new T.Mesh(
        new T.ExtrudeGeometry(aletaShape,{depth:10,bevelEnabled:true,bevelSize:1.2,bevelThickness:1,bevelSegments:1,curveSegments:10}),
        rojo
      );
      aleta.position.z=0;
      aleta.userData.accionDesbloqueo='palanca';
      ruletaPivote.add(aleta);

      const botonCentro=new T.Mesh(new T.CylinderGeometry(11,12,14,16),rojo);
      botonCentro.rotation.x=Math.PI/2;
      botonCentro.position.z=7;
      botonCentro.userData.accionDesbloqueo='palanca';
      ruletaPivote.add(botonCentro);

      componente(raiz,ruletaPivote,'Palanca');
    }else{
      // Bombín superior simple (independiente de la palanca).
      const bombinSupGrupo=new T.Group();
      const casquilloSup=new T.Mesh(new T.CylinderGeometry(23,24,18,16),topeMat);
      casquilloSup.rotation.x=Math.PI/2;
      casquilloSup.position.z=-11;
      bombinSupGrupo.add(casquilloSup);
      const bombinSup=bombinLlaveT(T,{giroFrontal:bombinActivo?-90:0});
      bombinSup.getObjectByName('accion').name='bombin-superior';
      bombinSup.scale.setScalar(22);
      bombinSupGrupo.add(bombinSup);
      bombinSupGrupo.position.set(-26,14,-24);
      bombinSupGrupo.userData.accionDesbloqueo='bombin';
      componente(raiz,bombinSupGrupo,'Bombín superior');

      // Palanca roja + bombín inferior solidarios (giran juntos 90° horario).
      const palancaPivote=new T.Group();
      palancaPivote.position.set(-26,-56,-22);
      palancaPivote.rotation.z=palancaActiva?-Math.PI/2:0;

      const casquilloInf=new T.Mesh(new T.CylinderGeometry(27,29,18,16),laton);
      casquilloInf.rotation.x=Math.PI/2;
      casquilloInf.position.z=-9;
      palancaPivote.add(casquilloInf);

      // Brazo y aro rojo de la palanca.
      const formaPalanca=new T.Shape();
      formaPalanca.absarc(0,0,28,0,Math.PI*2,false);
      const agujero=new T.Path();
      agujero.absarc(0,0,20,0,Math.PI*2,true);
      formaPalanca.holes.push(agujero);
      const aroPalanca=new T.Mesh(
        new T.ExtrudeGeometry(formaPalanca,{depth:10,bevelEnabled:true,bevelSize:1.2,bevelThickness:1,bevelSegments:1,curveSegments:12}),
        rojo
      );
      aroPalanca.position.z=-3;
      aroPalanca.userData.accionDesbloqueo='palanca';
      palancaPivote.add(aroPalanca);

      const brazoShape=new T.Shape();
      brazoShape.moveTo(22,-6.5).lineTo(106,-5.5)
        .quadraticCurveTo(116,-5.5,116,0)
        .quadraticCurveTo(116,5.5,106,5.5)
        .lineTo(22,6.5).closePath();
      const brazo=new T.Mesh(
        new T.ExtrudeGeometry(brazoShape,{depth:9,bevelEnabled:true,bevelSize:1.2,bevelThickness:1,bevelSegments:1,curveSegments:10}),
        rojo
      );
      brazo.position.z=-2.5;
      brazo.userData.accionDesbloqueo='palanca';
      palancaPivote.add(brazo);

      // Bombín central solidario con la palanca (para rearmar).
      const bombinPalanca=bombinLlaveT(T,{giroFrontal:0});
      bombinPalanca.getObjectByName('accion').name='bombin-palanca-rotor';
      bombinPalanca.position.z=5;
      bombinPalanca.scale.setScalar(22);
      bombinPalanca.userData.accionDesbloqueo='rearmar';
      palancaPivote.add(bombinPalanca);

      componente(raiz,palancaPivote,'Palanca');
    }

    // Bisagra metálica izquierda.
    const bisagra=new T.Group();
    const ejeBisagra=new T.Mesh(new T.CylinderGeometry(4.5,4.5,340,12),aceroPlaca);
    ejeBisagra.position.set(-ancho/2+4,0,2);
    bisagra.add(ejeBisagra);
    const nudoYs=[-140,-84,-28,28,84,140];
    const nudos=new T.InstancedMesh(new T.CylinderGeometry(5.6,5.6,20,12),aceroPlaca,nudoYs.length);
    const mN=new T.Matrix4();
    nudoYs.forEach((y,i)=>nudos.setMatrixAt(i,mN.makeTranslation(-ancho/2+4,y,2)));
    nudos.instanceMatrix.needsUpdate=true;nudos.computeBoundingBox();nudos.computeBoundingSphere();
    bisagra.add(nudos);
    componente(raiz,bisagra,'Bisagra');
  }

  // Tapa translúcida (sin mecanismo de cerradura por detrás).
  const tapaPivote=new T.Group();
  tapaPivote.position.set(-ancho/2+4,0,4);
  tapaPivote.rotation.y=tapaAbierta?-115*Math.PI/180:0;
  tapaPivote.userData.accionDesbloqueo='tapa';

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
    dibujarTapa(ctx);
    map.needsUpdate=true;
  }
  tapaPivote.add(plano);

  // Bombín de llave T fijo en la tapa (sin animación).
  const bombinTapa=bombinLlaveT(T,{giroFrontal:0,segmentos:simple?10:24});
  bombinTapa.getObjectByName('accion').name='bombin-tapa-rotor';
  bombinTapa.position.set(218,84,8.5);
  bombinTapa.scale.setScalar(22);
  tapaPivote.add(bombinTapa);

  componente(raiz,tapaPivote,'Tapa');

  raiz.userData.pivotes=es600?['Tapa','Palanca']:['Tapa','bombin-superior','Palanca'];
  return raiz;
}
