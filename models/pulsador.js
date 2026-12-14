let instancia = 0;
function lenteSVG(p){
 const c=p.color,on=p.encendido
 const id = 'piloto-' + ++instancia
 const lineas = p.texto.filter(Boolean).slice(0,3)
 const paso = lineas.length === 3 ? 83 : 94
 const label=lineas.map((s,i)=>{
 const w=Math.min(334,s.length*36)
 return '<text x="240" y="'+(155 + (i - (lineas.length-1)/2)*paso)+'" textLength="'+w+'" lengthAdjust="spacingAndGlyphs" dominant-baseline="central">'+s.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</text>'
 }).join('')
 return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="620" viewBox="0 0 480 310">
 <defs>
 <radialGradient id="${id}-luz" r="68%">
   <stop stop-color="${on?'white':'black'}" stop-opacity="${on ? .92 : .36}"/>
   <stop offset=".58" stop-color="${on?'white':'black'}" stop-opacity="${on ? .66 : .31}"/>
   <stop offset="1" stop-color="${on?'white':'black'}" stop-opacity="${on ? .1 : .22}"/>
 </radialGradient>
 <linearGradient id="${id}-borde" x2="0" y2="1"><stop stop-color="white" stop-opacity=".55"/><stop offset=".04" stop-opacity=".35"/><stop offset=".48" stop-opacity=".08"/><stop offset=".94" stop-opacity=".42"/><stop offset="1" stop-color="white" stop-opacity=".28"/></linearGradient></defs>
 <rect width="480" height="310" rx="6" fill="${c}"/><rect width="480" height="310" rx="6" fill="url(#${id}-borde)"/>
 <rect x="17" y="17" width="446" height="276" fill="${c}"/>
 <rect x="17" y="17" width="446" height="276" fill="url(#${id}-luz)" stroke="${on?"white":"#341700"}" stroke-opacity="${on ? .88 : .44}" stroke-width="5"/>
 <path d="M7 287V6H473M24 25H456" stroke="white" stroke-opacity=".46" stroke-width="3" fill="none"/>
 <g font-family="Arial,sans-serif" font-size="${lineas.length===3?68:80}" font-weight="500" text-anchor="middle" fill="#211710">${label}</g></svg>`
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
 img.src='data:image/svg+xml,'+encodeURIComponent(lenteSVG(p));await img.decode()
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
