// Coordenadas de las escalas originales. Frente en +Z, centro del panel en (0,0).
export function cajaPanel(T,ancho,alto,fondo,color,radio=10,material){
  const x=ancho/2,y=alto/2,r=radio;
  const forma=new T.Shape();
  forma.moveTo(-x+r,-y).lineTo(x-r,-y).quadraticCurveTo(x,-y,x,-y+r)
    .lineTo(x,y-r).quadraticCurveTo(x,y,x-r,y).lineTo(-x+r,y)
    .quadraticCurveTo(-x,y,-x,y-r).lineTo(-x,-y+r).quadraticCurveTo(-x,-y,-x+r,-y);
  const geo=new T.ExtrudeGeometry(forma,{depth:fondo,curveSegments:4,bevelSegments:1,bevelSize:2,bevelThickness:2});
  geo.translate(0,0,-fondo-2);
  return new T.Mesh(geo,material??(color?.isMaterial?color:new T.MeshStandardMaterial({color,roughness:.65})));
}

export function componente(padre,nodo,id){
  nodo.name=id;
  nodo.userData.componente=id;
  padre.add(nodo);
  return nodo;
}

export function superficie(T,ancho,alto,densidad=2){
  if(typeof document==='undefined'){
    const plano=new T.Mesh(new T.PlaneGeometry(ancho,alto),
      new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0}));
    plano.userData.superficie=[ancho,alto];
    return {plano,ctx:null,map:null};
  }
  const canvas=document.createElement('canvas');
  canvas.width=ancho*densidad;
  canvas.height=alto*densidad;
  const ctx=canvas.getContext('2d');
  ctx.scale(densidad,densidad);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const plano=new T.Mesh(new T.PlaneGeometry(ancho,alto),
    new T.MeshBasicMaterial({map,transparent:true,alphaTest:.02}));
  plano.userData.superficie=[ancho,alto];
  return {plano,ctx,map};
}

export async function panel(T,ancho,alto,rotulo,{botonera=false}={}){
  const imagen=new Image();
  imagen.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(
    rotulo.replace('<svg ',`<svg width="${ancho*(botonera?1:2)}" height="${alto*(botonera?1:2)}" `));
  await imagen.decode();
  const raiz=new T.Group();
  const margen=botonera?0:12;
  const cuerpo=componente(raiz,cajaPanel(T,ancho-margen-12,alto-margen-12,botonera?42:112,0x35383a),'carcasa');
  cuerpo.position.z=-12;
  componente(raiz,cajaPanel(T,ancho-margen,alto-margen,12,botonera?0x474945:0x17191b),'bisel');
  const {plano,ctx,map}=superficie(T,ancho,alto,botonera?1:2);
  componente(raiz,plano,'escala').position.z=1;
  function pintar(dibujo){
    ctx.clearRect(0,0,ancho,alto);
    ctx.drawImage(imagen,0,0,ancho,alto);
    dibujo?.(ctx);
    map.needsUpdate=true;
  }
  pintar();
  return {raiz,pintar};
}

export async function indicador(T,rotulo,grados,{centroY=267,longitud=135,radioEje=44}={}){
  const {raiz}=await panel(T,500,500,rotulo);
  const forma=new T.Shape();
  const hombro=longitud-29;
  forma.moveTo(-5,-7).lineTo(-4,hombro).lineTo(0,longitud).lineTo(4,hombro).lineTo(5,-7).closePath();
  const aguja=componente(raiz,new T.Mesh(new T.ExtrudeGeometry(forma,{depth:2,bevelEnabled:false}),
    new T.MeshBasicMaterial({color:0xf2e8d0})),'aguja');
  aguja.position.set(0,250-centroY,5);
  aguja.rotation.z=-grados*Math.PI/180;
  const eje=componente(raiz,new T.Mesh(new T.CylinderGeometry(radioEje,radioEje+2,12,24),
    new T.MeshStandardMaterial({color:0x141414})),'eje');
  eje.rotation.x=Math.PI/2;
  eje.position.set(0,250-centroY,10);
  return raiz;
}
