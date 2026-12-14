import {opcionLocal} from './instalacion.mjs';
import {memoria,regreso,situar} from './navegacion.mjs';
import {documentos,titulosA3} from './datos/documentos.mjs';
import {leerContenido} from './datos/contenidos.mjs';
import { movimiento } from './planos/movimiento.mjs';
const $ = id => document.getElementById(id);
const nombres = {
  interior_planta_suelo:'Interior · Planta',
  interior_alzado_pared_izq:'Interior · Pared izquierda',
  interior_alzado_pared_der:'Interior · Pared derecha',
  interior_secciones_transversales:'Interior · Secciones',
  alzado_izquierdo:'Alzado izquierdo', alzado_derecho:'Alzado derecho',
  planta_cubierta:'Cubierta', planta_bajo_bastidor:'Bajo bastidor',
  vista_frontal_cabina:'Frontal de cabina', vista_testero_seccion:'Testero y sección'
};
const marco = $('marco'), papel = $('papel');
function boton(texto, accion, activo) {
  const b = document.createElement('button');
  b.textContent = texto;
  b.onclick = accion;
  if (activo !== undefined) b.setAttribute('aria-pressed',activo);
  return b;
}
function texto(tag, valor) {
  const e = document.createElement(tag);
  e.textContent = valor;
  return e;
}

const animacion=movimiento();
let escala = 1, visible=1;
function ampliar(valor, cx=marco.clientWidth/2, cy=marco.clientHeight/2, animar=true) {
  const nueva = Math.max(1,Math.min(16,valor));
  const desde=visible, x=marco.scrollLeft+cx,y=marco.scrollTop+cy;
  function aplicar(k){
    visible=desde+(nueva-desde)*k;
    papel.style.width=papel.style.height=visible*100+'%';
    marco.scrollTo(x*visible/desde-cx,y*visible/desde-cy);
  }
  if (animar) animacion.iniciar(aplicar);
  else { animacion.cancelar(); aplicar(1); }
  escala = nueva;
  $('ajustar').dataset.zoom = Math.round(100*escala)+' %';
  $('menos').disabled = escala===1;
  $('mas').disabled = escala===16;
}
$('menos').onclick = ()=>ampliar(escala/1.5);
$('mas').onclick = ()=>ampliar(escala*1.5);
$('ajustar').onclick = ()=>ampliar(1);
marco.onkeydown = e=>{
  if (e.key==='+' || e.key==='-') ampliar(escala*(e.key==='+' ? 1.5 : 1/1.5));
};
marco.onwheel = e=>{
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (escala===1 && e.deltaY>0) return;
  e.preventDefault();
  const box = marco.getBoundingClientRect();
  ampliar(escala*(e.deltaY<0 ? 1.2 : 1/1.2),e.clientX-box.left,e.clientY-box.top);
};
let inicio, arrastre;
marco.onpointerdown = e=>{
  arrastre = false;
  if (e.pointerType==='mouse' && e.button===0 && escala>1)
    inicio = {x:e.clientX,y:e.clientY,left:marco.scrollLeft,top:marco.scrollTop};
};
marco.onpointermove = e=>{
  if (!inicio) return;
  const dx = inicio.x-e.clientX, dy = inicio.y-e.clientY;
  if (Math.hypot(dx,dy)>5) {
    arrastre = true;
    marco.setPointerCapture(e.pointerId);
  }
  if (arrastre) {
    animacion.cancelar();
    escala=visible;
    $('ajustar').dataset.zoom=Math.round(100*escala)+' %';
    $('menos').disabled=escala<=1;
    $('mas').disabled=escala>=16;
    marco.scrollTo(inicio.left+dx,inicio.top+dy);
  }
};
marco.onpointerup = marco.onpointercancel = ()=>{ inicio=null; };
let toque=null, multitoque=false, ultimoTapMarco=0, ultimoTapPosMarco=null;
function dobleToqueMarco(clientX, clientY) {
  if (escala>1.05) ampliar(1);
  else {
    const box=marco.getBoundingClientRect();
    ampliar(2.5,clientX-box.left,clientY-box.top);
  }
}
marco.ondblclick = e=>{
  if (arrastre || performance.now()-ultimoTapMarco<=400 || e.target.closest('[data-component]')) return;
  dobleToqueMarco(e.clientX,e.clientY);
};
function medidaToque(a,b) {
  const box=marco.getBoundingClientRect();
  return {
    mx:(a.clientX+b.clientX)/2-box.left,
    my:(a.clientY+b.clientY)/2-box.top,
    dist:Math.max(1,Math.hypot(b.clientX-a.clientX,b.clientY-a.clientY))
  };
}
marco.addEventListener('touchstart',e=>{
  arrastre=false;
  if(e.touches.length>=2){
    e.preventDefault();
    multitoque=true;
    arrastre=true;
    toque={tipo:2,...medidaToque(e.touches[0],e.touches[1])};
  }else if(e.touches.length===1 && !multitoque){
    const t=e.touches[0];
    toque={tipo:1,x:t.clientX,y:t.clientY,inicioX:t.clientX,inicioY:t.clientY};
  }
},{passive:false});
marco.addEventListener('touchmove',e=>{
  e.preventDefault();
  if(e.touches.length===2){
    arrastre=true;
    const m=medidaToque(e.touches[0],e.touches[1]);
    if(!toque || toque.tipo!==2){toque={tipo:2,...m};return;}
    ampliar(visible*(m.dist/toque.dist),toque.mx,toque.my,false);
    marco.scrollBy(toque.mx-m.mx,toque.my-m.my);
    toque={tipo:2,...m};
  }else if(e.touches.length===1 && !multitoque && toque?.tipo===1 && escala>1){
    const t=e.touches[0];
    if(!arrastre && Math.hypot(t.clientX-toque.inicioX,t.clientY-toque.inicioY)<5) return;
    arrastre=true;
    animacion.cancelar();
    escala=visible;
    marco.scrollBy(toque.x-t.clientX,toque.y-t.clientY);
    toque.x=t.clientX; toque.y=t.clientY;
  }
},{passive:false});
const finToque=e=>{
  if(e.type==='touchend' && e.touches.length===0 && !multitoque && toque?.tipo===1 && !arrastre && !e.target.closest('[data-component]')){
    const t=e.changedTouches[0], ahora=performance.now();
    if(ultimoTapPosMarco && ahora-ultimoTapMarco<320 && Math.hypot(t.clientX-ultimoTapPosMarco.x,t.clientY-ultimoTapPosMarco.y)<36){
      ultimoTapMarco=0; ultimoTapPosMarco=null;
      dobleToqueMarco(t.clientX,t.clientY);
    }else{
      ultimoTapMarco=ahora; ultimoTapPosMarco={x:t.clientX,y:t.clientY};
    }
  }
  if(e.touches.length===0){
    multitoque=false;
    toque=null;
    setTimeout(()=>{arrastre=false;},0);
  }else if(e.touches.length===2) toque={tipo:2,...medidaToque(e.touches[0],e.touches[1])};
  else toque=null;
};
marco.addEventListener('touchend',finToque,{passive:false});
marco.addEventListener('touchcancel',finToque,{passive:false});

for(const {id,nombre,ruta} of documentos){
  const pdf=ruta.endsWith('.pdf');
  const link=texto('a',nombre+' · '+(pdf?'PDF':'WebP')+' ↗');
  link.id=id;
  link.href=ruta;
  link.target='_blank';
  link.rel='noopener';
  const grupo=document.createElement('div');
  grupo.append(link);
  $(pdf?'pdf':'imagenes').append(grupo);
  opcionLocal(grupo,ruta);
}
const datos=await leerContenido('trenes');
const pdf=documentos.find(d=>d.id==='planos').ruta;
const pdfInterior=documentos.find(d=>d.id==='interiores').ruta;
const modelos = Object.values(datos.cars);
const titulos=titulosA3(datos);
titulos.forEach((t,i)=>$('lamina').add(new Option((i+1)+' · '+t,i+1)));
function mostrarLamina(n) {
  $('original').hidden=false;
  const img=new Image();
  img.alt=titulos[n-1];
  img.onerror=()=>{if (img.isConnected) error();};
  const interior=n>17, paginaPdf=interior?n-17:n;
  img.src='planos/laminas/'+(interior?'interior-'+paginaPdf:n)+'.webp';
  papel.append(img);
  $('copia-lamina').replaceChildren();
  opcionLocal($('copia-lamina'),img.src);
  $('original').href=(interior?pdfInterior:pdf)+'#page='+paginaPdf;
  $('original').textContent='PDF original ↗';
  $('anterior').disabled=n===1;
  $('siguiente').disabled=n===titulos.length;
  $('ficha').replaceChildren(texto('small',`A3 · ${interior?'Interior':'Exterior'} · ${paginaPdf} de ${interior?16:17}`),texto('h2',img.alt));
  function enlace(modelo, vista, rotulo) {
    $('ficha').append(boton(rotulo,()=>{
      const series=modelo.series.split('-').map(Number);
      const camaras={planta_cubierta:'arriba',planta_bajo_bastidor:'abajo',alzado_izquierdo:'izquierdo',
        interior_alzado_pared_izq:'pared-izquierdo',interior_alzado_pared_der:'pared-derecho',
        alzado_derecho:'derecho',vista_testero_seccion:'final',vista_frontal_cabina:'frente'};
      const numero=modelo.car_type+({M:1,N:2,R:5}[modelo.car_type]);
      location.href='planos.html?'+new URLSearchParams({elemento:'ut'+series[0]+'-'+numero.toLowerCase(),camara:camaras[vista]??'interior'});
    }));
  }
  if(interior){
    if(paginaPdf>=2 && paginaPdf<=13){
      const modelo=modelos[Math.floor((paginaPdf-2)/2)];
      for(const v of paginaPdf%2?['interior_alzado_pared_izq','interior_alzado_pared_der','interior_secciones_transversales']:['interior_planta_suelo'])
        enlace(modelo,v,nombres[v]);
    }else for(const modelo of modelos) enlace(modelo,paginaPdf===16?'alzado_izquierdo':'interior_planta_suelo',modelo.car_type+' · UT '+modelo.series);
  }else if (n>=2 && n<=13) {
    enlace(modelos[Math.floor((n-2)/2)],n%2 ? 'planta_cubierta':'alzado_izquierdo','Abrir tren en 3D');
  } else {
    for (const modelo of modelos) {
      if ((n===14 && modelo.is_600) || (n===15 && !modelo.is_600)) continue;
      const vista=n===1 ? 'alzado_izquierdo' : n===17 ? 'vista_testero_seccion' : 'planta_bajo_bastidor';
      enlace(modelo,vista,modelo.car_type+' · UT '+modelo.series);
    }
  }
  titulos.forEach((t,i)=>$('lista').append(boton((i+1)+' · '+t,()=>pagina(i+1),n===i+1)));
  $('lista').scrollTop=(n-1)*47;
}
function pagina(n) { $('lamina').value=n; render(); }
function error() {
  $('aviso').hidden=false;
  $('aviso').textContent='No se pudo cargar el plano. Vuelve a elegir la vista o recarga la página.';
}
function render(){
  const n=Number($('lamina').value);
  const url=new URL(location.href);
  url.searchParams.set('lamina',n);
  url.hash='';
  history.replaceState(history.state,'',url);
  papel.replaceChildren();
  $('lista').replaceChildren();
  $('aviso').hidden=true;
  animacion.cancelar();
  visible=escala=1;
  papel.style.width=papel.style.height='100%';
  marco.scrollTo(0,0);
  $('ajustar').dataset.zoom='100 %';
  $('menos').disabled=true;
  $('mas').disabled=false;
  mostrarLamina(n);
}
$('lamina').onchange=render;
$('anterior').onclick=()=>pagina(Number($('lamina').value)-1);
$('siguiente').onclick=()=>pagina(Number($('lamina').value)+1);
const inicial=new URL(location.href);
const n=Number(inicial.searchParams.get('lamina'));
pagina(Number.isInteger(n)&&n>=1&&n<=titulos.length?n:1);
if(inicial.hash){
  history.replaceState(history.state,'',inicial);
  $(inicial.hash.slice(1))?.scrollIntoView();
}
memoria(()=>({}));
const anterior=regreso();
if(!anterior&&!inicial.hash&&inicial.searchParams.has('lamina'))$('paginas').scrollIntoView();
situar(anterior);
