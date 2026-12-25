export function modelo(T,{pulsado=false,segmentos=24,lado=1,forma,material,simple=false}={}){
  const raiz=new T.Group();
  const usarForma=(id,crear)=>forma?forma(id,crear):crear();
  const usarMat=(color,clave,opts)=>material?material(color,clave):new T.MeshStandardMaterial({color,...opts});
  const carcasaMat=usarMat(0x848988,'pulsador600-carcasa',{roughness:.42,metalness:.25});
  const juntaMat=usarMat(0x1b1f23,'pulsador600-junta',{roughness:.65,metalness:.1});
  const metalMat=usarMat(0xd0d4d8,'pulsador600-metal',{roughness:.32,metalness:.68});
  const tactilMat=usarMat(0xc89b3c,'pulsador600-tactil',{roughness:.38,metalness:.5});
  const flechaMat=simple
    ? usarMat(0x3b3d40,'pulsador600-flecha',{roughness:.35,metalness:.2})
    : new T.MeshStandardMaterial({
      color:pulsado?0x22c55e:0x3b3d40,
      emissive:pulsado?0x16a34a:0x000000,
      emissiveIntensity:pulsado?1.5:0,
      roughness:.35,
      metalness:.2
    });

  // Escala 1 unidad = 100 mm; lado = 1 coloca la pletina de montaje hacia +X y el semicírculo hacia -X.
  const curvaSeg=Math.max(8,Math.round(segmentos*.7));
  const biselado=segmentos>12;
  const cuerpoGeo=usarForma(`pulsador600-cuerpo-${segmentos}-${lado>=0?1:-1}`,()=>{
    const perfil=new T.Shape();
    const r=.46, fin=.45*lado;
    if(lado>=0){
      perfil.moveTo(0,r);
      perfil.absarc(0,0,r,Math.PI/2,3*Math.PI/2,false);
      perfil.lineTo(fin,-r);
      perfil.lineTo(fin,r);
    }else{
      perfil.moveTo(0,-r);
      perfil.absarc(0,0,r,-Math.PI/2,Math.PI/2,false);
      perfil.lineTo(fin,r);
      perfil.lineTo(fin,-r);
    }
    perfil.closePath();
    return new T.ExtrudeGeometry(perfil,{depth:.15,bevelEnabled:biselado,bevelSize:.015,bevelThickness:.015,bevelSegments:1,curveSegments:curvaSeg});
  });
  const cuerpo=new T.Mesh(cuerpoGeo,carcasaMat);
  cuerpo.name='Carcasa';
  raiz.add(cuerpo);

  const biselGeo=usarForma(`pulsador600-bisel-${segmentos}`,()=>new T.CylinderGeometry(.35,.38,.06,segmentos).rotateX(Math.PI/2));
  const bisel=new T.Mesh(biselGeo,carcasaMat);
  bisel.name='Bisel';
  bisel.position.z=.175;
  raiz.add(bisel);

  const juntaGeo=usarForma(`pulsador600-junta-${segmentos}`,()=>new T.CylinderGeometry(.28,.28,.025,segmentos).rotateX(Math.PI/2));
  const junta=new T.Mesh(juntaGeo,juntaMat);
  junta.name='Junta';
  junta.position.z=.195;
  raiz.add(junta);

  const accion=new T.Group();
  accion.name='accion';
  accion.position.z=pulsado?-.03:0;

  const discoGeo=usarForma(`pulsador600-disco-${segmentos}`,()=>new T.CylinderGeometry(.23,.23,.08,segmentos).rotateX(Math.PI/2));
  const disco=new T.Mesh(discoGeo,metalMat);
  disco.name='Tecla';
  disco.position.z=.225;
  accion.add(disco);

  const tactilGeo=usarForma(`pulsador600-tactil-${segmentos}`,()=>new T.CylinderGeometry(.042,.042,.015,Math.max(8,Math.round(segmentos/2))).rotateX(Math.PI/2));
  const tactil=new T.Mesh(tactilGeo,tactilMat);
  tactil.name='Punto táctil';
  tactil.position.z=.270;
  accion.add(tactil);

  const flechaGeo=usarForma('pulsador600-flecha',()=>{
    const chevron=new T.Shape();
    chevron.moveTo(-.015,-.065);
    chevron.lineTo(.045,0);
    chevron.lineTo(-.015,.065);
    chevron.lineTo(-.042,.042);
    chevron.lineTo(.002,0);
    chevron.lineTo(-.042,-.042);
    chevron.closePath();
    return new T.ShapeGeometry(chevron);
  });
  for(const dir of [-1,1]){
    const flecha=new T.Mesh(flechaGeo,flechaMat);
    flecha.name=dir<0?'Flecha izquierda':'Flecha derecha';
    flecha.position.set(dir*.095,0,.267);
    if(dir<0)flecha.rotation.z=Math.PI;
    accion.add(flecha);
  }

  const aroGeo=usarForma(`pulsador600-aro-${segmentos}`,()=>new T.RingGeometry(.205,.242,segmentos));
  const aro=new T.Mesh(aroGeo,flechaMat);
  aro.name='Aro luminoso';
  aro.position.z=.266;
  accion.add(aro);

  const apagado=new T.Color(0x3b3d40), encendido=new T.Color(0x22c55e), emision=new T.Color(0x16a34a);
  accion.userData.iluminar=valor=>{
    const f=Math.max(0,Math.min(1,valor));
    flechaMat.color.copy(apagado).lerp(encendido,f);
    flechaMat.emissive.copy(emision);
    flechaMat.emissiveIntensity=1.5*f;
  };

  raiz.add(accion);
  return raiz;
}
