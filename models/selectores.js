export const rotulos={limpia:['0','1','2','3'],modo:['NORM.','MAN','ACOP.']};
function angulo(tipo, posicion) {
 const [x,y]=puntos[tipo][posicion];
 return Math.atan2(x, (tipo==='limpia'?.08:.23)-y)*180/Math.PI;
}
const placa='M-1.42 -.99Q0 -1.60 1.42 -.99L.95 1.22H-.95Z';
export const puntos={limpia:[[0,-.806],[.88,-.47],[.98,.14],[.75,.79]],modo:[[-.91,-.77],[0,-1.03],[.91,-.77]]};
function frontal(tipo,posicion,pulsado){
 const limpia=tipo==='limpia',a=angulo(tipo,posicion), hundido=limpia&&pulsado,y=limpia?.08:.23;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1.69 -1.55 3.38 3" role="img" aria-label="${limpia?'Limpiaparabrisas':'Selector de conducción'}, ${rotulos[tipo][posicion]}${pulsado?' · Agua':''}">
 <defs><linearGradient id="grip" x2="1" y2=".43"><stop stop-color="#161615"/><stop offset=".43" stop-color="#4f504c"/><stop offset="1" stop-color="#111110"/></linearGradient><radialGradient id="disco"><stop stop-color="#3b3b38"/><stop offset="1" stop-color="#181817"/></radialGradient></defs>
 <path d="${placa}" fill="#151515" stroke="#ada593" stroke-width=".023"/>
 <g fill="#e2d9bf" text-anchor="middle" dominant-baseline="central" font-family="sans-serif" font-weight="700" font-size=".175">
 ${limpia?'<text y="-1.038" font-size=".173">LIMPIAPARABRISAS</text>':''}
 ${rotulos[tipo].map((r,i)=>`<text x="${puntos[tipo][i][0]}" y="${puntos[tipo][i][1]}">${r}</text>`).join('')}</g>
 ${limpia?`<circle cy="${y}" r=".68" fill="#ad8547"/><circle cy="${y}" r=".623" fill="#d7ccaf"/>`:'<rect x="-.694" y="-.45" width="1.388" height="1.36" rx=".041" fill="#b9b8ab"/><rect x="-.624" y="-.38" width="1.248" height="1.22" rx=".03" fill="#c9c8b9"/>'}
 <circle cy="${y}" r=".526" fill="url(#disco)" stroke="#10100f" stroke-width=".022"/>
 ${hundido?`<circle class="borde-hundido" cy="${y}" r=".458" fill="none" stroke="#070809" stroke-width=".12"/><path d="M-.35 ${y+.27}Q0 ${y+.56} .35 ${y+.27}" fill="none" stroke="#7f7b6f" stroke-opacity=".65" stroke-width=".018"/>`:''}
 <g class="mando-frontal" transform="translate(0 ${y}) rotate(${a}) scale(${hundido?.80:1})"><path d="M-.135 .40L-.154 -.395Q0 -.47 .154 -.395L.135 .40Q0 .44 -.135 .40Z" fill="url(#grip)" stroke="#777770" stroke-width=".015"/><path d="M0 -.35V.31" stroke="#97988f" stroke-opacity=".6" stroke-width=".016"/><path d="M-.068 -.347L0 -.405L.068 -.347V-.279H-.068Z" fill="#fffdf3"/></g></svg>`;
}
function crear(T,tipo){
 const g=new T.Group(),mando=new T.Group();mando.name = 'accion';
 g.add(mando);
 const limpia=tipo==='limpia', centro=limpia?-.08:-.23;
 const mate=(color,roughness=.47)=>new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide});
 const negro=mate(0x171817,.29);
 function mesh(parent,geo,mat,x,y,z){
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;
 }
 const forma=new T.Shape();
 forma.moveTo(-1.42,.99);forma.quadraticCurveTo(0,1.60,1.42,.99);forma.lineTo(.95,-1.22);forma.lineTo(-.95,-1.22);forma.closePath();
 mesh(g,new T.ExtrudeGeometry(forma,{depth:.045,bevelEnabled:true,bevelSize:.014,bevelThickness:.012}),mate(0x161615),0,0,0);
 function torno(parent,perfil,mat,x,y,z){
  const m=mesh(parent,new T.LatheGeometry(perfil.map(([r,h])=>new T.Vector2(r,h)),64),mat,x,y,z);
  m.rotation.x=Math.PI/2;return m;
 }
 if(limpia){
  torno(g,[[.68,.04],[.68,.23],[.663,.28],[.614,.28]],mate(0x8c6637),0,centro,0);
  torno(g,[[.63,.24],[.633,.282],[.603,.312],[.54,.312]],mate(0xd0c3a6),0,centro,0);
 }else{
  const marco=new T.Shape();
  marco.moveTo(-.61,-.61);marco.lineTo(.61,-.61);marco.lineTo(.61,.61);marco.lineTo(-.61,.61);marco.closePath();
  mesh(g,new T.ExtrudeGeometry(marco,{depth:.18,bevelEnabled:true,bevelSize:.074,bevelThickness:.075,bevelSegments:1}),mate(0xbcbcaf),0,centro,.11);
 }
 mando.position.y=centro;
 torno(mando,[[0,.20],[.536,.20],[.54,.30],[.511,.37],[.46,.39],[0,.39]],negro,0,0,0);
 const perfil=new T.Shape();perfil.moveTo(-.159,-.40);perfil.lineTo(.159,-.40);perfil.lineTo(.135,.38);perfil.lineTo(-.135,.38);perfil.closePath();
 mesh(mando,new T.ExtrudeGeometry(perfil,{depth:.32,bevelEnabled:true,bevelSize:.028,bevelThickness:.028,bevelSegments:3}),negro,0,0,.37);
 mesh(mando,new T.BoxGeometry(.012,.56,.009),mate(0x676863),0,-.015,.718);
 const marca=new T.Shape();
 marca.moveTo(-.067,.272);marca.lineTo(.067,.272);marca.lineTo(.067,.335);
 marca.lineTo(0,.388);marca.lineTo(-.067,.335);marca.closePath();
 mesh(mando,new T.ShapeGeometry(marca),new T.MeshBasicMaterial({color:0xfffdf3}),0,0,.722);
 const lienzo=document.createElement('canvas');lienzo.width=1024;lienzo.height=1024;
 const ctx=lienzo.getContext('2d');ctx.translate(512,512);ctx.scale(1024/3.38,1024/3.38);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#eee2c3';ctx.font='bold .175px sans-serif';
 if(limpia)ctx.fillText('LIMPIAPARABRISAS',0,-1.038);
 rotulos[tipo].forEach((r,i)=>ctx.fillText(r,...puntos[tipo][i]));
 const map=new T.CanvasTexture(lienzo);map.colorSpace=T.SRGBColorSpace;
 mesh(g,new T.PlaneGeometry(3.38,3.38),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),0,0,.063);
 return {raiz:g,mando,cambiar(pos,pulsado){mando.rotation.z=-angulo(tipo,pos)*Math.PI/180;mando.position.z=limpia&&pulsado?-.095:0}};
}

export function svg(ficha) {
 return frontal(ficha.selector, ficha.posicion, ficha.agua);
}

export function modelo(T, ficha) {
 const selector = crear(T, ficha.selector);
 selector.cambiar(ficha.posicion, ficha.agua);
 return selector.raiz;
}
