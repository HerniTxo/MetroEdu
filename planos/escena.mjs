import {controlarCamara} from '../motor/controles.mjs';
import {encuadreArmario,girarPuertaArmario} from './armario.mjs';
import {abrirSesion} from '../motor/sesion.mjs';
import {ajustarResolucion, orientar, proyectarFrontal} from '../motor/grafica.mjs';
import encuadres from '../datos/encuadres.mjs';
import {anclaje} from './generador.mjs';
import * as T from '../vendor/three/three.module.min.js';
import { montarTren } from './trenes.mjs';
import { movimiento } from './movimiento.mjs';
import { identidadImpacto, impactoVisible, prepararOclusion } from './oclusion.mjs';
import {panelDelBloque,vistaPanelNeumatico} from './panel-neumatico.mjs';
import {alCargarPegatina} from '../models/pegatina.js';

export function abrirEscena({datos,catalogo,unidad,aislado,elegir,acercar}) {
  const marco=document.getElementById('lienzo');
  const duracionCambio=650;
  let tren=montarTren(T,datos,catalogo,unidad,aislado);
  let sesion,canvas,renderer;
  let oclusion=prepararOclusion(T,tren,catalogo);
  const escena=new T.Scene(), cam=new T.OrthographicCamera(-1,1,1,-1,.1,500);
  const luz=new T.DirectionalLight(0xfffaf2,2);
  luz.position.set(-5,9,5);
  const rebote=new T.DirectionalLight(0xe4f1ff,1.3);
  rebote.position.set(3,-4,-6);
  escena.add(tren.raiz,luz,rebote,new T.HemisphereLight(0xffffff,0xcccfd6,1.85));
  let total=new T.Box3().setFromObject(tren.raiz);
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
  let objetivo=total, zoom=1, azimut, altura, escalaBase, escala;
  let viaje=null, cambio=null;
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
  function esPuertaDobleCara(m){
    return Boolean(m&&(m.pulsador||m.codigo==='cabina'||m.codigo==='paso'));
  }
  function giroPuerta(m){
    return m.codigo==='paso'?Math.PI/2:anclaje(m,datos.shared_geometry).giro;
  }
  function enfocarPuerta(m,box,dentro){
    const clave=m.objeto+(dentro?'.interior':'.exterior');
    const vistaPuerta=encuadres[clave]??{yaw:dentro?Math.PI:0,pitch:.17,x:0,y:0,zoom:1};
    const angulo=giroPuerta(m)+vistaPuerta.yaw;
    const escala=box.getBoundingSphere(new T.Sphere()).radius*2.16/
      Math.min(marco.clientWidth,marco.clientHeight);
    const pan=new T.Vector2(-vistaPuerta.x*marco.clientWidth,vistaPuerta.y*marco.clientHeight);
    pan.multiplyScalar(escala/vistaPuerta.zoom);
    caraPulsada=null;
    return transicion(box,angulo,vistaPuerta.pitch,850,vistaPuerta.zoom,pan,false,escala);
  }
  function voltearPuerta(id){
    const box=tren.limites.get(id);
    const m=catalogo.montajes.get(id);
    if(!box||!esPuertaDobleCara(m)) return;
    cancelarRecorrido();
    const azActual=viaje?.angulo??azimut;
    const dentroActual=Math.cos(azActual-giroPuerta(m))<0;
    return enfocarPuerta(m,box,!dentroActual);
  }
  function irAEncuadre(m,box,vista,duracion){
    const angulo=anclaje(m,datos.shared_geometry).giro+vista.yaw;
    const escala=box.getBoundingSphere(new T.Sphere()).radius*2.16/
      Math.min(marco.clientWidth,marco.clientHeight);
    const pan=new T.Vector2(-vista.x*marco.clientWidth,vista.y*marco.clientHeight);
    pan.multiplyScalar(escala/vista.zoom);
    transicion(box,angulo,vista.pitch,duracion,vista.zoom,pan,false,escala);
  }
  function recorrerArmario(id,terminar){
    cancelarRecorrido();
    const m=catalogo.montajes.get(id);
    const hasta=tren.limites.get(id).clone().expandByScalar(.5);
    const frontal=m.armarioModular.frente==='E1';
    const pared=m.lado==='izquierdo'?'derecho':'izquierdo';
    const [az,elevacion]=encuadreArmario(m);
    const capas=(frontal?['frontal','cabina']:[pared]).map(parte=>[parte,tren.capas[parte].visible]);
    recorrido={id,terminar,capas};
    transicion(hasta,az,elevacion,1050,1,new T.Vector2(),false,escalaDeEncuadre(hasta,az,elevacion));
    viaje.recorrido=true;
  }
  const giros=new Map();
  function cancelarGiros(){
    for(const giro of giros.values()) giro.cancelar();
    giros.clear();
  }
  function abrirArmario(id,abierto){
    const bisagra=tren.puertasArmario.get(id);
    if(!bisagra) return;
    const desde=bisagra.rotation.y, hasta=abierto?bisagra.userData.anguloAbierto:0;
    if(!giros.has(id)) giros.set(id,movimiento());
    giros.get(id).iniciar(k=>{
      girarPuertaArmario(bisagra,T.MathUtils.lerp(desde,hasta,k));
      pedir();
    },500);
  }
  function alternarPuerta(id){
    const puerta=tren.puertas.get(id);
    if(!puerta||cambio)return puerta?.abierta??false;
    puerta.abierta=!puerta.abierta;
    const desde=puerta.progreso, hasta=puerta.abierta?1:0;
    if(!giros.has(id))giros.set(id,movimiento());
    giros.get(id).iniciar(k=>{
      puerta.progreso=T.MathUtils.lerp(desde,hasta,k);
      puerta.aplicar(puerta.progreso);
      const box=tren.limites.get(seleccionado);
      if(seleccionado===id||seleccionado===catalogo.montajes.get(id).pulsador)
        resalte.box.copy(box).expandByScalar(.035);
      pedir();
    },(puerta.duracion??900)*Math.abs(hasta-desde),puerta.curva??(k=>k));
    return puerta.abierta;
  }
  function pantografoElevado(id){
    const pantografo=tren.pantografos.get(id);
    return pantografo?.elevado ?? (pantografo?.progreso ?? 0) > .5;
  }
  function moverPantografo(id,elevar){
    const pantografo=tren.pantografos.get(id);
    if(!pantografo)return;
    pantografo.elevado=Boolean(elevar);
    const desde=pantografo.progreso, hasta=elevar?1:0;
    if(!giros.has(id)) giros.set(id,movimiento());
    giros.get(id).iniciar(k=>{
      pantografo.progreso=T.MathUtils.lerp(desde,hasta,k);
      pantografo.aplicar(pantografo.progreso);
      const box=tren.limites.get(id).setFromObject(pantografo.nodo,true);
      if(seleccionado===id)resalte.box.copy(box).expandByScalar(.035);
      pedir();
    },1200);
  }
  function alternarPantografo(id){
    const pantografo=tren.pantografos.get(id);
    if(!pantografo)return false;
    const elevar=!pantografoElevado(id);
    moverPantografo(id,elevar);
    return elevar;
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
    ajustarResolucion(renderer,w,h);
    if(cambio){
      const f=T.MathUtils.clamp((t-cambio.inicio)/duracionCambio,0,1);
      if(f===1) finalizarCambio();
      else {
        const k=f*f*(3-2*f);
        cambio.saliente.raiz.position.x=cambio.paso*k;
        tren.raiz.position.x=cambio.paso*(k-1);
        if(cambio.encuadre===objetivo){
          objetivo.min.copy(cambio.desde.min).lerp(total.min,k);
          objetivo.max.copy(cambio.desde.max).lerp(total.max,k);
        }
      }
    }
    objetivo.getCenter(centro);
    orientar(cam,centro,distancia,azimut,altura);
    escalaBase??=escalaDeEncuadre(objetivo,azimut,altura);
    escala=escalaBase/zoom;
    const x=desplazamiento.x,y=desplazamiento.y;
    proyectarFrontal(cam,w*escala/2,h*escala/2,x,y);
    tren.prepararPegatinasInterior();
    if(cambio){
      resalte.visible=false;
      renderer.render(escena,cam);
      pedir();
      return;
    }
    oclusion.dibujar(cam,recorrido?.id??seleccionado,()=>renderer.render(escena,cam));
  }
  function pedir(){sesion?.solicitarDibujo(dibujar);}
  function vista(tipo,limites=total,inicio) {
    cancelarRecorrido();
    if(azimut!==undefined){
      transicion(limites,...angulos[tipo],duracionCambio,1,new T.Vector2(),false,escalaDeEncuadre(limites,...angulos[tipo]));
      if(inicio!==undefined) viaje.inicio=inicio;
      return;
    }
    [azimut,altura]=angulos[tipo];
    objetivo=limites;
    zoom=1;
    desplazamiento.set(0,0);
    pedir();
  }
  function marcar(id) {
    caraPulsada=null;
    if(id!==seleccionado){
      const m=catalogo.montajes.get(id);
      if(recorrido && id!==recorrido.id && m?.padre!==recorrido.id)cancelarRecorrido();
      viaje=null;
    }
    seleccionado=id;
    const box=tren.limites.get(id);
    resalte.visible=!!box;
    if(box) resalte.box.copy(box).expandByScalar(.035);
    pedir();
  }
  function encuadreNeumatico(id) {
    const panel=panelDelBloque(catalogo.montajes.get(id),catalogo);
    const box=panel&&tren.limites.get(panel.id);
    if(!box)return;
    return {
      hasta:box.clone().expandByScalar(.10),
      angulo:anclaje(panel,datos.shared_geometry).giro+vistaPanelNeumatico.yaw,
      elevacion:vistaPanelNeumatico.pitch
    };
  }
  function panelEncuadrado(id) {
    const encuadre=encuadreNeumatico(id);
    if(!encuadre||viaje)return false;
    const {hasta,angulo,elevacion}=encuadre;
    return objetivo.min.distanceToSquared(hasta.min)<1e-8&&objetivo.max.distanceToSquared(hasta.max)<1e-8&&
      Math.cos(azimut-angulo)>.99999&&Math.abs(altura-elevacion)<.005&&
      Math.abs(zoom-1)<.01&&desplazamiento.lengthSq()<.0001;
  }
  function enfocar(id,interior=false) {
    const box=tren.limites.get(id);
    if(!box) return vista('libre');
    const m=catalogo.montajes.get(id);
    if(m?.filas){
      const orientacion=encuadreArmario(catalogo.montajes.get(m.padre),true);
      const hasta=box.clone().expandByScalar(.12);
      return transicion(hasta,...orientacion,850,1,new T.Vector2(),false,escalaDeEncuadre(hasta,...orientacion));
    }
    cancelarRecorrido();
    const neumatico=encuadreNeumatico(id);
    if(neumatico){
      const {hasta,angulo,elevacion}=neumatico;
      return transicion(hasta,angulo,elevacion,850,1,new T.Vector2(),false,escalaDeEncuadre(hasta,angulo,elevacion));
    }
    const pantografo=tren.pantografos.get(id);
    if(pantografo){
      const hasta=box.clone();
      for(const extremo of [0,1]){
        pantografo.aplicar(extremo);
        hasta.expandByObject(pantografo.nodo,true);
      }
      pantografo.aplicar(pantografo.progreso);
      hasta.expandByScalar(.35);
      const angulo=[-.32,.45];
      return transicion(hasta,...angulo,850,1,new T.Vector2(),false,escalaDeEncuadre(hasta,...angulo));
    }
    if(m?.armarioModular) return recorrerArmario(id);
    if(esPuertaDobleCara(m)){
      const giro=giroPuerta(m);
      const dentro=caraPulsada?.id===id?caraPulsada.interior:Math.cos(azimut-giro)<0;
      return enfocarPuerta(m,box,dentro);
    }
    if(m&&encuadres[id])return irAEncuadre(m,box,encuadres[id],850);
    if(interior){
      const hasta=box.clone().expandByScalar(.35);
      const az=m.lado==='izquierdo'?Math.PI:0;
      const angulo=m.zona==='salon'?[az-.38,1.08]:
        m.zona==='armarios'?[m.armarioModular?.frente==='E1'?-Math.PI/2:az,0]:
        m.zona==='cabina'?[Math.PI/2,m.codigo==='paso'||m.codigo==='tabique'?.32:1.15]:[az,.08];
      return transicion(hasta,...angulo,850,1,new T.Vector2(),false,escalaDeEncuadre(hasta,...angulo));
    }
    const tipo=({cubierta:'arriba',bajos:'abajo'})[m?.zona] ??
      (m?.lado==='izquierdo' ? 'izquierdo' : m?.lado==='derecho' ? 'derecho':'libre');
    const hasta=box.clone().expandByScalar(.35);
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
    caraPulsada=null;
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
    if(cambio) return;
    const r=canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),cam);
    const hit=ray.intersectObject(tren.raiz,true).find(h=>impactoVisible(h) && oclusion.visible(h));
    if(!hit){elegir(null);return;}
    const impacto=identidadImpacto(hit);
    const montaje=catalogo.montajes.get(impacto);
    const id=montaje?.hoja?montaje.puerta:impacto;
    if(id) elegir(id);
    const puerta=catalogo.montajes.get(id);
    if(aislado && esPuertaDobleCara(puerta)){
      if(puerta.codigo==='paso'){
        caraPulsada={id,interior:ray.ray.direction.x>0};
      }else{
        const signo=puerta.lado==='izquierdo'?1:-1;
        const vistaDesdeArriba=!tren.capas.techo.visible && altura>Math.PI/3;
        caraPulsada={id,interior:vistaDesdeArriba || signo*ray.ray.direction.z>0};
      }
    }
    return id;
  }
  function aplicarPellizco(factor,mx,my,mdx,mdy,giro=0) {
    viaje=null;
    if(giro) azimut-=giro;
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
  // El diálogo toma el lienzo sin destruir la geometría ni cambiar la cámara del tren.
  function suspender(){
    finalizarCambio();
    if(viaje?.recorrido || recorrido?.espera)cancelarRecorrido();
    viaje=null;
    sesion?.cerrarSesion();
    sesion=null;
  }
  function reanudar(){
    if(sesion)return;
    tren.actualizarPaneles();
    sesion=abrirSesion(T);
    ({canvas,renderer}=sesion);
    canvas.tabIndex=0;
    rotularLienzo();
    marco.replaceChildren(canvas);
    controlarCamara(sesion,{
      iniciar(){
        if(viaje?.recorrido || recorrido?.espera)cancelarRecorrido();
        viaje=null;
      },
      pulsar,
      doble(e){ if(pulsar(e)) acercar?.(); else vista('libre'); },
      girar(dx,dy){ girar(-dx*.008,dy*.008); },
      desplazar(dx,dy){
        desplazamiento.x-=dx*escala;
        desplazamiento.y+=dy*escala;
        pedir();
      },
      pellizco:aplicarPellizco,
      paso:1.18,
      rueda(factor,x,y){ cancelarRecorrido(); ampliar(factor,x,y); },
      flecha(dx,dy){ cancelarRecorrido(); girar(dx*.16,-dy*.16,true); }
    });
    pedir();
  }
  function rotularLienzo(){
    canvas.setAttribute('aria-label',aislado?'Coche en 3D':'Unidad completa en 3D');
  }
  reanudar();
  const quitarAvisoPegatina=alCargarPegatina(pedir);
  const observador=new ResizeObserver(pedir);
  observador.observe(marco);
  vista('libre');
  function cerrar() {
    quitarAvisoPegatina();
    cancelarRecorrido();
    finalizarCambio();
    cancelarGiros();
    observador.disconnect();
    resalte.dispose();
    tren.liberar();
    sesion?.cerrarSesion();
  }
  function mostrar(parte,estado){
    cancelarRecorrido();
    if(parte==='techo') for(const techo of tren.techos) techo.visible=estado;
    else tren.capas[parte].visible=estado;
    pedir();
  }
  function finalizarCambio(){
    if(!cambio) return;
    cambio.saliente.raiz.removeFromParent();
    cambio.saliente.liberar();
    tren.raiz.position.set(0,0,0);
    resalte.visible=tren.limites.has(seleccionado);
    if(cambio.encuadre===objetivo) objetivo=total;
    cambio=null;
  }
  function sentidoDeMarcha(){
    if(!aislado){
      const m1=unidad.coches.find(({id})=>catalogo.coches.get(id).numero==='M1');
      return -m1.sentido;
    }
    const modelo=datos.cars[catalogo.coches.get(aislado).modelo];
    // La cabina se modela en el extremo X inicial. En los demás coches manda P1.
    return modelo.is_m || modelo.doors_x[0]<modelo.length/2 ? -1 : 1;
  }
  function cambiarComposicion(unidadNueva,id,destino){
    const entrante=montarTren(T,datos,catalogo,unidadNueva,id);
    cancelarRecorrido();
    finalizarCambio();
    cancelarGiros();
    viaje=null;
    caraPulsada=null;
    const saliente=tren, limites=new T.Box3().setFromObject(entrante.raiz);
    const cambiaModo=Boolean(aislado)!==Boolean(id);
    const desde=!cambiaModo && !id && objetivo.equals(total)?total:null;
    const encuadre=desde?.clone();
    if(encuadre) objetivo=encuadre;
    const piezaAnterior=saliente.limites.get(seleccionado);
    const piezaNueva=entrante.limites.get(destino);
    if(piezaAnterior && piezaNueva && !objetivo.equals(total)){
      const punto=piezaAnterior.getCenter(new T.Vector3());
      if(objetivo.containsPoint(punto)){
        objetivo=objetivo.clone().translate(piezaNueva.getCenter(new T.Vector3()).sub(punto));
      }
    }
    const sentido=sentidoDeMarcha();
    const recorridoX=sentido<0?total.max.x-limites.min.x:limites.max.x-total.min.x;
    const ancho=marco.clientWidth*(escala??escalaDeEncuadre(total,azimut,altura));
    const paso=sentido*(recorridoX+Math.min(recorridoX*.12,ancho*.1));
    tren=entrante;
    unidad=unidadNueva;
    aislado=id;
    angulos.libre=id?[-.63,.32]:[-.27,.22];
    rotularLienzo();
    total=limites;
    entrante.raiz.position.x=-paso;
    escena.add(entrante.raiz);
    oclusion=prepararOclusion(T,tren,catalogo);
    cambio={saliente,paso,desde,encuadre,inicio:performance.now()};
    pedir();
  }
  function encuadrarCambio(){
    vista('libre',total,cambio?.inicio);
  }
  function cabina(){
    const zona=tren.limites.get(aislado+'-pupitre').clone();
    zona.union(tren.limites.get(aislado+'-tabique')).expandByScalar(.15);
    const angulo=[1.05,1.27];
    transicion(zona,...angulo,850,1,new T.Vector2(),false,escalaDeEncuadre(zona,...angulo));
  }
  function guardarVista(){
    return {azimut,altura,zoom,escalaBase,pan:desplazamiento.toArray(),
      min:objetivo.min.toArray(),max:objetivo.max.toArray()};
  }
  function restaurarVista(v){
    viaje=null;
    ({azimut,altura,zoom,escalaBase}=v);
    objetivo=new T.Box3(new T.Vector3().fromArray(v.min),new T.Vector3().fromArray(v.max));
    desplazamiento.fromArray(v.pan);
    pedir();
  }
  return {guardarVista,restaurarVista,cerrar,suspender,reanudar,marcar,enfocar,voltearPuerta,panelEncuadrado,orientar:vista,cambiarComposicion,encuadrarCambio,
    get esUnidad(){return !aislado;},get limites(){return tren.limites;},mostrar,cabina,abrirArmario,alternarPuerta,moverPantografo,alternarPantografo,pantografoElevado,recorrerArmario,cancelarRecorrido,
    puertaAbierta:id=>tren.puertas.get(id)?.abierta??false,
    actualizarPaneles(){tren.actualizarPaneles();pedir();},
    visible:id=>tren.visible(id)};
}
