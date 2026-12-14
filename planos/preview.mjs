import {medirDedos, giroDedos} from '../motor/gestos.mjs';
import {abrirSesion} from '../motor/sesion.mjs';
import {ajustarResolucion, orientar, proyectarFrontal, iluminarPieza} from '../motor/grafica.mjs';
import { movimiento } from './movimiento.mjs';
import * as T from '../vendor/three/three.module.min.js';
import { crearGenerador } from './generador.mjs';
import { crearCotas } from './cotas.mjs';

export function mostrarPieza(dialogo,datos,catalogo,m) {
  const contenedor=dialogo.querySelector('.escena');
  const generador=crearGenerador(T,datos,catalogo);
  const pieza=generador.conjunto(m.id);
  if (!pieza) throw Error('Sin coordenadas');
  const {renderer, canvas, eventos, cerrarSesion}=abrirSesion();
  canvas.tabIndex=0;
  canvas.setAttribute('aria-label','Vista 3D de '+catalogo.objetos.get(m.objeto).nombre);
  contenedor.replaceChildren(canvas);
  const control=document.getElementById('cotas');
  const opcion=document.getElementById('cotas-pieza');
  opcion.checked=control.checked;
  const cotas=crearCotas(T,contenedor,datos,catalogo,null,m.coche);
  opcion.onchange=()=>{
    control.checked=opcion.checked;
    control.dispatchEvent(new Event('change'));
    dibujar();
  };
  const escena=new T.Scene();
  iluminarPieza(T,escena);
  escena.add(pieza);
  const limites=new T.Box3().setFromObject(pieza);
  const centro=limites.getCenter(new T.Vector3());
  const radio=limites.getBoundingSphere(new T.Sphere()).radius;
  const camara=new T.OrthographicCamera(-1,1,1,-1,.001,radio*10);
  let azimut=pieza.children[0].rotation.y+.48, altura=m.zona==='cubierta'?.75:.29, zoom=1;
  const desplazamiento=new T.Vector2();
  function escalaPx(z=zoom) {
    return 2*radio*1.08/Math.max(1,Math.min(contenedor.clientWidth,contenedor.clientHeight))/z;
  }
  function dibujar() {
    const w=contenedor.clientWidth,h=contenedor.clientHeight;
    if (!w || !h) return;
    ajustarResolucion(renderer,w,h);
    const k=radio*1.08/Math.min(w,h)/zoom;
    orientar(camara,centro,radio*4,azimut,altura);
    proyectarFrontal(camara,k*w,k*h,desplazamiento.x,desplazamiento.y);
    renderer.render(escena,camara);
    cotas(camara,m.id,opcion.checked);
  }
  const animacion=movimiento();
  let a=azimut,b=altura,c=zoom;
  function mover(x,y,z=1) {
    const origen=[azimut,altura,zoom];
    a+=x;
    b=Math.max(-1.565,Math.min(1.565,b+y));
    c=Math.min(5,Math.max(.5,c*z));
    animacion.iniciar(k=>{
      [azimut,altura,zoom]=[a,b,c].map((v,i)=>origen[i]+(v-origen[i])*k);
      dibujar();
    });
  }
  const puntos=new Map();
  let multitoque=false, toque=null, ultimoTapTouch=0, ultimoTapPos=null;
  const medidaToque = (a,b) => medirDedos(canvas,a,b);
  function aplicarPellizco(factor,mx,my,mdx,mdy,giro=0) {
    if(giro){
      azimut-=giro;
      a=azimut;
    }
    const escalaAnterior=escalaPx(zoom);
    zoom=Math.min(5,Math.max(.5,zoom*factor));
    const escalaNueva=escalaPx(zoom);
    desplazamiento.x+=mx*(escalaAnterior-escalaNueva)-mdx*escalaNueva;
    desplazamiento.y+=my*(escalaAnterior-escalaNueva)-mdy*escalaNueva;
  }
  function recentrar() {
    if(Math.abs(zoom-1)<=.01 && desplazamiento.length()<=.01) return;
    const origen=[zoom,desplazamiento.x,desplazamiento.y];
    c=1;
    animacion.iniciar(k=>{
      zoom=origen[0]+(1-origen[0])*k;
      desplazamiento.set(origen[1]*(1-k),origen[2]*(1-k));
      dibujar();
    });
  }
  canvas.ondblclick=e=>{
    if(performance.now()-ultimoTapTouch>400) recentrar();
  };
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onpointerdown=e=>{
    if(e.pointerType==='touch') return;
    animacion.cancelar();
    a=azimut; b=altura; c=zoom;
    try{canvas.setPointerCapture(e.pointerId);}catch{}
    puntos.set(e.pointerId,e);
    if(puntos.size>1) multitoque=true;
  };
  canvas.onpointermove=e=>{
    if(e.pointerType==='touch') return;
    const previo=puntos.get(e.pointerId);
    if (!previo) return;
    const dx=e.clientX-previo.clientX, dy=e.clientY-previo.clientY;
    if (puntos.size===2) {
      const otro=[...puntos.values()].find(p=>p.pointerId!==e.pointerId);
      const previoM=medidaToque(previo,otro), actualM=medidaToque(e,otro);
      aplicarPellizco(actualM.dist/previoM.dist,previoM.mx,previoM.my,actualM.mx-previoM.mx,actualM.my-previoM.my);
    } else if (puntos.size>2 || multitoque) {
    } else if (e.shiftKey || e.buttons===2) {
      const s=escalaPx(zoom);
      desplazamiento.x-=dx*s;
      desplazamiento.y+=dy*s;
    } else {
      azimut+=-dx*.01;
      altura=Math.max(-1.565,Math.min(1.565,altura+dy*.01));
    }
    a=azimut; b=altura; c=zoom;
    puntos.set(e.pointerId,e);
    dibujar();
  };
  canvas.onpointerup=canvas.onpointercancel=e=>{
    if(e.pointerType==='touch') return;
    puntos.delete(e.pointerId);
    if(!puntos.size) multitoque=false;
  };
  canvas.addEventListener('touchstart',e=>{
    animacion.cancelar();
    a=azimut; b=altura; c=zoom;
    if(e.touches.length>=2){
      e.preventDefault();
      multitoque=true;
      toque={tipo:2,...medidaToque(e.touches[0],e.touches[1]),angAcum:0,girando:false};
    }else if(e.touches.length===1 && !multitoque){
      const t=e.touches[0];
      toque={tipo:1,x:t.clientX,y:t.clientY,inicioX:t.clientX,inicioY:t.clientY,arrastre:false};
    }
  },{passive:false,signal:eventos.signal});
  canvas.addEventListener('touchmove',e=>{
    e.preventDefault();
    if(e.touches.length===2){
      const m=medidaToque(e.touches[0],e.touches[1]);
      if(!toque || toque.tipo!==2){toque={tipo:2,...m,angAcum:0,girando:false};return;}
      const giro = giroDedos(toque,m);
      aplicarPellizco(m.dist/toque.dist,toque.mx,toque.my,m.mx-toque.mx,m.my-toque.my,giro);
      toque={tipo:2,...m,angAcum:toque.angAcum,girando:toque.girando};
      c=zoom;
      dibujar();
    }else if(e.touches.length===1 && !multitoque && toque?.tipo===1){
      const t=e.touches[0];
      if(!toque.arrastre && Math.hypot(t.clientX-toque.inicioX,t.clientY-toque.inicioY)<5) return;
      toque.arrastre=true;
      azimut+=-(t.clientX-toque.x)*.01;
      altura=Math.max(-1.565,Math.min(1.565,altura+(t.clientY-toque.y)*.01));
      a=azimut; b=altura;
      toque.x=t.clientX; toque.y=t.clientY;
      dibujar();
    }
  },{passive:false,signal:eventos.signal});
  const finToque=e=>{
    if(e.type==='touchend' && e.touches.length===0 && !multitoque && toque?.tipo===1 && !toque.arrastre){
      const t=e.changedTouches[0], ahora=performance.now();
      if(ultimoTapPos && ahora-ultimoTapTouch<320 && Math.hypot(t.clientX-ultimoTapPos.x,t.clientY-ultimoTapPos.y)<36){
        ultimoTapTouch=0; ultimoTapPos=null;
        recentrar();
      }else{
        ultimoTapTouch=ahora; ultimoTapPos={x:t.clientX,y:t.clientY};
      }
    }
    if(e.touches.length===0){multitoque=false;toque=null;}
    else if(e.touches.length===2) toque={tipo:2,...medidaToque(e.touches[0],e.touches[1]),angAcum:0,girando:false};
    else toque=null;
  };
  canvas.addEventListener('touchend',finToque,{passive:false,signal:eventos.signal});
  canvas.addEventListener('touchcancel',finToque,{passive:false,signal:eventos.signal});
  canvas.onwheel=e=>{e.preventDefault();mover(0,0,e.deltaY<0?1.12:1/1.12);};
  const teclas={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,.2],ArrowDown:[0,-.2],
    '+':[0,0,1.2],'-':[0,0,1/1.2]};
  canvas.onkeydown=e=>{
    if (Object.hasOwn(teclas,e.key)) { e.preventDefault(); mover(...teclas[e.key]); }
  };
  const observador=new ResizeObserver(dibujar);
  observador.observe(contenedor);
  dialogo.onclick=e=>{
    const tecla=e.target.dataset.tecla;
    if (tecla) mover(...teclas[tecla]);
  };
  dialogo.onclose=()=>{
    animacion.cancelar();
    observador.disconnect();
    generador.liberar();
    cerrarSesion();
    opcion.onchange=null;
    contenedor.replaceChildren();
    dialogo.onclick=dialogo.onclose=null;
  };
  dibujar();
  canvas.focus();
}
