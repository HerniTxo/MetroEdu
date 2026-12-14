function crear(T){
const raiz=new T.Group(),palanca=new T.Group();palanca.name = 'accion';
 const centroRanura = -.345;
 raiz.add(palanca);palanca.position.set(0,centroRanura,.15);
function box(parent,w,h,d,x,y,z,color,b=.02){
 const a=w/2-b,k=h/2-b,shape=new T.Shape();
 shape.moveTo(-a,-k);shape.lineTo(a,-k);shape.lineTo(a,k);shape.lineTo(-a,k);shape.closePath();
 const geo=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b*.65,bevelSegments:3});geo.center();
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.43}));m.position.set(x,y,z);parent.add(m);return m;
}
box(raiz,1.66,3.74,.085,0,0,0,0xb4a17a);
box(raiz,1.58,3.66,.056,0,0,.052,0x272621);
box(raiz,.77,1.79,.035,0,centroRanura,.088,0xb4a17a);
box(raiz,.724,1.739,.025,0,centroRanura,.107,0x090a09);
box(palanca,.48,.30,.64,0,0,.28,0x171816);
box(palanca,.85,.66,.16,0,0,.62,0x252522,.047);
box(palanca,.012,.51,.008,0,0,1.055,0x51514a,.003);
const cv=document.createElement('canvas');cv.width=720;cv.height=285;
const ctx=cv.getContext('2d');ctx.fillStyle='#e8d9b4';ctx.font='bold 95px sans-serif';ctx.textAlign='center';ctx.fillText('SEÑALES',360,106);ctx.fillText('ACUSTICAS',360,224);
const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
const t=new T.Mesh(new T.PlaneGeometry(1.48,.586),new T.MeshBasicMaterial({map,transparent:true}));t.position.set(0,1.085,.103);raiz.add(t);
return {raiz,cambiar(p){palanca.rotation.x=p*.68}};
}

export function modelo(T, ficha) {
 const pieza = crear(T);
 pieza.cambiar(ficha.posicion);
 return pieza.raiz;
}
