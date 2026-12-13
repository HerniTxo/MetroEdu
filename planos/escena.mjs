import * as T from '../vendor/three/three.module.min.js';
import { montarTren } from './trenes.mjs';
import { crearCotas } from './cotas.mjs';

export function abrirEscena({datos,catalogo,unidad,aislado,elegir}) {
  const marco=document.getElementById('lienzo'), menu=document.getElementById('camara');
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio));
  const canvas=renderer.domElement;
  canvas.tabIndex=0;
  canvas.setAttribute('aria-label',aislado?'Coche en 3D':'Unidad completa en 3D');
  marco.replaceChildren(canvas);
  const tren=montarTren(T,datos,catalogo,unidad,aislado);
  const escena=new T.Scene(), cam=new T.OrthographicCamera(-1,1,1,-1,.1,500);
  const luz=new T.DirectionalLight(0xfffaf2,2);
  luz.position.set(-5,9,5);
  const rebote=new T.DirectionalLight(0xe4f1ff,1.3);
  rebote.position.set(3,-4,-6);
  escena.add(tren.raiz,luz,rebote,new T.HemisphereLight(0xffffff,0xcccfd6,1.85));
  const total=new T.Box3().setFromObject(tren.raiz);
  const cotas=crearCotas(T,marco,datos,catalogo,unidad,aislado);
  const control=document.getElementById('cotas');
  control.onchange=pedir;
  let seleccionado;
  const resalte=new T.Box3Helper(new T.Box3(),0x008574);
  resalte.material.depthTest=false;
  resalte.renderOrder=10;
  resalte.visible=false;
  escena.add(resalte);
  const centro=new T.Vector3(), desplazamiento=new T.Vector2();
  const angulos={
    libre:[aislado?-.63:-.27,aislado?.32:.22],izquierdo:[Math.PI,0],derecho:[0,0],
    arriba:[0,Math.PI/2],abajo:[0,-Math.PI/2],frente:[-Math.PI/2,0],final:[Math.PI/2,0]
  };
  let objetivo=total, zoom=1, azimut, altura, escala, frame=0;
  let viaje=null;
  function dibujar(t){
    frame=0;
    if (viaje) {
      const v=viaje;
      const f=T.MathUtils.clamp((t-v.inicio)/v.duracion,0,1);
      const k=v.manual?1-(1-f)**3:f*f*(3-2*f);
      objetivo=new T.Box3(v.desde.min.clone().lerp(v.hasta.min,k),v.desde.max.clone().lerp(v.hasta.max,k));
      azimut=v.azimut+k*v.giro;
      altura=T.MathUtils.lerp(v.altura,v.elevacion,k);
      zoom=T.MathUtils.lerp(v.zoom,v.final,k);
      desplazamiento.copy(v.offset).lerp(v.pan,k);
      if(f<1) pedir(); else viaje=null;
    }
    const w=marco.clientWidth,h=marco.clientHeight;
    if(!w || !h) return;
    if(canvas.width!==Math.floor(w*renderer.getPixelRatio()) || canvas.height!==Math.floor(h*renderer.getPixelRatio()))
      renderer.setSize(w,h,false);
    objetivo.getCenter(centro);
    cam.position.setFromSphericalCoords(180,Math.PI/2-altura,azimut).add(centro);
    cam.lookAt(centro);
    cam.updateMatrixWorld();
    const tam=objetivo.clone().applyMatrix4(cam.matrixWorldInverse).getSize(new T.Vector3());
    escala=Math.max(tam.x/w,tam.y/h,.12/w)*1.12/zoom;
    const x=desplazamiento.x,y=desplazamiento.y;
    Object.assign(cam,{left:x-w*escala/2,right:x+w*escala/2,top:y+h*escala/2,bottom:y-h*escala/2});
    cam.updateProjectionMatrix();
    renderer.render(escena,cam);
    cotas(cam,seleccionado,control.checked);
  }
  function pedir(){if(!frame) frame=requestAnimationFrame(dibujar);}
  function vista(tipo,limites=total) {
    menu.value=tipo;
    if(azimut!==undefined) return transicion(limites,...angulos[tipo],650);
    [azimut,altura]=angulos[tipo];
    objetivo=limites;
    zoom=1;
    desplazamiento.set(0,0);
    pedir();
  }
  function marcar(id) {
    viaje=null;
    seleccionado=id;
    const box=tren.limites.get(id);
    resalte.visible=!!box;
    if(box) resalte.box.copy(box).expandByScalar(.035);
    pedir();
  }
  function enfocar(id) {
    const box=tren.limites.get(id);
    if(!box) return vista('libre');
    const m=catalogo.montajes.get(id);
    const tipo=({cubierta:'arriba',bajos:'abajo'})[m?.zona] ??
      (m?.lado==='izquierdo' ? 'izquierdo' : m?.lado==='derecho' ? 'derecho':'libre');
    const hasta=box.clone().expandByScalar(.35);
    menu.value=tipo;
    transicion(hasta,...angulos[tipo],850);
  }
  function transicion(hasta,angulo,elevacion,duracion,final=1,pan=new T.Vector2(),manual=false) {
    const delta=angulo-azimut;
    viaje={inicio:performance.now(),desde:objetivo,hasta,azimut,altura,zoom,angulo,
      offset:desplazamiento.clone(),giro:Math.atan2(Math.sin(delta),Math.cos(delta)),
      elevacion,duracion,final,pan,manual};
    pedir();
  }
  function ampliar(factor,x=0,y=0) {
    const v=viaje?.manual?viaje:null;
    const anterior=v?.final??zoom;
    const siguiente=Math.min(32,Math.max(.6,anterior*factor));
    const pan=(v?.pan??desplazamiento).clone().addScaledVector(new T.Vector2(x,y),
      (escala||0)*zoom*(1/anterior-1/siguiente));
    transicion(objetivo,v?.angulo??azimut,v?.elevacion??altura,280,siguiente,pan,true);
  }
  function girar(dx,dy,tecla=false) {
    menu.value='libre';
    const v=viaje?.manual?viaje:null;
    if(tecla) return transicion(objetivo,(v?.angulo??azimut)+dx,
      T.MathUtils.clamp((v?.elevacion??altura)+dy,-Math.PI/2,Math.PI/2),240,
      v?.final??zoom,v?.pan??desplazamiento.clone(),true);
    viaje=null;
    azimut+=dx;
    altura=T.MathUtils.clamp(altura+dy,-Math.PI/2,Math.PI/2);
    pedir();
  }
  const ray=new T.Raycaster();
  function pulsar(e) {
    const r=canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),cam);
    const hit=ray.intersectObject(tren.raiz,true)[0];
    if(!hit) return;
    let n=hit.object;
    let id=n.userData.ids?.[hit.instanceId];
    while(!id && n){id=n.userData.id;n=n.parent;}
    if(id) elegir(id);
  }
  const puntos=new Map();
  let inicio,arrastre;
  canvas.onpointerdown=e=>{
    viaje=null;
    canvas.setPointerCapture(e.pointerId);
    puntos.set(e.pointerId,e);
    if(puntos.size===1){inicio=e;arrastre=false;} else arrastre=true;
  };
  canvas.onpointermove=e=>{
    const previo=puntos.get(e.pointerId);
    if(!previo) return;
    if(!arrastre && Math.hypot(e.clientX-inicio.clientX,e.clientY-inicio.clientY)<5) return;
    arrastre=true;
    const dx=e.clientX-previo.clientX, dy=e.clientY-previo.clientY;
    if(puntos.size===2) {
      const otro=[...puntos.values()].find(p=>p.pointerId!==e.pointerId);
      const distancia=p=>Math.max(1,Math.hypot(p.clientX-otro.clientX,p.clientY-otro.clientY));
      ampliar(distancia(e)/distancia(previo));
      viaje.pan.x-=dx*escala/2;
      viaje.pan.y+=dy*escala/2;
    } else if(e.shiftKey || e.buttons===2) {
      desplazamiento.x-=dx*escala;
      desplazamiento.y+=dy*escala;
      pedir();
    } else girar(-dx*.008,dy*.008);
    puntos.set(e.pointerId,e);
  };
  canvas.onpointerup=e=>{
    if(puntos.delete(e.pointerId) && !arrastre && e.button===0) pulsar(e);
  };
  canvas.onlostpointercapture=canvas.onpointercancel=e=>puntos.delete(e.pointerId);
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onwheel=e=>{
    e.preventDefault();
    ampliar(e.deltaY<0?1.18:1/1.18,e.offsetX-canvas.clientWidth/2,canvas.clientHeight/2-e.offsetY);
  };
  canvas.onkeydown=e=>{
    const direccion={ArrowLeft:[-.16,0],ArrowRight:[.16,0],ArrowUp:[0,.16],ArrowDown:[0,-.16]}[e.key];
    if(direccion) {e.preventDefault();girar(...direccion,true);}
    if(e.key==='+' || e.key==='-') ampliar(e.key==='+'?1.25:.8);
  };
  const observador=new ResizeObserver(pedir);
  observador.observe(marco);
  menu.onchange=()=>vista(menu.value,objetivo);
  document.getElementById('acercar').onclick=()=>ampliar(1.35);
  document.getElementById('alejar').onclick=()=>ampliar(1/1.35);
  vista('libre');
  function cerrar() {
    control.onchange=null;
    observador.disconnect();
    cancelAnimationFrame(frame);
    for(const id of ['acercar','alejar']) document.getElementById(id).onclick=null;
    menu.onchange=null;
    resalte.dispose();
    tren.liberar();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  }
  return {cerrar,marcar,enfocar,limites:tren.limites};
}
