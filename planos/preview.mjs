import {controlarCamara} from '../motor/controles.mjs';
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
  const {renderer, canvas, eventos, cerrarSesion}=abrirSesion(T);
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
  function sincronizar(){
    a=azimut;
    b=altura;
    c=zoom;
  }
  controlarCamara({canvas,eventos},{
    iniciar(){ animacion.cancelar(); sincronizar(); },
    doble:recentrar,
    girar(dx,dy){
      azimut-=dx*.01;
      altura=Math.max(-1.565,Math.min(1.565,altura+dy*.01));
      sincronizar();
      dibujar();
    },
    desplazar(dx,dy){
      const escala=escalaPx();
      desplazamiento.x-=dx*escala;
      desplazamiento.y+=dy*escala;
      dibujar();
    },
    pellizco(...args){ aplicarPellizco(...args); sincronizar(); dibujar(); },
    paso:1.12,
    pasoTecla:1.2,
    rueda:factor=>mover(0,0,factor),
    flecha:(dx,dy)=>mover(dx*.2,-dy*.2)
  });
  const teclas={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,.2],ArrowDown:[0,-.2],
    '+':[0,0,1.2],'-':[0,0,1/1.2]};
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
