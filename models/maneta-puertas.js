export const posiciones={AMBAS:0,PI:-90,PD:90,NEUTRO:180};
export const pilotos=[[-1.95,.58,'Ámbar izquierdo'],[-1.95,-.20,'Verde izquierdo'],[1.95,.58,'Ámbar derecho'],[1.95,-.20,'Verde derecho']];
const placas=[[0,-1.23,'AMBAS',0],[-1.23,0,'PI',-90],[1.23,0,'PD',90],[0,1.23,'NEUTRO',0]];
const colores=[['#76451e','#ffa523'],['#355d27','#64ed3f']];
function frontal(pos='NEUTRO',luces=[]){
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2.34 -2.52 4.68 5.04" role="img" aria-label="Maneta en ${pos}">
 <defs><linearGradient id="placa" x2="1" y2="1"><stop stop-color="#8f9290"/><stop offset="1" stop-color="#565755"/></linearGradient><linearGradient id="metal" x2="1" y2="0"><stop stop-color="#6c706f"/><stop offset=".46" stop-color="#c5c6bf"/><stop offset="1" stop-color="#727573"/></linearGradient><radialGradient id="pomo" cx=".28" cy=".22"><stop stop-color="#555754"/><stop offset=".52" stop-color="#272825"/><stop offset="1" stop-color="#090a09"/></radialGradient></defs>
 <rect x="-1.56" y="-1.55" width="3.12" height="3.1" rx=".15" fill="url(#placa)" stroke="#afaea6" stroke-width=".046"/>
 <rect x="-1.48" y="-1.47" width="2.96" height="2.94" rx=".12" fill="none" stroke="#cbc9bd" stroke-opacity=".46" stroke-width=".018"/>
 ${placas.map(([x,y,t,a])=>`<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-.49" y="-.125" width=".98" height=".25" rx=".043" fill="#e0dac4"/><text y=".051" text-anchor="middle" fill="#262722" font-size=".15" font-family="sans-serif" font-weight="700">${t}</text></g>`).join('')}
 ${pilotos.map(([x,y],i)=>`<g transform="translate(${x} ${-y})"><circle r=".136" fill="#282b2a" stroke="#949893" stroke-width=".042"/><circle r=".082" fill="${colores[i%2][Number(Boolean(luces[i]))]}"/>${luces[i]?'<circle cx="-.025" cy="-.025" r=".027" fill="#fffbd7"/>':''}</g>`).join('')}
 <circle r=".62" fill="#2d2e2b" stroke="#70736e" stroke-width=".06"/>
 <g class="palanca" transform="rotate(${posiciones[pos]})"><path d="M-.238 -.22L-.158 -1.72H.158L.238 -.22Z" fill="url(#metal)" stroke="#515450" stroke-width=".024"/>
 <circle cy="-1.91" r=".38" fill="url(#pomo)" stroke="#4d504a" stroke-width=".022"/>
 <circle r=".485" fill="url(#pomo)" stroke="#92938a" stroke-width=".035"/><circle r=".333" fill="#868780" stroke="#aaa99e" stroke-width=".023"/><circle r=".186" fill="#20201d" stroke="#55574f" stroke-width=".03"/><circle cx="-.253" r=".033" fill="#121311"/><circle cx=".253" r=".033" fill="#121311"/></g>
 </svg>`;
}
function crear(T){
 const raiz=new T.Group(),maneta=new T.Group();maneta.name = 'accion';
 raiz.add(maneta);
 const mat=(color,roughness=.4,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const acero=mat(0x9b9d92,.34,.63),negro=mat(0x141513,.28);
 function mesh(parent,g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o}
 function torno(parent,perfil,m,x=0,y=0,z=0){
  const o=mesh(parent,new T.LatheGeometry(perfil.map(([r,a])=>new T.Vector2(r,a)),72),m,x,y,z);o.rotation.x=Math.PI/2;return o;
 }
 const forma=new T.Shape();
 forma.moveTo(-1.43,-1.49);forma.lineTo(1.43,-1.49);forma.quadraticCurveTo(1.52,-1.49,1.52,-1.40);forma.lineTo(1.52,1.40);forma.quadraticCurveTo(1.52,1.49,1.43,1.49);forma.lineTo(-1.43,1.49);forma.quadraticCurveTo(-1.52,1.49,-1.52,1.40);forma.lineTo(-1.52,-1.40);forma.quadraticCurveTo(-1.52,-1.49,-1.43,-1.49);
 mesh(raiz,new T.ExtrudeGeometry(forma,{depth:.085,bevelEnabled:true,bevelSize:.038,bevelThickness:.028,bevelSegments:3}),mat(0x767771,.37,.31));
 for(const [x,y,t,a] of placas){
  const c=document.createElement('canvas');c.width=420;c.height=106;
  const ctx=c.getContext('2d');ctx.fillStyle='#ded7bd';ctx.beginPath();ctx.roundRect(0,0,420,106,16);ctx.fill();
  ctx.fillStyle='#242520';ctx.font='bold 62px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,210,56);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  mesh(raiz,new T.PlaneGeometry(.98,.25),new T.MeshBasicMaterial({map,transparent:true}),x,-y,.119).rotation.z=-a*Math.PI/180;
 }
 torno(raiz,[[0,.11],[.65,.11],[.66,.19],[.62,.24],[.61,.39],[.57,.45]],mat(0x393a37,.38,.28));
 torno(maneta,[[.54,.34],[.56,.42],[.53,.81],[.48,1.02],[.457,1.068],[.315,1.068],[.31,1.02],[.21,1.02],[.18,.99],[0,.99]],negro);
 torno(maneta,[[.456,1.069],[.448,1.082],[.356,1.085],[.344,1.077],[.208,1.077],[.184,1.062]],acero);
 for(const x of [-.273,.273])torno(maneta,[[.035,1.077],[.036,1.083],[0,1.083]],negro,x,0);
 const brazo=mesh(maneta,new T.CylinderGeometry(.156,.22,1.43,48),acero,0,.92,.79);brazo.rotation.x=-.14;
 const centroPomo = brazo.localToWorld(new T.Vector3(0, 1, 0));
 mesh(maneta, new T.SphereGeometry(.38,48,32), negro, ...centroPomo.toArray());
 const leds=pilotos.map(([x,y],i)=>{
  torno(raiz,[[0,0],[.122,0],[.144,.027],[.12,.068],[.083,.076]],acero,x,y);
  const lente=mesh(raiz,new T.SphereGeometry(.082,32,20),mat(colores[i%2][0],.25),x,y,.062);
  lente.scale.z=.55;return lente;
 });
 return {raiz,cambiar(pos,luces){
  maneta.rotation.z=-posiciones[pos]*Math.PI/180;
  leds.forEach((obj,i)=>{
   obj.material.color.set(colores[i%2][0]);obj.material.emissive.set(colores[i%2][1]);obj.material.emissiveIntensity=luces[i]?1.22:0;
  });
 }};
}

export function svg(ficha) { return frontal(ficha.posicion, ficha.pilotos); }
export function modelo(T, ficha) {
 const pieza = crear(T);
 pieza.cambiar(ficha.posicion, ficha.pilotos);
 return pieza.raiz;
}
