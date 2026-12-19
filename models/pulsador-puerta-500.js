export function modelo(T,{pulsado=false,segmentos=24,sentido=1,forma,material}={}){
  const raiz=new T.Group();
  const usarForma=(id,crear)=>forma?forma(id,crear):crear();
  const usarMat=(color,clave,opts)=>material?material(color,clave):new T.MeshStandardMaterial({color,...opts});
  const bordeMat=usarMat(0xd0d4d8,'pulsador500-borde',{roughness:.35,metalness:.65});
  const naranjaMat=usarMat(0xe5320e,'pulsador500-naranja',{roughness:.38,metalness:.1});
  const aroMat=usarMat(0xc6ccd2,'pulsador500-aro',{roughness:.32,metalness:.72});
  const teclaMat=usarMat(0x1d2024,'pulsador500-tecla',{roughness:.42,metalness:.25});

  // Escala 1 unidad = 100 mm; origen (0,0,0) sobre la banda naranja, mirando hacia sentido*Z.
  const bordeGeo=usarForma(`pulsador500-borde-${segmentos}`,()=>new T.CylinderGeometry(.285,.285,.036,segmentos).rotateX(Math.PI/2));
  const borde=new T.Mesh(bordeGeo,bordeMat);
  borde.name='Borde';
  borde.position.z=sentido*.018;
  raiz.add(borde);

  const biselGeo=usarForma(`pulsador500-bisel-${segmentos}`,()=>new T.CylinderGeometry(.278,.278,.042,segmentos).rotateX(Math.PI/2));
  const bisel=new T.Mesh(biselGeo,naranjaMat);
  bisel.name='Bisel';
  bisel.position.z=sentido*.021;
  raiz.add(bisel);

  const aroGeo=usarForma(`pulsador500-aro-${segmentos}`,()=>new T.CylinderGeometry(.152,.152,.048,segmentos).rotateX(Math.PI/2));
  const aro=new T.Mesh(aroGeo,aroMat);
  aro.name='Aro';
  aro.position.z=sentido*.024;
  raiz.add(aro);

  const teclaGeo=usarForma(`pulsador500-tecla-${segmentos}`,()=>new T.CylinderGeometry(.13,.13,.07,segmentos).rotateX(Math.PI/2));
  const tecla=new T.Mesh(teclaGeo,teclaMat);
  tecla.name='accion';
  tecla.position.z=sentido*(pulsado?.016:.036);
  raiz.add(tecla);

  return raiz;
}
