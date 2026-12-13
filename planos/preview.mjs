import * as T from '../vendor/three/three.module.min.js';
import { crearGenerador } from './generador.mjs';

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
  function dibujar() {
    const w=contenedor.clientWidth,h=contenedor.clientHeight;
    if (!w || !h) return;
    if (canvas.width!==Math.floor(w*renderer.getPixelRatio()) ||
        canvas.height!==Math.floor(h*renderer.getPixelRatio())) renderer.setSize(w,h,false);
    const k=radio*1.08/Math.min(w,h)/zoom;
    Object.assign(camara,{left:-k*w,right:k*w,top:k*h,bottom:-k*h});
    camara.position.setFromSphericalCoords(radio*4,Math.PI/2-altura,azimut).add(centro);
    camara.lookAt(centro);
    camara.updateProjectionMatrix();
    renderer.render(escena,camara);
  }
  function mover(x,y,z=1) {
    azimut+=x;
    altura=Math.max(-1.565,Math.min(1.565,altura+y));
    zoom=Math.min(5,Math.max(.5,zoom*z));
    dibujar();
  }
  let inicio;
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    inicio=e;
  };
  canvas.onpointermove=e=>{
    if (inicio?.pointerId!==e.pointerId) return;
    mover((inicio.clientX-e.clientX)*.01,(e.clientY-inicio.clientY)*.01);
    inicio=e;
  };
  canvas.onlostpointercapture=()=>{inicio=null;};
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
    observador.disconnect();
    generador.liberar();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
    dialogo.onclick=dialogo.onclose=null;
  };
  dibujar();
  canvas.focus();
}
