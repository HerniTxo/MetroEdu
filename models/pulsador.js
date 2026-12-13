let instancia = 0;
function lenteSVG(p,lente=false){
 const c=p.color,on=p.encendido
 const id = 'piloto-' + ++instancia
 const lineas = p.texto.filter(Boolean).slice(0,3)
 const paso = lineas.length === 3 ? 83 : 94
 const label=lineas.map((s,i)=>{
 const w=Math.min(334,s.length*36)
 return '<text x="240" y="'+(155 + (i - (lineas.length-1)/2)*paso)+'" textLength="'+w+'" lengthAdjust="spacingAndGlyphs" dominant-baseline="central">'+s.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</text>'
 }).join('')
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${lente?960:1200}" height="${lente?620:840}" viewBox="${lente?'0 0 480 310':'-60 -55 600 420'}">
 <defs>
 <radialGradient id="${id}-luz" r="68%">
   <stop stop-color="${on?'white':'black'}" stop-opacity="${on ? .92 : .36}"/>
   <stop offset=".58" stop-color="${on?'white':'black'}" stop-opacity="${on ? .66 : .31}"/>
   <stop offset="1" stop-color="${on?'white':'black'}" stop-opacity="${on ? .1 : .22}"/>
 </radialGradient>
 <linearGradient id="${id}-borde" x2="0" y2="1"><stop stop-color="white" stop-opacity=".55"/><stop offset=".04" stop-opacity=".35"/><stop offset=".48" stop-opacity=".08"/><stop offset=".94" stop-opacity=".42"/><stop offset="1" stop-color="white" stop-opacity=".28"/></linearGradient></defs>
 ${lente?'':'<rect x="-60" y="-55" width="600" height="420" rx="8" fill="#121419"/><path d="M-57 -54H537L504 -22H-24Z" fill="#657080"/><path d="M-60 -50L-25 -20V330L-60 360Z" fill="#343840"/><path d="M540 -50L505 -20V330L540 360Z" fill="#25272c"/><rect x="-14" y="-12" width="508" height="337" fill="#070809"/>'}
 <rect width="480" height="310" rx="6" fill="${c}"/><rect width="480" height="310" rx="6" fill="url(#${id}-borde)"/>
 <rect x="17" y="17" width="446" height="276" fill="${c}"/>
 <rect x="17" y="17" width="446" height="276" fill="url(#${id}-luz)" stroke="${on?"white":"#341700"}" stroke-opacity="${on ? .88 : .44}" stroke-width="5"/>
 <path d="M7 287V6H473M24 25H456" stroke="white" stroke-opacity=".46" stroke-width="3" fill="none"/>
 <g font-family="Arial,sans-serif" font-size="${lineas.length===3?68:80}" font-weight="500" text-anchor="middle" fill="#211710">${label}</g></svg>`
}
export function svg(p){
 const abierta=p.tapa==='abierta', k=p.pulsado?.94:1
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-145 -210 770 650">
 <rect x="-33" y="-25" width="546" height="360" rx="9" fill="#121419"/>
 <path d="M-30 -22H510L498 -11H-17Z" fill="#606774"/>
 <g data-recorrido transform="translate(240 155) scale(${k}) translate(-240 -155)">${lenteSVG(p,true).replace('960','480').replace('620','310')}</g>
 ${p.tapa==='sin'?'':`<rect x="-45" y="-90" width="570" height="78" rx="10" fill="#1e222b"/>
 <g data-recorrido transform="translate(0 -57) scale(1 ${abierta?-.31:1})" stroke="#f8fcff">
 <rect x="-45" y="0" width="570" height="407" rx="9" fill="#dbeaff" fill-opacity=".19" stroke-width="8"/>
 <path d="M-35 45H513V397H-35Z" fill="none" stroke="#c3d0db" stroke-width="10"/>
 <path d="M-40 335L300 40H382L-40 404Z" fill="white" opacity=".14"/>
 <path d="M-45 397H525L533 415H-53Z" fill="#d6e5f1" fill-opacity=".38" stroke-width="4"/>
 <circle cx="240" cy="386" r="7" fill="#8a959d" stroke-width="2"/></g>
 <rect x="26" y="-85" width="428" height="62" rx="8" fill="#bfced9" stroke="#fff" stroke-width="4"/>
 <path d="M35 -68H445" stroke="#fff" stroke-width="7"/>`}
 </svg>`
}
export function crear(T){
 const root=new T.Group(),key=new T.Group(),guard=new T.Group(),lid=new T.Group()
 root.add(key,guard);guard.add(lid);lid.position.set(0,2.14,1.63)
 const dark=new T.MeshStandardMaterial({color:0x24262c,roughness:.36})
 const glass=new T.MeshPhongMaterial({color:0xe1f4ff,transparent:true,opacity:.18,depthWrite:false,shininess:85})
 const edge=glass.clone();edge.opacity=.46
 function box(parent,w,h,d,x,y,z,mat){
 const g=new T.BoxGeometry(w,h,d),m=new T.Mesh(g,mat)
 m.position.set(x,y,z);parent.add(m)
 if(mat.transparent)m.add(new T.LineSegments(new T.EdgesGeometry(g),new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.64})))
 return m
 }
 box(root,5.46,3.6,.79,0,0,.395,dark)
 for(const i of [-1,1]){
 box(root,.21,3.6,.49,i*2.625,0,1.03,dark)
 box(root,5.05,.14,.21,0,i*1.73,.89,dark)
 box(guard,.61,.65,1.56,i*2.51,2,.8,dark)
 box(lid,.10,3.7,.24,i*2.79,-2.18,.11,edge)
 }
 const cap=box(key,4.85,3.15,.62,0,0,1.12,new T.MeshStandardMaterial())
 const face=new T.Mesh(new T.PlaneGeometry(4.8,3.1),new T.MeshBasicMaterial())
 face.position.z=1.435;key.add(face)
 for(const [w,r,mat] of [[5.55,.14,dark],[4.32,.31,edge]]){
 const pin=new T.Mesh(new T.CylinderGeometry(r,r,w,32),mat);pin.rotation.z=Math.PI/2;lid.add(pin)
 }
 box(lid,5.68,3.85,.115,0,-2.10,.23,glass)
 box(lid,5.66,.1,.38,0,-.39,.04,edge)
 // Retorno inferior transparente hacia la base del marco
 const flange = box(lid,5.68,.112,1.05,0,-4.049,-.235,glass)
 flange.rotation.x=-.06
 box(lid,5.78,.13,.084,0,-4.079,-.76,edge)
 box(lid,5.68,.087,.10,0,-3.99,.23,edge)
 const dot=new T.Mesh(new T.CylinderGeometry(.065,.065,.028,24),edge)
 dot.rotation.x=Math.PI/2;dot.position.set(0,-3.87,.29);lid.add(dot)
 let rev=0
 async function pintar(p){
 const n=++rev,img=new Image()
 img.src='data:image/svg+xml,'+encodeURIComponent(lenteSVG(p,true));await img.decode()
 if(n!==rev)return
 const map=new T.Texture(img);map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true
 face.material.map?.dispose();face.material.map=map;face.material.needsUpdate=true
 cap.material.color.set(p.color);cap.material.emissive.set(p.color);cap.material.emissiveIntensity=p.encendido?.65:0
 }
 return {root,key,guard,lid,pintar}
}

export async function modelo(T, ficha) {
  const m = crear(T);
  await m.pintar(ficha);
  m.root.name = ficha.id;
  m.guard.visible = ficha.tapa !== 'sin';
  m.lid.name = 'metacrilato';
  m.lid.rotation.x = ficha.tapa === 'abierta' ? -1.89 : 0;
  m.key.name = 'accion';
 m.key.position.z = ficha.pulsado && ficha.tapa !== 'cerrada' ? -.31 : 0;
  return m.root;
}
