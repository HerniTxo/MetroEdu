export const posiciones={AMBAS:0,PI:-90,PD:90,NEUTRO:180};
export const pilotos=[[-1.95,.58,'Ámbar izquierdo'],[-1.95,-.20,'Verde izquierdo'],[1.95,.58,'Ámbar derecho'],[1.95,-.20,'Verde derecho']];
const placas=[[0,-1.23,'AMBAS',0],[-1.23,0,'PI',-90],[1.23,0,'PD',90],[0,1.23,'NEUTRO',0]];
const colores=[['#76451e','#ffa523'],['#355d27','#64ed3f']];
function crear(T,reducido){
 const raiz=new T.Group(),maneta=new T.Group();maneta.name = 'accion';
 raiz.add(maneta);
 const mat=(color,roughness=.4,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const acero=mat(0x9b9d92,.34,.63),negro=mat(0x141513,.28);
 function mesh(parent,g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o}
 function torno(parent,perfil,m,x=0,y=0,z=0){
  const o=mesh(parent,new T.LatheGeometry(perfil.map(([r,a])=>new T.Vector2(r,a)),reducido?16:24),m,x,y,z);o.rotation.x=Math.PI/2;return o;
 }
 const forma=new T.Shape();
 forma.moveTo(-1.43,-1.49);forma.lineTo(1.43,-1.49);forma.quadraticCurveTo(1.52,-1.49,1.52,-1.40);forma.lineTo(1.52,1.40);forma.quadraticCurveTo(1.52,1.49,1.43,1.49);forma.lineTo(-1.43,1.49);forma.quadraticCurveTo(-1.52,1.49,-1.52,1.40);forma.lineTo(-1.52,-1.40);forma.quadraticCurveTo(-1.52,-1.49,-1.43,-1.49);
 mesh(raiz,new T.ExtrudeGeometry(forma,{depth:.085,bevelEnabled:true,bevelSize:.038,bevelThickness:.028,bevelSegments:1,curveSegments:8}),mat(0x767771,.37,.31));
 for(const [x,y,t,a] of placas){
  const c=document.createElement('canvas');c.width=256;c.height=64;
  const ctx=c.getContext('2d');ctx.fillStyle='#ded7bd';ctx.beginPath();ctx.roundRect(0,0,256,64,10);ctx.fill();
  ctx.fillStyle='#242520';ctx.font='bold 38px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,128,34);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  mesh(raiz,new T.PlaneGeometry(.98,.25),new T.MeshBasicMaterial({map,transparent:true}),x,-y,.119).rotation.z=-a*Math.PI/180;
 }
 torno(raiz,[[0,.11],[.65,.11],[.66,.19],[.62,.24],[.61,.39],[.57,.45]],mat(0x393a37,.38,.28));
 torno(maneta,[[.54,.34],[.56,.42],[.53,.81],[.48,1.02],[.457,1.068],[.315,1.068],[.31,1.02],[.21,1.02],[.18,.99],[0,.99]],negro);
 torno(maneta,[[.456,1.069],[.448,1.082],[.356,1.085],[.344,1.077],[.208,1.077],[.184,1.062]],acero);
 for(const x of [-.273,.273])torno(maneta,[[.035,1.077],[.036,1.083],[0,1.083]],negro,x,0);
 const brazo=mesh(maneta,new T.CylinderGeometry(.156,.22,1.43,reducido?14:20),acero,0,.92,.79);brazo.rotation.x=-.14;
 const centroPomo = brazo.localToWorld(new T.Vector3(0, 1, 0));
 mesh(maneta, new T.SphereGeometry(.38,reducido?14:20,reducido?8:14), negro, ...centroPomo.toArray());
 const leds=pilotos.map(([x,y],i)=>{
  torno(raiz,[[0,0],[.122,0],[.144,.027],[.12,.068],[.083,.076]],acero,x,y);
  const lente=mesh(raiz,new T.SphereGeometry(.082,reducido?10:14,reducido?6:8),mat(colores[i%2][0],.25),x,y,.062);
  lente.scale.z=.55;return lente;
 });
 return {raiz,cambiar(pos,luces){
  maneta.rotation.z=-posiciones[pos]*Math.PI/180;
  leds.forEach((obj,i)=>{
   obj.material.color.set(colores[i%2][0]);obj.material.emissive.set(colores[i%2][1]);obj.material.emissiveIntensity=luces[i]?1.22:0;
  });
 }};
}

export function modelo(T, ficha) {
 const pieza = crear(T,ficha.detalleReducido);
 pieza.cambiar(ficha.posicion, ficha.pilotos);
 return pieza.raiz;
}
