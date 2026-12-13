export function svg({pulsado: pulsada}){
const luces=Array.from({length:8},(_,i)=>'<circle cx="'+(.91*Math.cos(i*Math.PI/4))+'" cy="'+(.91*Math.sin(i*Math.PI/4))+'" r=".22" fill="url(#led)"/>').join('');
return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1.5 -1.35 3 3.04" role="img" aria-label="Seta ${pulsada?'pulsada con base iluminada':'en reposo'}">
<defs><radialGradient id="amarillo"><stop stop-color="#ffe836"/><stop offset="1" stop-color="${pulsada?'#f6a20a':'#b29b11'}"/></radialGradient><radialGradient id="cabeza" cx=".28" cy=".21" r=".82"><stop stop-color="#e76142"/><stop offset=".54" stop-color="#ba361e"/><stop offset="1" stop-color="#7f2315"/></radialGradient><radialGradient id="led"><stop offset=".18" stop-color="#ffffdf"/><stop offset=".49" stop-color="#fff54a"/><stop offset="1" stop-color="#ffbf08" stop-opacity="0"/></radialGradient></defs>
<circle r="1.17" fill="#4a3e15"/><circle r="1.145" fill="url(#amarillo)"/>${pulsada?luces:''}
<circle r=".735" fill="#c6a324"/><g data-recorrido transform="scale(${pulsada?.91:1})"><circle r=".689" fill="url(#cabeza)" stroke="#823120" stroke-width=".023"/>
<text y=".09" text-anchor="middle" fill="#efe9e2" font-family="sans-serif" font-weight="800" font-style="italic" font-size=".245">pilz</text>
</g><rect x="-.67" y="1.3" width="1.34" height=".29" rx=".06" fill="#ad3022" stroke="#dac69d" stroke-width=".018"/>
<text y="1.488" text-anchor="middle" fill="#fff6e8" font-family="sans-serif" font-weight="700" font-size=".129">EMERGENCIA</text></svg>`;
}
function crear(T){
const raiz=new T.Group(),cabeza=new T.Group();raiz.add(cabeza);
function torno(parent,perfil,material){
 const o=new T.Mesh(new T.LatheGeometry(perfil.map(([r,z])=>new T.Vector2(r,z)),96),material);
 o.rotation.x=Math.PI/2;parent.add(o);return o;
}
const material=(color,roughness)=>new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide});
const amarillo=material(0xddbd14,.45);
torno(raiz,[[0,0],[1.13,0],[1.17,.029],[1.16,.093],[1.13,.14],[1.04,.23],[.92,.32],[.80,.42],[.745,.46],[.735,.58],[.705,.62],[.68,.60],[.68,.34]],amarillo);
torno(raiz,[[.655,.38],[.655,.88]],material(0x59271d,.43));
torno(cabeza,[[.62,.65],[.659,.668],[.687,.72],[.712,.91],[.711,1.055],[.69,1.125],[.637,1.18],[.547,1.217],[.395,1.238],[.2,1.246],[0,1.25]],material(0xb13722,.31));
const ranura=material(0x632110,.69);
for(let i=0;i<16;i++){
 const a=i*Math.PI/8;
 const m=new T.Mesh(new T.BoxGeometry(.033,.035,.15),ranura);
 m.position.set(Math.cos(a)*.69,Math.sin(a)*.69,.815);m.rotation.z=a;cabeza.add(m);
}
function texto(parent,str,y,z,w,h,color,fondo){
 const cv=document.createElement('canvas');cv.width=640;cv.height=200;
 const ctx=cv.getContext('2d');if(fondo){ctx.fillStyle=fondo;ctx.fillRect(0,0,640,200);ctx.strokeStyle='#e2cd9e';ctx.lineWidth=7;ctx.strokeRect(4,4,632,192)}
 ctx.fillStyle=color;ctx.font=str==='pilz'?'italic bold 145px sans-serif':'bold 102px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(str,320,104,580);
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
for(let i=0;i<8;i++){
 const a=i*Math.PI/4;
 const led=new T.Mesh(new T.PlaneGeometry(.45,.44),mat);led.rotation.set(0,.69,a,'ZYX');
 led.position.set(.946*Math.cos(a),.946*Math.sin(a),.324);luces.add(led);
}
function cambiar(pulsada){
 cabeza.name = 'accion';
 cabeza.position.z=pulsada?-.18:0;
 luces.visible=pulsada;
 amarillo.emissive.set(0xff9b09);amarillo.emissiveIntensity=pulsada?.36:0;
}
return {raiz,cabeza,cambiar};
}

export function modelo(T, ficha) {
 const seta = crear(T);
 seta.cambiar(ficha.pulsado);
 return seta.raiz;
}
