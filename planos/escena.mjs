import encuadres from './encuadres.json' with {type:'json'};
import {anclaje} from './generador.mjs';
import * as T from '../vendor/three/three.module.min.js';
import { montarTren } from './trenes.mjs';
import { crearCotas } from './cotas.mjs';
import { movimiento } from './movimiento.mjs';
import { identidadImpacto, impactoVisible, prepararOclusion } from './oclusion.mjs';

export function abrirEscena({datos,catalogo,unidad,aislado,elegir,acercar}) {
  const marco=document.getElementById('lienzo'), menu=document.getElementById('camara');
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio));
  const canvas=renderer.domElement;
  canvas.tabIndex=0;
  canvas.setAttribute('aria-label',aislado?'Coche en 3D':'Unidad completa en 3D');
  marco.replaceChildren(canvas);
  const tren=montarTren(T,datos,catalogo,unidad,aislado);
  const oclusion=prepararOclusion(T,tren,catalogo);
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
  let seleccionado, caraPulsada;
  const resalte=new T.Box3Helper(new T.Box3(),0x008574);
  resalte.material.depthTest=false;
  resalte.renderOrder=10;
  resalte.visible=false;
  escena.add(resalte);
  const centro=new T.Vector3(), desplazamiento=new T.Vector2();
  const angulos={
    libre:[aislado?-.63:-.27,aislado?.32:.22],izquierdo:[0,0],derecho:[Math.PI,0],
    arriba:[0,Math.PI/2],abajo:[0,-Math.PI/2],frente:[-Math.PI/2,0],final:[Math.PI/2,0]
  };
  let objetivo=total, zoom=1, azimut, altura, escalaBase, escala, frame=0;
  let viaje=null;
  let recorrido=null, distancia=180;
  function cancelarRecorrido(){
    if(!recorrido) return;
    clearTimeout(recorrido.espera);
    if(recorrido.espera) abrirArmario(recorrido.id,false);
    if(viaje?.recorrido) viaje=null;
    for(const [parte,visible] of recorrido.capas) tren.capas[parte].visible=visible;
    recorrido=null;
    distancia=180;
    pedir();
  }
  function irAEncuadre(m,box,vista,duracion){
    const angulo=anclaje(m,datos.shared_geometry).giro+vista.yaw;
    const escala=box.getBoundingSphere(new T.Sphere()).radius*2.16/
      Math.min(marco.clientWidth,marco.clientHeight);
    const pan=new T.Vector2(-vista.x*marco.clientWidth,vista.y*marco.clientHeight);
    pan.multiplyScalar(escala/vista.zoom);
    menu.value='libre';
    transicion(box,angulo,vista.pitch,duracion,vista.zoom,pan,false,escala);
  }
  function recorrerArmario(id,terminar){
    cancelarRecorrido();
    const m=catalogo.montajes.get(id);
    const hasta=tren.limites.get(id).clone().expandByScalar(.5);
    const frontal=m.armarioModular.frente==='E1';
    const pared=m.lado==='izquierdo'?'derecho':'izquierdo';
    const az=frontal?-Math.PI/2:pared==='derecho'?Math.PI:0;
    const elevacion=0;
    const capas=(frontal?['frontal','cabina']:[pared]).map(parte=>[parte,tren.capas[parte].visible]);
    recorrido={id,terminar,capas};
    menu.value='libre';
    if(encuadres[id])irAEncuadre(m,tren.limites.get(id),encuadres[id],1050);
    else transicion(hasta,az,elevacion,1050,1,new T.Vector2(),false,escalaDeEncuadre(hasta,az,elevacion));
    viaje.recorrido=true;
  }
  const girosPuerta=new Map([...tren.puertasArmario.keys()].map(id=>[id,movimiento()]));
  function abrirArmario(id,abierto){
    const bisagra=tren.puertasArmario.get(id);
    if(!bisagra) return;
    const desde=bisagra.rotation.y, hasta=abierto?bisagra.userData.anguloAbierto:0;
    girosPuerta.get(id).iniciar(k=>{
      bisagra.rotation.y=T.MathUtils.lerp(desde,hasta,k);
      pedir();
    },500);
  }
  function escalaDeEncuadre(limites,angulo,elevacion){
    const w=marco.clientWidth,h=marco.clientHeight;
    if(!w || !h) return escalaBase;
    const orientacion=new T.Matrix4().lookAt(
      new T.Vector3().setFromSphericalCoords(1,Math.PI/2-elevacion,angulo),
      new T.Vector3(),cam.up);
    const tam=limites.clone().applyMatrix4(orientacion.invert()).getSize(new T.Vector3());
    return Math.max(tam.x/w,tam.y/h,.12/w)*1.12;
  }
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
      escalaBase=T.MathUtils.lerp(v.escalaInicial,v.escalaFinal,k);
      desplazamiento.copy(v.offset).lerp(v.pan,k);
      if(v.recorrido){
        if(f>.47){
          for(const [parte] of recorrido.capas) tren.capas[parte].visible=false;
          distancia=T.MathUtils.lerp(180,1.65,Math.min(1,(f-.47)/.48)**.35);
        }
        if(f===1 && recorrido.terminar){
          abrirArmario(recorrido.id,true);
          recorrido.espera=setTimeout(()=>{
            const {terminar}=recorrido;
            recorrido.espera=null;
            terminar();
          },560);
        }
      }
      if(f<1) pedir(); else viaje=null;
    }
    const w=marco.clientWidth,h=marco.clientHeight;
    if(!w || !h) return;
    if(canvas.width!==Math.floor(w*renderer.getPixelRatio()) || canvas.height!==Math.floor(h*renderer.getPixelRatio()))
      renderer.setSize(w,h,false);
    objetivo.getCenter(centro);
    cam.position.setFromSphericalCoords(distancia,Math.PI/2-altura,azimut).add(centro);
    cam.lookAt(centro);
    cam.updateMatrixWorld();
    escalaBase??=escalaDeEncuadre(objetivo,azimut,altura);
    escala=escalaBase/zoom;
    const x=desplazamiento.x,y=desplazamiento.y;
    Object.assign(cam,{left:x-w*escala/2,right:x+w*escala/2,top:y+h*escala/2,bottom:y-h*escala/2});
    cam.updateProjectionMatrix();
    oclusion.dibujar(cam,viaje?.recorrido?null:seleccionado,()=>renderer.render(escena,cam));
    cotas(cam,seleccionado,control.checked);
  }
  function pedir(){if(!frame) frame=requestAnimationFrame(dibujar);}
  function vista(tipo,limites=total) {
    cancelarRecorrido();
    menu.value=tipo;
    if(azimut!==undefined)
      return transicion(limites,...angulos[tipo],650,1,new T.Vector2(),false,escalaDeEncuadre(limites,...angulos[tipo]));
    [azimut,altura]=angulos[tipo];
    objetivo=limites;
    zoom=1;
    desplazamiento.set(0,0);
    pedir();
  }
  function marcar(id) {
    caraPulsada=null;
    cancelarRecorrido();
    viaje=null;
    seleccionado=id;
    const box=tren.limites.get(id);
    resalte.visible=!!box;
    if(box) resalte.box.copy(box).expandByScalar(.035);
    pedir();
  }
  function enfocar(id,interior=false) {
    cancelarRecorrido();
    const box=tren.limites.get(id);
    if(!box) return vista('libre');
    const m=catalogo.montajes.get(id);
    if(interior && m?.armarioModular) return recorrerArmario(id);
    if(m?.pulsador){
      const giro=anclaje(m,datos.shared_geometry).giro;
      const dentro=caraPulsada?.id===id?caraPulsada.interior:Math.cos(azimut-giro)<0;
      const clave=m.objeto+(dentro?'.interior':'.exterior');
      const vistaPuerta=encuadres[clave]??{yaw:dentro?Math.PI:0,pitch:0,x:0,y:0,zoom:1};
      return irAEncuadre(m,box,vistaPuerta,850);
    }
    if(m&&encuadres[id])return irAEncuadre(m,box,encuadres[id],850);
    if(interior){
      const hasta=box.clone().expandByScalar(.35);
      const az=m.lado==='izquierdo'?Math.PI:0;
      const angulo=m.zona==='salon'?[az-.38,1.08]:
        m.zona==='armarios'?[m.armarioModular?.frente==='E1'?-Math.PI/2:az,0]:
        m.zona==='cabina'?[Math.PI/2,m.codigo==='paso'||m.codigo==='tabique'?.32:1.15]:[az,.08];
      menu.value='libre';
      return transicion(hasta,...angulo,850,1,new T.Vector2(),false,escalaDeEncuadre(hasta,...angulo));
    }
    const tipo=({cubierta:'arriba',bajos:'abajo'})[m?.zona] ??
      (m?.lado==='izquierdo' ? 'izquierdo' : m?.lado==='derecho' ? 'derecho':'libre');
    const hasta=box.clone().expandByScalar(.35);
    menu.value=tipo;
    transicion(hasta,...angulos[tipo],850,1,new T.Vector2(),false,escalaDeEncuadre(hasta,...angulos[tipo]));
  }
  function transicion(hasta,angulo,elevacion,duracion,final=1,pan=new T.Vector2(),manual=false,escalaFinal=escalaBase) {
    escalaBase??=escalaDeEncuadre(objetivo,azimut,altura);
    const delta=angulo-azimut;
    viaje={inicio:performance.now(),desde:objetivo,hasta,azimut,altura,zoom,angulo,
      offset:desplazamiento.clone(),giro:Math.atan2(Math.sin(delta),Math.cos(delta)),
      elevacion,duracion,final,pan,manual,escalaInicial:escalaBase,escalaFinal:escalaFinal??escalaBase};
    pedir();
  }
  function ampliar(factor,x=0,y=0) {
    const v=viaje?.manual?viaje:null;
    const anterior=v?.final??zoom;
    const angulo=v?.angulo??azimut,elevacion=v?.elevacion??altura;
    const encuadre=escalaDeEncuadre(total,angulo,elevacion);
    if(factor<1 && !objetivo.equals(total) && escalaBase/(anterior*factor)>=encuadre){
      if(viaje?.hasta!==total) transicion(total,angulo,elevacion,320,1,new T.Vector2(),false,encuadre);
      return;
    }
    const minimo=Math.min(.6,escalaBase/encuadre);
    const siguiente=Math.min(32,Math.max(minimo,anterior*factor));
    const pan=(v?.pan??desplazamiento).clone().addScaledVector(new T.Vector2(x,y),
      (escala||0)*zoom*(1/anterior-1/siguiente));
    transicion(objetivo,angulo,elevacion,280,siguiente,pan,true);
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
    const hit=ray.intersectObject(tren.raiz,true).find(h=>impactoVisible(h) && oclusion.visible(h));
    if(!hit) return;
    const impacto=identidadImpacto(hit);
    const montaje=catalogo.montajes.get(impacto);
    const id=montaje?.hoja?montaje.puerta:impacto;
    if(id) elegir(id);
    const puerta=catalogo.montajes.get(id);
    if(aislado && puerta?.pulsador){
      const signo=puerta.lado==='izquierdo'?1:-1;
      const vistaDesdeArriba=!tren.capas.techo.visible && altura>Math.PI/3;
      caraPulsada={id,interior:vistaDesdeArriba || signo*hit.point.z<Math.abs(puerta.posicion.y)/1000};
    }
    return id;
  }
  let ultimoTapTouch=0, ultimoTapPos=null;
  canvas.ondblclick=e=>{
    if(arrastre || performance.now()-ultimoTapTouch<=400) return;
    if(pulsar(e)) acercar?.(); else vista('libre');
  };
  const puntos=new Map();
  let inicio,arrastre,multitoque=false,toque=null;
  function medidaToque(a,b) {
    const r=canvas.getBoundingClientRect();
    return {
      mx:(a.clientX+b.clientX)/2-r.left-r.width/2,
      my:r.height/2-((a.clientY+b.clientY)/2-r.top),
      dist:Math.max(1,Math.hypot(b.clientX-a.clientX,b.clientY-a.clientY)),
      ang:Math.atan2(b.clientY-a.clientY,b.clientX-a.clientX)
    };
  }
  function aplicarPellizco(factor,mx,my,mdx,mdy,giro=0) {
    viaje=null;
    if(giro){
      menu.value='libre';
      azimut-=giro;
    }
    escalaBase??=escalaDeEncuadre(objetivo,azimut,altura);
    const encuadre=escalaDeEncuadre(total,azimut,altura);
    if(factor<1 && !objetivo.equals(total) && escalaBase/(zoom*factor)>=encuadre){
      transicion(total,azimut,altura,320,1,new T.Vector2(),false,encuadre);
      return;
    }
    const minimo=Math.min(.6,escalaBase/encuadre);
    const anterior=zoom;
    const escalaAnterior=escalaBase/anterior;
    zoom=Math.min(32,Math.max(minimo,anterior*factor));
    escala=escalaBase/zoom;
    desplazamiento.x+=mx*(escalaAnterior-escala)-mdx*escala;
    desplazamiento.y+=my*(escalaAnterior-escala)-mdy*escala;
    pedir();
  }
  canvas.onpointerdown=e=>{
    if(e.pointerType==='touch') return;
    cancelarRecorrido();
    viaje=null;
    try{canvas.setPointerCapture(e.pointerId);}catch{}
    puntos.set(e.pointerId,e);
    if(puntos.size===1){inicio=e;arrastre=false;multitoque=false;}
    else{arrastre=true;multitoque=true;}
  };
  canvas.onpointermove=e=>{
    if(e.pointerType==='touch') return;
    const previo=puntos.get(e.pointerId);
    if(!previo) return;
    if(!arrastre && Math.hypot(e.clientX-inicio.clientX,e.clientY-inicio.clientY)<5) return;
    arrastre=true;
    const dx=e.clientX-previo.clientX, dy=e.clientY-previo.clientY;
    if(puntos.size===2) {
      const otro=[...puntos.values()].find(p=>p.pointerId!==e.pointerId);
      const previoM=medidaToque(previo,otro), actualM=medidaToque(e,otro);
      aplicarPellizco(actualM.dist/previoM.dist,previoM.mx,previoM.my,actualM.mx-previoM.mx,actualM.my-previoM.my);
    } else if(puntos.size>2 || multitoque) {
    } else if(e.shiftKey || e.buttons===2) {
      desplazamiento.x-=dx*escala;
      desplazamiento.y+=dy*escala;
      pedir();
    } else girar(-dx*.008,dy*.008);
    puntos.set(e.pointerId,e);
  };
  canvas.onpointerup=e=>{
    if(e.pointerType==='touch') return;
    const habia=puntos.delete(e.pointerId);
    if(!puntos.size) multitoque=false;
    if(habia && !arrastre && e.button===0) pulsar(e);
  };
  canvas.onpointercancel=e=>{
    if(e.pointerType==='touch') return;
    puntos.delete(e.pointerId);
    if(!puntos.size) multitoque=false;
  };
  canvas.addEventListener('touchstart',e=>{
    cancelarRecorrido();
    viaje=null;
    if(e.touches.length>=2){
      e.preventDefault();
      multitoque=true;
      toque={tipo:2,...medidaToque(e.touches[0],e.touches[1]),angAcum:0,girando:false};
    }else if(e.touches.length===1 && !multitoque){
      const t=e.touches[0];
      toque={tipo:1,x:t.clientX,y:t.clientY,inicioX:t.clientX,inicioY:t.clientY,arrastre:false};
    }
  },{passive:false});
  canvas.addEventListener('touchmove',e=>{
    e.preventDefault();
    if(e.touches.length===2){
      const m=medidaToque(e.touches[0],e.touches[1]);
      if(!toque || toque.tipo!==2){toque={tipo:2,...m,angAcum:0,girando:false};return;}
      let dAng=m.ang-toque.ang;
      dAng=Math.atan2(Math.sin(dAng),Math.cos(dAng));
      let giro=0;
      if(m.dist>=40){
        if(toque.girando) giro=dAng;
        else{
          toque.angAcum+=dAng;
          if(Math.abs(toque.angAcum)>=.14){toque.girando=true;giro=dAng;}
        }
      }
      aplicarPellizco(m.dist/toque.dist,toque.mx,toque.my,m.mx-toque.mx,m.my-toque.my,giro);
      toque={tipo:2,...m,angAcum:toque.angAcum,girando:toque.girando};
    }else if(e.touches.length===1 && !multitoque && toque?.tipo===1){
      const t=e.touches[0];
      if(!toque.arrastre && Math.hypot(t.clientX-toque.inicioX,t.clientY-toque.inicioY)<5) return;
      toque.arrastre=true;
      girar(-(t.clientX-toque.x)*.008,(t.clientY-toque.y)*.008);
      toque.x=t.clientX; toque.y=t.clientY;
    }
  },{passive:false});
  const finToque=e=>{
    if(e.type==='touchend' && e.touches.length===0 && !multitoque && toque?.tipo===1 && !toque.arrastre){
      const t=e.changedTouches[0], ahora=performance.now();
      const doble=ultimoTapPos && ahora-ultimoTapTouch<320 && Math.hypot(t.clientX-ultimoTapPos.x,t.clientY-ultimoTapPos.y)<36;
      const id=pulsar(t);
      if(doble){
        ultimoTapTouch=0; ultimoTapPos=null;
        if(id) acercar?.(); else vista('libre');
      }else{
        ultimoTapTouch=ahora; ultimoTapPos={x:t.clientX,y:t.clientY};
      }
    }
    if(e.touches.length===0){multitoque=false;toque=null;}
    else if(e.touches.length===2) toque={tipo:2,...medidaToque(e.touches[0],e.touches[1]),angAcum:0,girando:false};
    else toque=null;
  };
  canvas.addEventListener('touchend',finToque,{passive:false});
  canvas.addEventListener('touchcancel',finToque,{passive:false});
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onwheel=e=>{
    e.preventDefault();
    cancelarRecorrido();
    ampliar(e.deltaY<0?1.18:1/1.18,e.offsetX-canvas.clientWidth/2,canvas.clientHeight/2-e.offsetY);
  };
  canvas.onkeydown=e=>{
    const direccion={ArrowLeft:[-.16,0],ArrowRight:[.16,0],ArrowUp:[0,.16],ArrowDown:[0,-.16]}[e.key];
    if(direccion || e.key==='+' || e.key==='-') cancelarRecorrido();
    if(direccion) {e.preventDefault();girar(...direccion,true);}
    if(e.key==='+' || e.key==='-') ampliar(e.key==='+'?1.25:.8);
  };
  const observador=new ResizeObserver(pedir);
  observador.observe(marco);
  menu.onchange=()=>{cancelarRecorrido();transicion(objetivo,...angulos[menu.value],650,zoom,desplazamiento.clone());};
  document.getElementById('acercar').onclick=()=>{cancelarRecorrido();ampliar(1.35);};
  document.getElementById('alejar').onclick=()=>{cancelarRecorrido();ampliar(1/1.35);};
  vista('libre');
  function cerrar() {
    control.onchange=null;
    cancelarRecorrido();
    for(const giro of girosPuerta.values()) giro.cancelar();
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
  function mostrar(parte,estado){
    cancelarRecorrido();
    tren.capas[parte].visible=estado;
    pedir();
  }
  function interior(){
    const c=catalogo.coches.get(aislado);
    const zona=new T.Box3(new T.Vector3(0,1.05,-1.3),new T.Vector3(c.longitud/1000,3.35,1.3));
    const angulo=[-.12,1.45];
    menu.value='libre';
    transicion(zona,...angulo,850,1,new T.Vector2(),false,escalaDeEncuadre(zona,...angulo));
  }
  function cabina(){
    const zona=tren.limites.get(aislado+'-pupitre').clone();
    zona.union(tren.limites.get(aislado+'-tabique')).expandByScalar(.15);
    const angulo=[1.05,1.27];
    menu.value='libre';
    transicion(zona,...angulo,850,1,new T.Vector2(),false,escalaDeEncuadre(zona,...angulo));
  }
  return {cerrar,marcar,enfocar,orientar:vista,limites:tren.limites,mostrar,interior,cabina,abrirArmario,
    recorrerArmario,cancelarRecorrido,visible:tren.visible};
}
