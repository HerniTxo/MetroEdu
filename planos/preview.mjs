import { movimiento } from './movimiento.mjs';
import * as T from '../vendor/three/three.module.min.js';
import { crearGenerador } from './generador.mjs';
import { crearCotas } from './cotas.mjs';

export function mostrarPieza(dialogo,datos,catalogo,m) {
  const contenedor=dialogo.querySelector('.escena');
  const generador=crearGenerador(T,datos,catalogo);
  const pieza=generador.conjunto(m.id);
  if (!pieza) throw Error('Sin coordenadas');
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
  const canvas=renderer.domElement;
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
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio));
  const escena=new T.Scene();
  const luz=new T.DirectionalLight(0xfffaf0,2.1);
  luz.position.set(4,8,6);
  escena.add(new T.HemisphereLight(0xffffff,0xb4c5d6,1.9),luz,pieza);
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
    if (canvas.width!==Math.floor(w*renderer.getPixelRatio()) ||
        canvas.height!==Math.floor(h*renderer.getPixelRatio())) renderer.setSize(w,h,false);
    const k=radio*1.08/Math.min(w,h)/zoom;
    const px=desplazamiento.x, py=desplazamiento.y;
    Object.assign(camara,{left:px-k*w,right:px+k*w,top:py+k*h,bottom:py-k*h});
    camara.position.setFromSphericalCoords(radio*4,Math.PI/2-altura,azimut).add(centro);
    camara.lookAt(centro);
    camara.updateProjectionMatrix();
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
  let multitoque=false;
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onpointerdown=e=>{
    animacion.cancelar();
    a=azimut; b=altura; c=zoom;
    try{canvas.setPointerCapture(e.pointerId);}catch{}
    puntos.set(e.pointerId,e);
    if(puntos.size>1) multitoque=true;
  };
  canvas.onpointermove=e=>{
    const previo=puntos.get(e.pointerId);
    if (!previo) return;
    const dx=e.clientX-previo.clientX, dy=e.clientY-previo.clientY;
    if (puntos.size===2) {
      const otro=[...puntos.values()].find(p=>p.pointerId!==e.pointerId);
      const distancia=p=>Math.max(1,Math.hypot(p.clientX-otro.clientX,p.clientY-otro.clientY));
      const factor=distancia(e)/distancia(previo);
      const rect=canvas.getBoundingClientRect();
      const mx=(previo.clientX+otro.clientX)/2-rect.left-rect.width/2;
      const my=rect.height/2-((previo.clientY+otro.clientY)/2-rect.top);
      const mdx=dx/2, mdy=dy/2;
      const escalaAnterior=escalaPx(zoom);
      zoom=Math.min(5,Math.max(.5,zoom*factor));
      const escalaNueva=escalaPx(zoom);
      desplazamiento.x+=mx*(escalaAnterior-escalaNueva)-mdx*escalaNueva;
      desplazamiento.y+=my*(escalaAnterior-escalaNueva)+mdy*escalaNueva;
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
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
    puntos.delete(e.pointerId);
    if(!puntos.size) multitoque=false;
  };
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
    renderer.dispose();
    renderer.forceContextLoss();
    opcion.onchange=null;
    contenedor.replaceChildren();
    dialogo.onclick=dialogo.onclose=null;
  };
  dibujar();
  canvas.focus();
}
