export function crearSelector(T,giroFrontal=0){
  const raiz=new T.Group();
  const piezaMovil=new T.Group();
  piezaMovil.name='accion';
  piezaMovil.rotation.z=T.MathUtils.degToRad(giroFrontal);
  raiz.add(piezaMovil);

  const negro=new T.MeshStandardMaterial({color:0x1d1e20,roughness:.72});
  const blanco=new T.MeshStandardMaterial({color:0xe9edf0,roughness:.48});
  function montar(geometria,material,padre,nombre){
    const pieza=new T.Mesh(geometria,material);
    pieza.name=nombre;
    padre.add(pieza);
    return pieza;
  }

  function perfilCircular(perfil,material,padre,nombre){
    const pieza=montar(new T.LatheGeometry(perfil.map(([r,z])=>new T.Vector2(r,z)),24),material,padre,nombre);
    pieza.rotation.x=Math.PI/2;
  }
  perfilCircular([[0,.032],[.515,.032],[.518,.085],[.491,.125],[0,.125]],negro,piezaMovil,'Disco');

  // Perfil lateral del mando, extraído visualmente de la foto en tres cuartos.
  const perfil=new T.Shape();
  perfil.moveTo(-1.04,.05).lineTo(-1.04,.40).quadraticCurveTo(-1.04,.43,-1.01,.43)
    .lineTo(-.06,.43).quadraticCurveTo(-.015,.43,.018,.407)
    .lineTo(.45,.169).quadraticCurveTo(.47,.157,.47,.13)
    .lineTo(.47,.05).closePath();
  const mango=new T.ExtrudeGeometry(perfil,{depth:.32,bevelEnabled:true,
    bevelSize:.018,bevelThickness:.018,bevelSegments:1,curveSegments:6});
  mango.translate(0,0,-.16);
  mango.applyMatrix4(new T.Matrix4().makeBasis(
    new T.Vector3(0,1,0),new T.Vector3(0,0,1),new T.Vector3(1,0,0)));
  montar(mango,negro,piezaMovil,'Palanca');
  const indice=montar(new T.PlaneGeometry(.105,.28),blanco,piezaMovil,'Indicador');
  indice.position.set(0,.29,.282);
  indice.rotation.x=-Math.atan(.55);

  return raiz;
}

export function modelo(T,{giroFrontal=0,panelSelector=null,posicionesGiro=[]}={}){
  const raiz=crearSelector(T,giroFrontal);
  if(!panelSelector)return raiz;
  const flg=panelSelector.tipo==='flg';
  const escalaMando=flg?.85:1;
  raiz.getObjectByName('accion').scale.setScalar(escalaMando);
  const emergencia=panelSelector.tipo==='emergencia';
  const [ancho,alto]=flg?[2,2.48]:[1.96,1.96];
  const [x,y]=flg?[-.04,.28]:[0,0];
  const negro=new T.MeshStandardMaterial({color:0x20201f,roughness:.65});
  const metal=new T.MeshStandardMaterial({color:0xc8cbce,roughness:.42,metalness:.48});

  const panel=(w,h,radio,z,espesor,material,nombre,centroY=y)=>
    montarPlacaRedondeada(T,raiz,w,h,radio,z,espesor,material,nombre,x,centroY);

  panel(ancho+.10,alto+.10,emergencia?.025:flg?.11:.25,-.13,.10,negro,'Marco');
  if(flg){
    panel(1.92,.392,.08,-.026,.023,metal,'Cabecera',(190-29.5)*.008);
    panel(1.92,1.96,.08,-.026,.023,metal,'Placa',(190-182.5)*.008);
  }else if(!emergencia){
    panel(ancho,alto,.21,-.026,.023,metal,'Placa');
  }
  const perfil=[[0,-.015],[.549,-.015],[.549,.017],[.535,.033],[0,.033]];
  const cerquillo=new T.Mesh(new T.LatheGeometry(perfil.map(([r,z])=>new T.Vector2(r,z)),24),
    emergencia||flg?negro:metal);
  cerquillo.rotation.x=Math.PI/2;
  cerquillo.scale.setScalar(escalaMando);
  cerquillo.name='Cerquillo';
  raiz.add(cerquillo);

  const mapa=document.createElement('canvas');
  mapa.width=512;
  mapa.height=Math.round(512*alto/ancho);
  const ctx=mapa.getContext('2d');
  ctx.fillStyle=emergencia?'#ece9e1':'#17181a';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  function rotular(texto,px,py,tamano,anchoMaximo){
    ctx.font='bold '+tamano+'px sans-serif';
    ctx.fillText(texto,mapa.width*px,mapa.height*py,anchoMaximo);
  }
  if(flg)rotular(panelSelector.titulo,.5,.105,49,430);
  for(const {rotulo,grados,punto} of posicionesGiro){
    const a=T.MathUtils.degToRad(grados);
    const [px,py]=punto??[.5-.73*Math.sin(a)/ancho,.5-.73*Math.cos(a)/alto];
    rotular(rotulo,px,py,flg?38:emergencia?40:54,flg?116:162);
  }
  const textura=new T.CanvasTexture(mapa);
  textura.colorSpace=T.SRGBColorSpace;
  const rotulos=new T.Mesh(new T.PlaneGeometry(ancho,alto),
    new T.MeshBasicMaterial({map:textura,transparent:true,depthWrite:false}));
  rotulos.name='Rótulos';
  rotulos.position.set(x,y,emergencia?-.022:.009);
  raiz.add(rotulos);
  return raiz;
}

export function montarPlacaRedondeada(T,raiz,w,h,radio,z,espesor,material,nombre,x=0,centroY=0){
  const l=w/2,t=h/2;
  const forma=new T.Shape();
  forma.moveTo(-l+radio,-t).lineTo(l-radio,-t).quadraticCurveTo(l,-t,l,-t+radio)
    .lineTo(l,t-radio).quadraticCurveTo(l,t,l-radio,t)
    .lineTo(-l+radio,t).quadraticCurveTo(-l,t,-l,t-radio)
    .lineTo(-l,-t+radio).quadraticCurveTo(-l,-t,-l+radio,-t);
  const geo=new T.ExtrudeGeometry(forma,{depth:espesor,bevelEnabled:true,
    bevelSize:.01,bevelThickness:.006,bevelSegments:1,curveSegments:6});
  const mesh=new T.Mesh(geo,material);
  mesh.name=nombre;
  mesh.position.set(x,centroY,z);
  raiz.add(mesh);
}
