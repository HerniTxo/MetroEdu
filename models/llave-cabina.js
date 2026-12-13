const placa='M-127 -115 Q0 -135 127 -115 Q135 -114 133 -104 L96 114 Q95 120 88 120 H-88 Q-95 120 -96 114 L-133 -104 Q-135 -114 -127 -115Z'
const asa='M-19 31 L-17 172 C-17 198 17 198 17 172 L19 31Z'
const flecha='M-28 100 Q-51 93 -64 73 L-66 84 -73 82 -70 60 -49 63 -50 70 -59 69 Q-47 85 -25 93Z'
const ranura='M-53 -12 H-28 A31 31 0 1 1 -28 12 H-53Z'
function frontal(solo,a=0,visible=1,reverso=true){
return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${solo?'-140 -80 280 300':'-225 -155 410 410'}">
<defs><linearGradient id="acero" x2=".85" y2=".6"><stop stop-color="#655948"/><stop offset=".25" stop-color="#faf1d9"/><stop offset=".48" stop-color="#918675"/><stop offset=".7" stop-color="#fff5df"/><stop offset="1" stop-color="#776e60"/></linearGradient>
<linearGradient id="negro"><stop stop-color="#070707"/><stop offset=".09" stop-color="#656363"/><stop offset=".18" stop-color="#302f2e"/><stop offset=".85" stop-color="#121213"/><stop offset="1" stop-color="#030303"/></linearGradient>
<radialGradient id="bola" cx=".31" cy=".2" r=".82"><stop stop-color="#73716e"/><stop offset=".18" stop-color="#353332"/><stop offset=".77" stop-color="#080808"/><stop offset="1" stop-color="#191817"/></radialGradient>
<filter id="sh"><feDropShadow dx="3" dy="6" stdDeviation="4" flood-opacity=".55"/></filter></defs>
${solo?'':`<path d="${placa}" fill="url(#bola)" stroke="#d3c7af" stroke-width="2" filter="url(#sh)"/>
<text y="-80" text-anchor="middle" fill="#f3e5cd" font-family="Arial,sans-serif" font-weight="bold" font-size="18">CABINA HABILITADA</text>
<path d="${flecha}" fill="#f3e5cd"/><g transform="translate(0 28)"><circle r="60" fill="url(#acero)" stroke="#49443e" stroke-width="4"/><path d="${ranura}" fill="#070605"/><rect x="-6" y="-25" width="12" height="50" fill="url(#acero)"/><circle r="13" fill="url(#acero)"/></g>`}
<g data-llavin transform="translate(0 ${solo?0:28}) rotate(${a})" opacity="${visible}" filter="url(#sh)">
<circle r="59" fill="url(#bola)"/><path d="${asa}" fill="url(#negro)" stroke="#171617"/>
${[-6,0,6].map(x=>`<path d="M${x} 141v38" stroke="#545252" stroke-linecap="round" stroke-width="3"/>`).join('')}
${solo&&reverso?'<circle r="42" fill="#242321" stroke="#514d46"/><circle r="27" fill="none" stroke="url(#acero)" stroke-width="13" stroke-dasharray="65 20"/><path d="M25 -8h21v16H25" fill="url(#acero)"/>':''}</g></svg>`
}
function construir(T,solo){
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
 function extr(parent,p,m,z,h,b=.01){return add(parent,new T.ExtrudeGeometry(p,{depth:h,bevelSegments:5,bevelSize:b,bevelThickness:b,curveSegments:48}),m,0,0,z)}
 function disc(parent,r,h,z,m){const o=add(parent,new T.CylinderGeometry(r,r,h,96),m,0,0,z);o.rotation.x=Math.PI/2;return o}
 disc(k,.58,.14,0,black)
 add(k,new T.SphereGeometry(.59,80,48),black,0,0,.052).scale.z=.48
 extr(k,path(asa),black,-.04,.32,.034)
 for(let i=-1;i<=1;i++)for(const z of [-.076,.316])add(k,new T.CapsuleGeometry(.016,.39-Math.abs(i)*.055,5,12),black,i*.064,-1.59,z)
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
 const cv=document.createElement('canvas');cv.width=1024;cv.height=160
 const ctx=cv.getContext('2d');ctx.font='bold 86px Arial';ctx.textAlign='center';ctx.fillStyle='#ffefd6';ctx.fillText('CABINA HABILITADA',512,112,1000)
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

export function svg(ficha) {
 const solo = ficha.llave === 'individual';
 return frontal(solo, ficha.angulo ?? 0, solo ? 1 : ficha.insercion ?? 0, ficha.reverso);
}
export function modelo(T, ficha) {
 const solo = ficha.llave === 'individual';
 const pieza = construir(T, solo);
 pieza.cambiar(ficha.angulo ?? 0, solo ? 1 : ficha.insercion ?? 0);
 if (solo && ficha.reverso) pieza.raiz.rotation.y = Math.PI;
 if (!solo) pieza.raiz.position.set(.32,.44,0);
 if (!solo) pieza.raiz.userData.moverLlave = pieza.cambiar;
 return pieza.raiz;
}
