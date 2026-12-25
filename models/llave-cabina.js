const placa='M-127 -115 Q0 -135 127 -115 Q135 -114 133 -104 L96 114 Q95 120 88 120 H-88 Q-95 120 -96 114 L-133 -104 Q-135 -114 -127 -115Z'
const asa='M-19 31 L-17 172 C-17 198 17 198 17 172 L19 31Z'
const flecha='M-28 100 Q-51 93 -64 73 L-66 84 -73 82 -70 60 -49 63 -50 70 -59 69 Q-47 85 -25 93Z'
function construir(T,solo,reducido){
 const raiz=new T.Group(),k=new T.Group()
 raiz.add(k)
 const mat=(color,metalness=.1,roughness=.38)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const black=mat(0x191818,.12,.25),steel=mat(0xc9bca6,.48),dark=mat(0x090808),ivory=mat(0xf6e6c6)
 function add(parent,geo,m,x,y,z){const obj=new T.Mesh(geo,m);obj.position.set(x,y,z);parent.add(obj);return obj}
 function path(d){
 const p=new T.Shape(),v=d.match(/[A-Z]|-?[0-9]+/g),n=()=>Number(v.shift())/100
 while(v.length)switch(v.shift()){
 case 'M':p.moveTo(n(),-n());break
 case 'L':p.lineTo(n(),-n());break
 case 'H':p.lineTo(n(),p.currentPoint.y);break
 case 'Q':p.quadraticCurveTo(n(),-n(),n(),-n());break
 case 'C':p.bezierCurveTo(n(),-n(),n(),-n(),n(),-n());break
 case 'Z':p.closePath()
 }return p}
 function extr(parent,p,m,z,h,b=.01){return add(parent,new T.ExtrudeGeometry(p,{depth:h,bevelSegments:1,bevelSize:b,bevelThickness:b,curveSegments:reducido?6:12}),m,0,0,z)}
 function disc(parent,r,h,z,m){const o=add(parent,new T.CylinderGeometry(r,r,h,reducido?16:24),m,0,0,z);o.rotation.x=Math.PI/2;return o}
 disc(k,.58,.14,0,black)
 add(k,new T.SphereGeometry(.59,reducido?12:20,reducido?6:12),black,0,0,.052).scale.z=.48
 extr(k,path(asa),black,-.04,.32,.034)
 const agarres=new T.InstancedMesh(new T.CapsuleGeometry(.016,1,3,6),black,6),mAg=new T.Matrix4(),pAg=new T.Vector3(),qAg=new T.Quaternion(),sAg=new T.Vector3()
 let idxAg=0
 for(let i=-1;i<=1;i++)for(const z of [-.076,.316]){
  mAg.compose(pAg.set(i*.064,-1.59,z),qAg,sAg.set(1,.39-Math.abs(i)*.055,1))
  agarres.setMatrixAt(idxAg++,mAg)
 }
 agarres.instanceMatrix.needsUpdate=true;agarres.computeBoundingBox();agarres.computeBoundingSphere();k.add(agarres)
 disc(k,.41,.054,-.092,black)
 function arc(start,len,z,h){
 const shape=new T.Shape()
 shape.absarc(0,0,.269,start,start+len,false)
 shape.absarc(0,0,.165,start+len,start,true)
 shape.closePath();extr(k,shape,steel,z,h,.006)
 }
 arc(0,Math.PI*2,-.25,.126)
 for(let i=0;i<2;i++)arc(.35+i*Math.PI,Math.PI-.7,-.49,.24)
 add(k,new T.BoxGeometry(.185,.146,.34),steel,-.338,0,-.304)
 if(!solo){
 const p=path(placa),hole=new T.Path();hole.absarc(0,-.28,.627,0,Math.PI*2,true);p.holes.push(hole)
 extr(raiz,p,mat(0x181818),-.055,.05)
 extr(raiz,path(flecha),ivory,.012,.002,.001)
 const cv=document.createElement('canvas');cv.width=512;cv.height=80
 const ctx=cv.getContext('2d');ctx.font='bold 43px Arial';ctx.textAlign='center';ctx.fillStyle='#ffefd6';ctx.fillText('CABINA HABILITADA',256,56,500)
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
 add(raiz,new T.PlaneGeometry(2.12,.331),new T.MeshBasicMaterial({map,transparent:true}),0,.86,.017)
 const base=new T.Group();raiz.add(base);base.position.y=-.28
 disc(base,.625,.18,-.087,dark)
 const ring=new T.Shape();ring.absarc(0,0,.59,0,Math.PI*2,false)
 const slot=new T.Path();slot.moveTo(-.53,.12);slot.lineTo(-.286,.12);slot.absarc(0,0,.31,Math.PI-.397,-Math.PI+.397,true);slot.lineTo(-.53,-.12);slot.closePath();ring.holes.push(slot)
 extr(base,ring,steel,.01,.055)
 add(base,new T.BoxGeometry(.113,.5,.04),steel,0,0,.034);disc(base,.123,.064,.043,steel)
 }
 return {raiz,cambiar(a,v){k.visible=v>0;k.rotation.z=-a*Math.PI/180;k.position.set(0,solo?.61:-.28,solo?0:.21+(1-v)*1.2)}}
}

export function modelo(T, ficha) {
 const solo = ficha.llave === 'individual';
 const pieza = construir(T, solo, ficha.detalleReducido);
 pieza.cambiar(ficha.angulo ?? 0, solo ? 1 : ficha.insercion ?? 0);
 if (solo && ficha.reverso) pieza.raiz.rotation.y = Math.PI;
 if (!solo) pieza.raiz.position.set(.32,.44,0);
 if (!solo) pieza.raiz.userData.moverLlave = pieza.cambiar;
 return pieza.raiz;
}
