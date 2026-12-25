function crear(T,reducido){
const raiz=new T.Group(),cabeza=new T.Group();raiz.add(cabeza);
function torno(parent,perfil,material){
 const o=new T.Mesh(new T.LatheGeometry(perfil.map(([r,z])=>new T.Vector2(r,z)),reducido?16:24),material);
 o.rotation.x=Math.PI/2;parent.add(o);return o;
}
const material=(color,roughness)=>new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide});
const amarillo=material(0xddbd14,.45);
torno(raiz,[[0,0],[1.13,0],[1.17,.029],[1.16,.093],[1.13,.14],[1.04,.23],[.92,.32],[.80,.42],[.745,.46],[.735,.58],[.705,.62],[.68,.60],[.68,.34]],amarillo);
torno(raiz,[[.655,.38],[.655,.88]],material(0x59271d,.43));
torno(cabeza,[[.62,.65],[.659,.668],[.687,.72],[.712,.91],[.711,1.055],[.69,1.125],[.637,1.18],[.547,1.217],[.395,1.238],[.2,1.246],[0,1.25]],material(0xb13722,.31));
const ranura=material(0x632110,.69);
if(!reducido){
 const ranuras=new T.InstancedMesh(new T.BoxGeometry(.033,.035,.15),ranura,16);
 const dummy=new T.Object3D();
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8;
  dummy.position.set(Math.cos(a)*.69,Math.sin(a)*.69,.815);dummy.rotation.set(0,0,a);dummy.updateMatrix();
  ranuras.setMatrixAt(i,dummy.matrix);
 }
 ranuras.instanceMatrix.needsUpdate=true;ranuras.computeBoundingBox();ranuras.computeBoundingSphere();cabeza.add(ranuras);
}
function texto(parent,str,y,z,w,h,color,fondo){
 const cv=document.createElement('canvas');cv.width=320;cv.height=100;
 const ctx=cv.getContext('2d');if(fondo){ctx.fillStyle=fondo;ctx.fillRect(0,0,320,100);ctx.strokeStyle='#e2cd9e';ctx.lineWidth=4;ctx.strokeRect(2,2,316,96)}
 ctx.fillStyle=color;ctx.font=str==='pilz'?'italic bold 72px sans-serif':'bold 51px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(str,160,52,290);
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}));m.position.set(0,y,z);parent.add(m);
}
texto(cabeza,'pilz',0,1.254,.65,.31,'#eee8df');
texto(raiz,'EMERGENCIA',-1.43,.018,1.32,.29,'#fff4e3','#ad3022');
const cv=document.createElement('canvas');cv.width=cv.height=128;
const ctx=cv.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
for(const [a,c] of [[0,'#ffffee'],[.25,'#ffffaf'],[.49,'#ffec23'],[.72,'rgba(255,176,4,.79)'],[1,'rgba(255,162,0,0)']])g.addColorStop(a,c);
ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,side:T.DoubleSide});
const luces=new T.Group();raiz.add(luces);
const leds=new T.InstancedMesh(new T.PlaneGeometry(.45,.44),mat,8);
const dummyL=new T.Object3D();
for(let i=0;i<8;i++){
 const a=i*Math.PI/4;
 dummyL.rotation.set(0,.69,a,'ZYX');dummyL.position.set(.946*Math.cos(a),.946*Math.sin(a),.324);dummyL.updateMatrix();
 leds.setMatrixAt(i,dummyL.matrix);
}
leds.instanceMatrix.needsUpdate=true;leds.computeBoundingBox();leds.computeBoundingSphere();luces.add(leds);
function cambiar(pulsada){
 cabeza.name = 'accion';
 cabeza.position.z=pulsada?-.18:0;
 luces.visible=pulsada;
 amarillo.emissive.set(0xff9b09);amarillo.emissiveIntensity=pulsada?.36:0;
}
return {raiz,cabeza,cambiar};
}

export function modelo(T, ficha) {
 const seta = crear(T,ficha.detalleReducido);
 seta.cambiar(ficha.pulsado);
 return seta.raiz;
}
