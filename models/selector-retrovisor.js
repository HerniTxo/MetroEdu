const fijas={izquierdo:270,abajo:180,derecho:90};
export function estado(pos,mantener){
 const abierto=mantener&&pos!=='abajo'?pos:null;
 return {abierto,angulo:fijas[pos]+(abierto?(pos==='izquierdo'?45:-45):0)};
}
const flechas='<path d="M66 159L47 177L66 194L73 186L62 177L73 167Z M234 159L253 177L234 194L227 186L238 177L227 167Z M108 245L83 232L96 222L96 229L122 233L119 244L106 241Z M192 245L217 232L204 222L204 229L178 233L181 244L194 241Z" fill="#ddd2ad"/>';
function crear(T){
 const raiz=new T.Group(),mando=new T.Group();mando.name = 'accion';
 raiz.add(mando);mando.position.y=-.20;
 const negro=new T.MeshStandardMaterial({color:0x171715,roughness:.235});
 function mesh(parent,g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o}
 function placa(w,h,r,parent,y,z,d,mat){
 const a=w/2-r,b=h/2-r,shape=new T.Shape();
 shape.moveTo(-a,-b);shape.lineTo(a,-b);shape.lineTo(a,b);shape.lineTo(-a,b);shape.closePath();
 const geo=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelSize:r,bevelThickness:r*.6,bevelSegments:3});
 return mesh(parent,geo,mat,0,y,z);
 }
 placa(2.70,2.70,.10,raiz,0,0,.16,negro);
 const cara=document.createElement('canvas');cara.width=cara.height=800;
 const ctx=cara.getContext('2d');ctx.scale(800/300,800/300);
 ctx.fillStyle='#ded1ac';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 16px sans-serif';ctx.fillText('RETROVISOR',150,58);
 ctx.fill(new Path2D(flechas.split('"')[1]));
 ctx.strokeStyle='#615a48';ctx.lineWidth=1.6;ctx.strokeRect(21,21,258,258);
 const map=new T.CanvasTexture(cara);map.colorSpace=T.SRGBColorSpace;
 mesh(raiz,new T.PlaneGeometry(3,3),new T.MeshBasicMaterial({map,transparent:true}),0,0,.224);
 function cilindro(parent,r,d,x,y,z,mat){
 const o=mesh(parent,new T.CylinderGeometry(r,r,d,64),mat,x,y,z);o.rotation.x=Math.PI/2;return o;
 }
 cilindro(raiz,.61,.12,0,-.2,.28,negro);
 cilindro(mando,.535,.12,0,0,.38,negro);
 const grip=new T.Shape();
 grip.moveTo(-.49,.42);grip.lineTo(.40,.42);grip.lineTo(.73,1.30);
 grip.quadraticCurveTo(.75,1.35,.68,1.36);grip.lineTo(-.47,1.36);
 grip.quadraticCurveTo(-.53,1.36,-.53,1.30);grip.closePath();
 const geo=new T.ExtrudeGeometry(grip,{depth:.33,bevelEnabled:true,bevelSize:.034,bevelThickness:.033,bevelSegments:3});
 geo.applyMatrix4(new T.Matrix4().set(0,0,1,-.165,1,0,0,0,0,1,0,0,0,0,0,1));
 mesh(mando,geo,negro);
 cilindro(mando,.076,.019,0,.30,1.401,new T.MeshStandardMaterial({color:0x9c9284,metalness:.65,roughness:.42}));
 mesh(mando,new T.BoxGeometry(.091,.018,.009),negro,0,.30,1.415).rotation.z=.62;
 return {raiz,cambiar(pos,mantener){mando.rotation.z=-estado(pos,mantener).angulo*Math.PI/180}};
}

export function modelo(T, ficha) {
 const pieza = crear(T);
 pieza.cambiar(ficha.posicion, ficha.mantener);
 return pieza.raiz;
}
