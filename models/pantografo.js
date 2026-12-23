function crear(T,reducido){
 const raiz=new T.Group(),cabeza=new T.Group();raiz.add(cabeza);
 function torno(parent,perfil,color,roughness){
  const m=new T.Mesh(new T.LatheGeometry(perfil.map(([r,z])=>new T.Vector2(r,z)),reducido?20:96),new T.MeshPhysicalMaterial({color,roughness,clearcoat:.65,side:T.DoubleSide}));
  m.rotation.x=Math.PI/2;parent.add(m);
 }
 torno(raiz,[[0,.03],[.77,.03],[.795,.071],[.779,.14],[.709,.19],[.699,.56],[.66,.60],[.65,.45]],0x251d1a,.44);
 torno(cabeza,[[.627,.43],[.674,.44],[.71,.54],[.744,.70],[.741,.80],[.717,.853],[.666,.885],[.547,.897],[0,.903]],0x101112,.22);
 const forma=new T.Shape();
 forma.moveTo(-1.08,-1.53);forma.lineTo(1.08,-1.53);forma.lineTo(1.08,-.04);forma.absarc(0,-.04,1.08,0,Math.PI,false);forma.closePath();
 const placa=new T.Mesh(new T.ExtrudeGeometry(forma,{depth:.052,bevelEnabled:false,curveSegments:32}),new T.MeshStandardMaterial({color:0xab301e,roughness:.48}));raiz.add(placa);
 const canvas=document.createElement('canvas');canvas.width=960;canvas.height=190;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#fff5e3';ctx.font='bold 92px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('PANTÓGRAFO',480,95,890);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const rotulo=new T.Mesh(new T.PlaneGeometry(1.86,.37),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));rotulo.position.set(0,-1.19,.055);raiz.add(rotulo);
 return {raiz,cabeza,cambiar(pulsada){cabeza.position.z=pulsada?-.18:0}};
}

export function modelo(T, ficha) {
 const seta = crear(T,ficha.detalleReducido);
 seta.cabeza.name = 'accion';
 seta.cambiar(ficha.pulsado);
 return seta.raiz;
}
