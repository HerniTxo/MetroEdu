const avisos=new Set();

export function alCargarPegatina(fn){
  avisos.add(fn);
  return ()=>avisos.delete(fn);
}

function notificar(){
  for(const fn of avisos) fn();
}

export function crearMaterialPegatina(T,{imagen,transp=false,dobleCara=false}){
  let mapa=null;
  if(typeof Image!=='undefined'){
    const url=new URL('./pegatinas/'+imagen,import.meta.url).href;
    mapa=new T.TextureLoader().load(url,tex=>{
      tex.colorSpace=T.SRGBColorSpace;
      tex.needsUpdate=true;
      notificar();
    });
    mapa.colorSpace=T.SRGBColorSpace;
  }
  return new T.MeshStandardMaterial({
    map:mapa,
    color:0xffffff,
    roughness:.45,
    metalness:.02,
    alphaTest:transp?.5:0,
    side:dobleCara?T.DoubleSide:T.FrontSide
  });
}

export function crearPegatina(T,{imagen,ancho,alto,transp=false,dobleCara=false}){
  const mat=crearMaterialPegatina(T,{imagen,transp,dobleCara});
  const mesh=new T.Mesh(new T.PlaneGeometry(ancho,alto),mat);
  mesh.name=imagen;
  return mesh;
}

export function modelo(T,ficha){
  const p=ficha.proporcion??1;
  const ancho=p>=1?1:p;
  const alto=p>=1?1/p:1;
  const raiz=new T.Group();
  raiz.add(crearPegatina(T,{imagen:ficha.imagen,ancho,alto,transp:Boolean(ficha.transp),dobleCara:true}));
  return raiz;
}
