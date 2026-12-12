let instancia = 0;
export function svg(p,lente=false){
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
 <g font-family="Georgia,serif" font-size="${lineas.length===3?68:80}" font-weight="bold" text-anchor="middle" fill="#211710">${label}</g></svg>`
}
export async function modelo(T,p){
 const group=new T.Group()
 group.name=p.id;group.userData={...p}
 function pieza(name,w,h,d,z,b,color){
 const shape=new T.Shape()
 shape.moveTo(-w/2,-h/2);shape.lineTo(w/2,-h/2);shape.lineTo(w/2,h/2);shape.lineTo(-w/2,h/2);shape.closePath()
 const geo=new T.ExtrudeGeometry(shape,{depth:d,bevelSegments:1,bevelSize:b,bevelThickness:b*.65})
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.36}))
 m.name=name;m.position.z=z;group.add(m);return m
 }
 pieza('Marco',5.36,3.56,.36,.21,.32,0x24272e)
 pieza('Junta',5.02,3.3,.04,.77,.05,0x090909)
 const tapa=pieza('Tapa',4.8,3.1,.48,.89,.075,p.color)
 tapa.material.emissive.set(p.color);tapa.material.emissiveIntensity=p.encendido?.55:0
 const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(p,true));await img.decode()
 const map=new T.Texture(img);map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true
 const face=new T.Mesh(new T.PlaneGeometry(4.8,3.1),new T.MeshBasicMaterial({map}))
 face.position.z=1.421;face.name='Rótulo';group.add(face)
 return group
}
