function frontal(p=0){
return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 270 400" aria-label="Palanca: ${p<0?'silbato':p>0?'bocina':'reposo'}">
<defs><linearGradient id="pomo" x2="1" y2="1"><stop stop-color="#565650"/><stop offset="1" stop-color="#0d0e0d"/></linearGradient></defs>
<rect x="53" y="13" width="164" height="374" rx="8" fill="#b9a67c"/><rect x="57" y="17" width="156" height="366" rx="5" fill="#24241f" stroke="#d7c59d"/>
<g fill="#e9dab5" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="21" letter-spacing="1.25"><text x="135" y="77">SEÑALES</text><text x="135" y="103">ACUSTICAS</text></g>
<rect x="97" y="145" width="76" height="179" rx="3" fill="#10110f" stroke="#ad9d7c" stroke-width="2"/><path d="M108 169H162M106 296H163" stroke="#6b6656" stroke-width="8" opacity=".58"/>
<g transform="translate(0 ${p*56})"><path d="M117 245L113 206H157L153 245Z" fill="#10110f"/><rect x="107" y="177" width="56" height="69" rx="6" fill="url(#pomo)" stroke="#777469" stroke-width="2"/><path d="M113 183H157M135 188V239" stroke="#a09c8f" stroke-opacity=".44"/></g>
${[39,353].map(y=>`<circle cx="135" cy="${y}" r="11" fill="#897256" stroke="#524638"/><path d="M129 ${y-2}h12m-6 -6v12" stroke="#332c24" stroke-width="2.7" transform="rotate(22 135 ${y})"/>`).join('')}</svg>`;
}
function crear(T){
const raiz=new T.Group(),palanca=new T.Group();raiz.add(palanca);palanca.position.set(0,-.32,.15);
function box(parent,w,h,d,x,y,z,color,b=.02){
 const a=w/2-b,k=h/2-b,shape=new T.Shape();
 shape.moveTo(-a,-k);shape.lineTo(a,-k);shape.lineTo(a,k);shape.lineTo(-a,k);shape.closePath();
 const geo=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b*.65,bevelSegments:3});geo.center();
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.43}));m.position.set(x,y,z);parent.add(m);return m;
}
box(raiz,1.66,3.74,.085,0,0,0,0xb4a17a);
box(raiz,1.58,3.66,.056,0,0,.052,0x272621);
box(raiz,.77,1.79,.035,0,-.345,.088,0xb4a17a);
box(raiz,.724,1.739,.025,0,-.345,.107,0x090a09);
box(palanca,.48,.30,.64,0,0,.28,0x171816);
box(palanca,.85,.66,.16,0,0,.62,0x252522,.047);
box(palanca,.012,.51,.008,0,0,1.055,0x51514a,.003);
for(const y of [1.61,-1.53]){
 const s=new T.Mesh(new T.CylinderGeometry(.104,.104,.032,40),new T.MeshStandardMaterial({color:0x897457,metalness:.55,roughness:.42}));s.position.set(0,y,.12);s.rotation.x=Math.PI/2;raiz.add(s);
 for(const a of [.36,.36+Math.PI/2])box(raiz,.13,.027,.008,0,y,.139,0x302a22,.003).rotation.z=a;
}
const cv=document.createElement('canvas');cv.width=720;cv.height=285;
const ctx=cv.getContext('2d');ctx.fillStyle='#e8d9b4';ctx.font='bold 95px sans-serif';ctx.textAlign='center';ctx.fillText('SEÑALES',360,106);ctx.fillText('ACUSTICAS',360,224);
const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
const t=new T.Mesh(new T.PlaneGeometry(1.48,.586),new T.MeshBasicMaterial({map,transparent:true}));t.position.set(0,1.085,.103);raiz.add(t);
return {raiz,cambiar(p){palanca.rotation.x=p*.68}};
}

export function svg(ficha) { return frontal(ficha.posicion); }
export function modelo(T, ficha) {
 const pieza = crear(T);
 pieza.cambiar(ficha.posicion);
 return pieza.raiz;
}
