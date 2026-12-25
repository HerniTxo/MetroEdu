export function marcasDeCoche(unidad,coche,aislado){
  const i=unidad.coches.findIndex(p=>p.id===coche.id);
  const sentido=unidad.coches[i].sentido;
  return [[1,-sentido],[2,sentido]].flatMap(([extremo,paso])=>{
    const vecino=unidad.coches[i+paso]?.id.split('-').at(-1).toUpperCase();
    if(!vecino) return [];
    const texto=!aislado?coche.numero:vecino;
    return [{extremo,texto,vecino:aislado,x:extremo===1?1180:coche.longitud-1180}];
  });
}

export function rotuloMarca({extremo,texto,vecino},invertida){
  if(!vecino) return texto;
  const izquierda=(extremo===1)!==invertida;
  return izquierda?'← '+texto:texto+' →';
}

export function crearMarcas3D(T){
  const materiales=new Map();
  const plano=new T.PlaneGeometry(1.52,.64);
  function material(texto){
    if(!materiales.has(texto)){
      const lienzo=document.createElement('canvas');
      lienzo.width=256;
      lienzo.height=108;
      const ctx=lienzo.getContext('2d');
      ctx.font='bold 86px sans-serif';
      ctx.fillStyle='#172430';
      ctx.textAlign='center';
      ctx.textBaseline='middle';
      ctx.strokeStyle='#fff';
      ctx.lineWidth=7;
      ctx.lineJoin='round';
      ctx.strokeText(texto,128,56,228);
      ctx.fillText(texto,128,56,228);
      const mapa=new T.CanvasTexture(lienzo);
      mapa.colorSpace=T.SRGBColorSpace;
      materiales.set(texto,new T.MeshBasicMaterial({map:mapa,transparent:true,alphaTest:.02,depthWrite:false}));
    }
    return materiales.get(texto);
  }
  return {
    montar(padre,lado,marca,interior){
      const invertida=lado*(interior?-1:1)<0;
      const rotulo=rotuloMarca(marca,invertida);
      const malla=new T.Mesh(plano,material(rotulo));
      malla.position.set(marca.x/1000,1.62,lado*(interior?1.27:1.415));
      malla.rotation.y=invertida?Math.PI:0;
      malla.userData.marcaExtremo=marca.extremo;
      malla.userData.texto=marca.texto;
      malla.userData.rotulo=rotulo;
      malla.userData.interior=interior;
      malla.raycast=()=>{};
      padre.add(malla);
    },
    liberar(){
      plano.dispose();
      for(const m of materiales.values()){
        m.map.dispose();
        m.dispose();
      }
    }
  };
}
