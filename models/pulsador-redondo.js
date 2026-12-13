const placa='#181617', roja='#831e20';
const perfil=[[1.03,.04],[1.025,.14],[.99,.23],[.965,.26],[.735,.26],[.705,.235],[.705,.045]];
const contorno='M-1.09 -1.6H1.09V0A1.09 1.09 0 0 1 -1.09 0Z';
const limpiar=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
export function svg(p){
 const fondo=p.placa==='roja'?roja:placa;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1.6 -1.32 3.2 3.15" role="img" aria-label="Pulsador rojo ${p.encendido?'encendido':'apagado'}, ${p.pulsado?'pulsado':'en reposo'}">
 <defs><linearGradient id="aro" x2=".8" y2="1"><stop stop-color="#f0ebdd"/><stop offset=".46" stop-color="#aaa9a1"/><stop offset="1" stop-color="#6c6d69"/></linearGradient><radialGradient id="rojo"><stop stop-color="${p.encendido?'#ff4469':'#ac1124'}"/><stop offset=".85" stop-color="${p.encendido?'#fa0730':'#780c19'}"/><stop offset="1" stop-color="#4f0914"/></radialGradient></defs>
 ${p.placa==='sin'?'':`<path d="${contorno}" transform="scale(1 -1)" fill="${fondo}" stroke="#c3b9ab" stroke-width=".017"/><text x="0" y="1.38" text-anchor="middle" fill="#faf6ee" font-family="sans-serif" font-size="${Math.min(.18,3.3/Math.max(1,p.texto.length))}">${limpiar(p.texto)}</text>`}
 <circle r="1.035" fill="#292827"/><circle r=".996" fill="url(#aro)"/><circle r=".717" fill="#2f2023"/><g data-recorrido transform="scale(${p.pulsado?.91:1})"><circle r=".694" fill="url(#rojo)"/>
 ${p.pulsado?'<circle r=".665" fill="none" stroke="#27090e" stroke-opacity=".62" stroke-width=".11"/>':''}
</g> <path d="M-.39 -.39Q-.16 -.61 .16 -.55" fill="none" stroke="#ffe0e4" stroke-opacity="${p.encendido?.47:.19}" stroke-width=".034" stroke-linecap="round"/>
 </svg>`;
}
function crear(T){
 const raiz=new T.Group();
 function torno(perfil,material){
  const m=new T.Mesh(new T.LatheGeometry(perfil.map(([r,z])=>new T.Vector2(r,z)),96),material);
  m.rotation.x=Math.PI/2;raiz.add(m);return m;
 }
 torno(perfil,new T.MeshStandardMaterial({color:0xbab9af,metalness:.48,roughness:.36,side:T.DoubleSide}));
 const lente=torno([[0,.26],[.63,.26],[.682,.25],[.695,.226],[.695,.03],[0,.03]],new T.MeshPhysicalMaterial({color:0xa90c20,roughness:.27,clearcoat:1,side:T.DoubleSide}));
 const support=new T.Shape();
 support.moveTo(-1.09,-1.6);support.lineTo(1.09,-1.6);support.lineTo(1.09,0);support.absarc(0,0,1.09,0,Math.PI,false);support.closePath();
 const base=new T.Mesh(new T.ExtrudeGeometry(support,{depth:.045,bevelEnabled:false,curveSegments:32}),new T.MeshStandardMaterial({color:placa,roughness:.42}));
 base.position.z=-.055;raiz.add(base);
 const canvas=document.createElement('canvas');canvas.width=960;canvas.height=190;
 const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const rotulo=new T.Mesh(new T.PlaneGeometry(2.06,.40),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
 rotulo.position.set(0,-1.31,-.008);raiz.add(rotulo);
 function cambiar(p){
  base.visible=rotulo.visible=p.placa!=='sin';base.material.color.set(p.placa==='roja'?roja:placa);
  lente.name = 'accion';
 lente.position.z=p.pulsado?-.17:0;
  lente.material.emissive.set(0xff032c);lente.material.emissiveIntensity=p.encendido?.88:0;
  ctx.clearRect(0,0,960,190);ctx.font='76px sans-serif';ctx.fillStyle='#fff9ef';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(p.texto,480,95,890);map.needsUpdate=true;
 }
 return {raiz,cambiar,lente};
}

export function modelo(T, ficha) {
 const pulsador = crear(T);
 pulsador.cambiar(ficha);
 return pulsador.raiz;
}
