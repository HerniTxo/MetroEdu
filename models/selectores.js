export const rotulos={limpia:['0','1','2','3'],modo:['NORM.','MAN','ACOP.']};
function angulo(tipo, posicion) {
 const [x,y]=puntos[tipo][posicion];
 return Math.atan2(x, (tipo==='limpia'?.08:.23)-y)*180/Math.PI;
}
const placa='M-1.42 -.99Q0 -1.60 1.42 -.99L.95 1.22H-.95Z';
export const puntos={limpia:[[0,-.806],[.88,-.47],[.98,.14],[.75,.79]],modo:[[-.91,-.77],[0,-1.03],[.91,-.77]]};
function crear(T,tipo){
 const g=new T.Group(),mando=new T.Group();mando.name = 'accion';
 g.add(mando);
 const limpia=tipo==='limpia', centro=limpia?-.08:-.23;
 const mate=(color,roughness=.47)=>new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide});
 const negro=mate(0x171817,.29);
 function mesh(parent,geo,mat,x,y,z){
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;
 }
 const forma=new T.Shape();
 forma.moveTo(-1.42,.99);forma.quadraticCurveTo(0,1.60,1.42,.99);forma.lineTo(.95,-1.22);forma.lineTo(-.95,-1.22);forma.closePath();
 mesh(g,new T.ExtrudeGeometry(forma,{depth:.045,bevelEnabled:true,bevelSize:.014,bevelThickness:.012}),mate(0x161615),0,0,0);
 function torno(parent,perfil,mat,x,y,z){
  const m=mesh(parent,new T.LatheGeometry(perfil.map(([r,h])=>new T.Vector2(r,h)),64),mat,x,y,z);
  m.rotation.x=Math.PI/2;return m;
 }
 if(limpia){
  torno(g,[[.68,.04],[.68,.23],[.663,.28],[.614,.28]],mate(0x8c6637),0,centro,0);
  torno(g,[[.63,.24],[.633,.282],[.603,.312],[.54,.312]],mate(0xd0c3a6),0,centro,0);
 }else{
  const marco=new T.Shape();
  marco.moveTo(-.61,-.61);marco.lineTo(.61,-.61);marco.lineTo(.61,.61);marco.lineTo(-.61,.61);marco.closePath();
  mesh(g,new T.ExtrudeGeometry(marco,{depth:.18,bevelEnabled:true,bevelSize:.074,bevelThickness:.075,bevelSegments:1}),mate(0xbcbcaf),0,centro,.11);
 }
 mando.position.y=centro;
 torno(mando,[[0,.20],[.536,.20],[.54,.30],[.511,.37],[.46,.39],[0,.39]],negro,0,0,0);
 const perfil=new T.Shape();perfil.moveTo(-.159,-.40);perfil.lineTo(.159,-.40);perfil.lineTo(.135,.38);perfil.lineTo(-.135,.38);perfil.closePath();
 mesh(mando,new T.ExtrudeGeometry(perfil,{depth:.32,bevelEnabled:true,bevelSize:.028,bevelThickness:.028,bevelSegments:3}),negro,0,0,.37);
 mesh(mando,new T.BoxGeometry(.012,.56,.009),mate(0x676863),0,-.015,.718);
 const marca=new T.Shape();
 marca.moveTo(-.067,.272);marca.lineTo(.067,.272);marca.lineTo(.067,.335);
 marca.lineTo(0,.388);marca.lineTo(-.067,.335);marca.closePath();
 mesh(mando,new T.ShapeGeometry(marca),new T.MeshBasicMaterial({color:0xfffdf3}),0,0,.722);
 const lienzo=document.createElement('canvas');lienzo.width=1024;lienzo.height=1024;
 const ctx=lienzo.getContext('2d');ctx.translate(512,512);ctx.scale(1024/3.38,1024/3.38);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#eee2c3';ctx.font='bold .175px sans-serif';
 if(limpia)ctx.fillText('LIMPIAPARABRISAS',0,-1.038);
 rotulos[tipo].forEach((r,i)=>ctx.fillText(r,...puntos[tipo][i]));
 const map=new T.CanvasTexture(lienzo);map.colorSpace=T.SRGBColorSpace;
 mesh(g,new T.PlaneGeometry(3.38,3.38),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),0,0,.063);
 return {raiz:g,mando,cambiar(pos,pulsado){mando.rotation.z=-angulo(tipo,pos)*Math.PI/180;mando.position.z=limpia&&pulsado?-.095:0}};
}

export function modelo(T, ficha) {
 const selector = crear(T, ficha.selector);
 selector.cambiar(ficha.posicion, ficha.agua);
 return selector.raiz;
}
