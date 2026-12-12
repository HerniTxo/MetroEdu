export function svg(p){
return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="310" viewBox="0 0 480 310"><rect width="480" height="310" rx="4" fill="#373a3d" stroke="#62666b" stroke-width="8"/><circle cx="240" cy="155" r="20" fill="#101214" stroke="#606368" stroke-width="4"/><circle cx="240" cy="155" r="15" fill="#08090a"/>${p.ondas?marcas:''}</svg>`
}
const marcas='<path d="M128 85Q84 155 128 225 M101 64Q40 155 101 246 M352 85Q396 155 352 225 M379 64Q440 155 379 246" fill="none" stroke="#d6d3ca" stroke-width="12" stroke-linecap="round"/>'
export function frontal(p){
 const abierta=p.tapa==='abierta', k=p.pulsado?.94:1
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-145 -210 770 650">
 <rect x="-33" y="-25" width="546" height="360" rx="9" fill="#121419"/>
 <path d="M-30 -22H510L498 -11H-17Z" fill="#606774"/>
 <g transform="translate(240 155) scale(${k}) translate(-240 -155)">${svg(p)}</g>
 ${p.tapa==='sin'?'':`<rect x="-45" y="-90" width="570" height="78" rx="10" fill="#1e222b"/>
 <g transform="translate(0 -57) scale(1 ${abierta?-.31:1})" stroke="#f8fcff">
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
 const placa=new T.Shape()
 placa.moveTo(-2.4,-1.55);placa.lineTo(2.4,-1.55);placa.lineTo(2.4,1.55);placa.lineTo(-2.4,1.55);placa.closePath()
 const orificio=new T.Path();orificio.absarc(0,0,.19,0,Math.PI*2,true);placa.holes.push(orificio)
 const frontal=new T.Mesh(new T.ExtrudeGeometry(placa,{depth:.22,bevelEnabled:false,curveSegments:24}),new T.MeshStandardMaterial({color:0x373a3d}))
 frontal.position.z=1.09;key.add(frontal)
 const face=new T.Mesh(new T.PlaneGeometry(4.8,3.1),new T.MeshBasicMaterial({transparent:true,alphaTest:.5}))
 face.position.z=1.314;key.add(face)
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
 img.src='data:image/svg+xml,'+encodeURIComponent(svg(p).replace(/<rect[^>]+\/>|<circle[^>]+\/>/g,''));await img.decode()
 if(n!==rev)return
 const map=new T.Texture(img);map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true
 face.material.map?.dispose();face.material.map=map;face.material.needsUpdate=true
 }
 return {root,key,guard,lid,pintar}
}

export { frontal as vistaFrontal };

export async function modelo(T, ficha) {
 const zumbador = crear(T);
 zumbador.lid.name = 'metacrilato';
 zumbador.lid.rotation.x = ficha.tapa === 'abierta' ? -1.89 : 0;
 await zumbador.pintar(ficha);
 return zumbador.root;
}
