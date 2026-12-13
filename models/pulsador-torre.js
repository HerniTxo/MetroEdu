const placa='#181617', roja='#831e20';
const perfil=[[1.03,.015],[1.065,.07],[1.03,.14],[.96,.16],[.955,.65],[.947,.71],[.9,.75],[.749,.75],[.707,.714],[.707,.48]];
const contorno='M-1.09 -1.6H1.09V0A1.09 1.09 0 0 1 -1.09 0Z';
const limpiar=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
export function svg(p){
 const fondo=p.placa==='roja'?roja:placa;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1.6 -1.32 3.2 3.15" role="img" aria-label="Pulsador rojo ${p.encendido?'encendido':'apagado'}, ${p.pulsado?'pulsado':'en reposo'}">
 <defs><linearGradient id="aro" x2=".8" y2="1"><stop stop-color="#f0ebdd"/><stop offset=".46" stop-color="#aaa9a1"/><stop offset="1" stop-color="#6c6d69"/></linearGradient><radialGradient id="rojo"><stop stop-color="${p.encendido?'#ff4469':'#ac1124'}"/><stop offset=".85" stop-color="${p.encendido?'#fa0730':'#780c19'}"/><stop offset="1" stop-color="#4f0914"/></radialGradient></defs>
 ${(p.proteccion==='sin'||p.placa==='sin')?'':`<path d="${contorno}" transform="scale(1 -1)" fill="${fondo}" stroke="#c3b9ab" stroke-width=".017"/><text x="0" y="1.38" text-anchor="middle" fill="#faf6ee" font-family="sans-serif" font-size="${Math.min(.18,3.3/Math.max(1,p.texto.length))}">${limpiar(p.texto)}</text>`}
 <circle r="1.035" fill="#292827"/><circle r=".996" fill="url(#aro)"/><circle r=".717" fill="#2f2023"/><g data-recorrido transform="scale(${p.pulsado?.91:1})"><circle r=".694" fill="url(#rojo)"/>
 ${p.pulsado?'<circle r=".665" fill="none" stroke="#27090e" stroke-opacity=".62" stroke-width=".11"/>':''}
</g> ${p.proteccion==='cerrada'?'<path d="M-.91 -1.02H.91L1.12 -.65V.57L.8 .99H-.8L-1.12 .57V-.65Z" fill="#e1efff" fill-opacity=".12" stroke="#e4eef7" stroke-width=".046"/>':p.proteccion==='abierta'?'<path d="M-.89 -.98H.89L.99 -1.22H-.99Z" fill="#d2e0ea" fill-opacity=".4" stroke="#f1f7fc" stroke-width=".027"/>':''}
 <path d="M-.39 -.39Q-.16 -.61 .16 -.55" fill="none" stroke="#ffe0e4" stroke-opacity="${p.encendido?.47:.19}" stroke-width=".034" stroke-linecap="round"/>
 </svg>`;
}
function crear(T){
 const raiz=new T.Group();
 function torno(perfil,material){
  const m=new T.Mesh(new T.LatheGeometry(perfil.map(([r,z])=>new T.Vector2(r,z)),96),material);
  m.rotation.x=Math.PI/2;raiz.add(m);return m;
 }
 torno(perfil,new T.MeshStandardMaterial({color:0xbab9af,metalness:.48,roughness:.36,side:T.DoubleSide}));
 const lente=torno([[0,.75],[.63,.75],[.682,.74],[.695,.716],[.695,.51],[0,.51]],new T.MeshPhysicalMaterial({color:0xa90c20,roughness:.27,clearcoat:1,side:T.DoubleSide}));
 const soporte=new T.Group(), bisagra=new T.Group();
 bisagra.name = 'metacrilato';
 raiz.add(soporte);soporte.add(bisagra);bisagra.position.set(0,1.08,.22);
 const cristal=new T.MeshPhysicalMaterial({color:0xe6f3ff,roughness:.20,transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide});
 const borde=cristal.clone();borde.opacity=.58;
 function pieza(parent,geo,mat,x,y,z){
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;
 }
 const marco=torno([[1.08,.015],[1.14,.055],[1.14,.11],[1.07,.15]],borde);
 soporte.add(marco);
 for(const x of [-.79,.79]){
  pieza(soporte,new T.BoxGeometry(.30,.27,.25),borde,x,1.06,.12);
  pieza(bisagra,new T.BoxGeometry(.25,.13,.67),borde,x,-.035,.30);
 }
 const perno=pieza(soporte,new T.CylinderGeometry(.065,.065,1.9,24),new T.MeshStandardMaterial({color:0x85857f}),0,1.08,.22);
 perno.rotation.z=Math.PI/2;
 const vertices=[[-.88,1.02],[.88,1.02],[1.11,.65],[1.11,-.52],[.76,-.99],[-.76,-.99],[-1.11,-.52],[-1.11,.65]];
 const forma=new T.Shape(vertices.map(([x,y])=>new T.Vector2(x,y-1.08)));
 forma.closePath();
 const tapa=pieza(bisagra,new T.ExtrudeGeometry(forma,{depth:.085,bevelEnabled:true,bevelThickness:.033,bevelSize:.034,bevelSegments:2}),cristal,0,0,.62);
 tapa.add(new T.LineSegments(new T.EdgesGeometry(tapa.geometry,35),new T.LineBasicMaterial({color:0xf0f6ff,transparent:true,opacity:.67})));
 pieza(bisagra,new T.BoxGeometry(.39,.17,.19),borde,0,-2.07,.66);
 const canvas=document.createElement('canvas');canvas.width=960;canvas.height=190;
 const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const rotulo=pieza(raiz,new T.PlaneGeometry(2.2,.43),new T.MeshBasicMaterial({map}),0,-1.47,.014);
 function cambiar(p){
  soporte.visible=p.proteccion!=='sin';bisagra.rotation.x=p.proteccion==='abierta'?-1.66:0;
  rotulo.visible=p.proteccion!=='sin'&&p.placa!=='sin';
  lente.name = 'accion';
 lente.position.z=p.pulsado&&p.proteccion!=='cerrada'?-.16:0;
  lente.material.emissive.set(0xff1649);lente.material.emissiveIntensity=p.encendido?1.12:0;
  ctx.fillStyle=p.placa==='roja'?roja:placa;ctx.fillRect(0,0,960,190);
  ctx.strokeStyle='#c2b9ae';ctx.lineWidth=7;ctx.strokeRect(4,4,952,182);
  ctx.font='74px sans-serif';ctx.fillStyle='#fff9ef';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(p.texto,480,95,890);map.needsUpdate=true;
 }
 return {raiz,cambiar,lente};
}

export function modelo(T, ficha) {
 const pulsador = crear(T);
 pulsador.cambiar(ficha);
 return pulsador.raiz;
}
