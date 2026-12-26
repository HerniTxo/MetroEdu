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
import {idPupitre} from '../models/pupitre-ut500.js';
import {alternarTirador} from './tiradores-bogie.mjs';

export function abrirEscena({datos,catalogo,unidad,aislado,elegir=()=>{},acercar=()=>{},alCambiarLado=()=>{},marco=document.getElementById('lienzo'),etiquetasContenedor=document.getElementById('etiquetas-coches')}) {
  const duracionCambio=650;
  let tren=montarTren(T,datos,catalogo,unidad,aislado,{alCargar:pedir});
  let sesion,canvas,renderer;
  let etiquetasCoches=[];
  let oclusion=prepararOclusion(T,tren,catalogo);
  function giroCocheEn(u,cocheId){
    return u?.coches.find(c=>c.id===cocheId)?.sentido===-1?Math.PI:0;
  }
  function giroCoche(cocheId=aislado){
    return giroCocheEn(unidad,cocheId);
  }
  function desplazamientoCoche(u,cocheId){
    const pos=u?.coches.find(c=>c.id===cocheId);
    if(!pos)return 0;
    const largo=pos.sentido===-1?datos.cars[catalogo.coches.get(cocheId).modelo].length/1000:0;
    return pos.origenX/1000-largo;
  }
  function reconstruirEtiquetas(){
    etiquetasCoches=[];
    if(!etiquetasContenedor)return;
    etiquetasContenedor.replaceChildren();
    if(aislado)return;
    for(const p of unidad.coches){
      const span=document.createElement('span');
      span.className='etiqueta-coche';
      span.textContent=catalogo.coches.get(p.id).numero;
      span.style.opacity='0';
      etiquetasContenedor.append(span);
      etiquetasCoches.push({id:p.id,el:span});
    }
  }
  const puntoEtiqueta=new T.Vector3();
  function actualizarEtiquetas(w,h){
    if(!etiquetasCoches.length)return;
    const mostrar=!aislado && !cambio && escala>.022;
    for(const {id,el} of etiquetasCoches){
      if(!mostrar){el.style.opacity='0';continue;}
      const box=tren.limites.get(id);
      if(!box){el.style.opacity='0';continue;}
      puntoEtiqueta.set((box.min.x+box.max.x)/2,box.max.y+.45,(box.min.z+box.max.z)/2).project(cam);
      const px=(puntoEtiqueta.x*.5+.5)*w;
      const py=(-puntoEtiqueta.y*.5+.5)*h;
      const visible=px>=-20 && px<=w+20 && py>=-10 && py<=h+24;
      el.style.left=px.toFixed(1)+'px';
      el.style.top=py.toFixed(1)+'px';
      el.style.opacity=visible?'1':'0';
    }
  }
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
  const geoIntenso=new T.BoxGeometry(1,1,1);
  const geoBordeIntenso=new T.EdgesGeometry(geoIntenso);
  const matRellenoIntenso=new T.MeshBasicMaterial({color:0xff5a00,transparent:true,opacity:.45,depthTest:false,depthWrite:false});
  const matBordeIntenso=new T.LineBasicMaterial({color:0xffd500,transparent:true,opacity:1,depthTest:false,depthWrite:false});
  const resalteIntenso=new T.Group();
  const rellenoIntenso=new T.Mesh(geoIntenso,matRellenoIntenso);
  rellenoIntenso.renderOrder=20;
  const bordeIntenso=new T.LineSegments(geoBordeIntenso,matBordeIntenso);
  bordeIntenso.renderOrder=21;
  resalteIntenso.add(rellenoIntenso,bordeIntenso);
  resalteIntenso.visible=false;
  escena.add(resalteIntenso);
  let destacado=null;
  let destacadoInicio=0;
  const PULSO_DESTACADO_MS=3600;
  const centroIntenso=new T.Vector3(), tamIntenso=new T.Vector3();
  function actualizarDestacado(){
    const box=destacado?tren.limites.get(destacado):null;
    if(!box){resalteIntenso.visible=false;return;}
    box.getCenter(centroIntenso);
    box.getSize(tamIntenso);
    resalteIntenso.position.copy(centroIntenso);
    resalteIntenso.scale.set(
      Math.max(tamIntenso.x+.14,.26),
      Math.max(tamIntenso.y+.14,.26),
      Math.max(tamIntenso.z+.14,.26)
    );
    resalteIntenso.visible=true;
  }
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
    clearTimeout(recorrido.esperaTimer);
    if(recorrido.esperaTimer) abrirArmario(recorrido.id,false);
    if(viaje?.recorrido) viaje=null;
    for(const [parte,visible] of recorrido.capas) tren.capas[parte].visible=visible;
    recorrido=null;
    distancia=180;
    pedir();
  }
  function esPuertaDobleCara(m){
    return Boolean(m&&(m.pulsador||m.codigo==='cabina'||m.codigo==='paso'));
  }
  function puertaViajerosDe(id){
    const m=catalogo.montajes.get(id);
    if(!m)return null;
    if(m.pulsador)return m.id;
    if(m.hoja)return m.puerta;
    return null;
  }
  function puertaDesdeInterior(id){
    const doorId=puertaViajerosDe(id);
    if(!aislado||!doorId||!tren.capotas.has(doorId)||azimut===undefined)return false;
    const azActual=viaje?.angulo??azimut;
    return Math.cos(azActual-giroPuerta(catalogo.montajes.get(doorId)))<0;
  }
  let puertaInteriorActiva=null;
  function notificarLadoPuerta(){
    const actual=Boolean(seleccionado&&puertaDesdeInterior(seleccionado));
    if(actual===puertaInteriorActiva)return;
    puertaInteriorActiva=actual;
    alCambiarLado(actual);
  }
  function giroPuerta(m){
    const base=m.codigo==='paso'?Math.PI/2:anclaje(m,datos.shared_geometry).giro;
    return base+giroCoche(m?.coche);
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
  function voltearCoche(){
    if(!aislado) return;
    cancelarRecorrido();
    const azActual=viaje?.angulo??azimut;
    const elActual=viaje?.elevacion??altura;
    const zActual=viaje?.final??zoom;
    const panActual=viaje?.pan??desplazamiento.clone();
    const escActual=viaje?.escalaFinal??escalaBase;
    return transicion(objetivo,azActual+Math.PI,elActual,duracionCambio,zActual,panActual,false,escActual);
  }
  function irAEncuadre(m,box,vista,duracion){
    const angulo=anclaje(m,datos.shared_geometry).giro+vista.yaw+giroCoche(m?.coche);
    const escala=box.getBoundingSphere(new T.Sphere()).radius*2.16/
      Math.min(marco.clientWidth,marco.clientHeight);
    const pan=new T.Vector2(-vista.x*marco.clientWidth,vista.y*marco.clientHeight);
    pan.multiplyScalar(escala/vista.zoom);
    transicion(box,angulo,vista.pitch,duracion,vista.zoom,pan,false,escala);
  }
  function recorrerArmario(id,terminar,{duracion=1050,espera=560,abrirAlFinal=true}={}){
    cancelarRecorrido();
    const m=catalogo.montajes.get(id);
    const hasta=tren.limites.get(id).clone().expandByScalar(.5);
    const frontal=m.armarioModular.frente==='E1';
    const pared=m.lado==='izquierdo'?'derecho':'izquierdo';
    const [azBase,elevacion]=encuadreArmario(m);
    const az=azBase+giroCoche(m?.coche);
    const capas=(frontal?['frontal','cabina']:[pared]).map(parte=>[parte,tren.capas[parte].visible]);
    recorrido={id,terminar,capas,espera,abrirAlFinal};
    transicion(hasta,az,elevacion,duracion,1,new T.Vector2(),false,escalaDeEncuadre(hasta,az,elevacion));
    viaje.recorrido=true;
  }
  const giros=new Map();
  function cancelarGiros(){
    for(const giro of giros.values()) giro.cancelar();
    giros.clear();
  }
  function abrirArmario(id,abierto,duracion=500){
    const bisagra=tren.puertasArmario.get(id);
    if(!bisagra) return;
    const desde=bisagra.rotation.y, hasta=abierto?bisagra.userData.anguloAbierto:0;
    if(!giros.has(id)) giros.set(id,movimiento());
    giros.get(id).iniciar(k=>{
      girarPuertaArmario(bisagra,T.MathUtils.lerp(desde,hasta,k));
      pedir();
    },duracion);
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
      if(destacado===id) actualizarDestacado();
      pedir();
    },(puerta.duracion??900)*Math.abs(hasta-desde),puerta.curva??(k=>k));
    return puerta.abierta;
  }
  function capotaAbierta(id){
    return tren.capotas.get(id)?.abierta??false;
  }
  function moverCapota(id,abrir){
    const capota=tren.capotas.get(id);
    if(!capota||cambio)return capota?.abierta??false;
    capota.abierta=Boolean(abrir);
    const desde=capota.progreso, hasta=capota.abierta?1:0;
    const clave='capota:'+id;
    if(!giros.has(clave))giros.set(clave,movimiento());
    giros.get(clave).iniciar(k=>{
      capota.progreso=T.MathUtils.lerp(desde,hasta,k);
      capota.aplicar(capota.progreso);
      const box=tren.limites.get(seleccionado);
      if(box&&(seleccionado===id||seleccionado===catalogo.montajes.get(id).pulsador))
        resalte.box.copy(box).expandByScalar(.035);
      if(destacado===id) actualizarDestacado();
      pedir();
    },(capota.duracion??600)*Math.abs(hasta-desde),capota.curva??(k=>k));
    return capota.abierta;
  }
  function alternarCapota(id){
    const capota=tren.capotas.get(id);
    if(!capota||cambio)return capota?.abierta??false;
    return moverCapota(id,!capota.abierta);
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
    if(cambio?.calentamiento){
      cambio.calentamiento=false;
    }else{
      if(cambio && cambio.inicio==null) cambio.inicio=t;
      if(viaje && viaje.inicio==null) viaje.inicio=t;
    }
    if (viaje && viaje.inicio!=null) {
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
          if(recorrido.abrirAlFinal!==false) abrirArmario(recorrido.id,true);
          if(recorrido.espera>0){
            recorrido.esperaTimer=setTimeout(()=>{
              if(!recorrido) return;
              const {terminar}=recorrido;
              recorrido.esperaTimer=null;
              terminar();
            },recorrido.espera);
          }else{
            const {terminar}=recorrido;
            viaje=null;
            terminar();
            return;
          }
        }
      }
      if(f<1) pedir(); else viaje=null;
    }
    const w=marco.clientWidth,h=marco.clientHeight;
    if(!w || !h) return;
    ajustarResolucion(renderer,w,h);
    if(cambio && cambio.inicio!=null){
      const dur=cambio.duracion??duracionCambio;
      const f=T.MathUtils.clamp((t-cambio.inicio)/dur,0,1);
      if(f===1) finalizarCambio();
      else {
        const k=f*f*(3-2*f);
        if(cambio.tipo==='desacoplar'){
          for(const {nodo,xInicial,dir} of cambio.coches){
            nodo.position.x=xInicial+dir*cambio.paso*k;
          }
        }else if(cambio.tipo==='acoplar'){
          for(const {nodo,xFinal,dir} of cambio.coches){
            nodo.position.x=xFinal+dir*cambio.paso*(1-k);
          }
        }else{
          cambio.saliente.raiz.position.x=cambio.paso*k;
          tren.raiz.position.x=cambio.paso*(k-1);
          if(cambio.azimutFinal!=null) azimut=T.MathUtils.lerp(cambio.azimutInicial,cambio.azimutFinal,k);
          if(cambio.objetivoFinal){
            objetivo.min.copy(cambio.objetivoInicial.min).lerp(cambio.objetivoFinal.min,k);
            objetivo.max.copy(cambio.objetivoInicial.max).lerp(cambio.objetivoFinal.max,k);
          }
          if(cambio.escalaArco!=null){
            escalaBase=T.MathUtils.lerp(cambio.escalaBaseInicial,cambio.escalaArco,Math.sin(Math.PI*k));
          }
          if(cambio.encuadre===objetivo){
            objetivo.min.copy(cambio.desde.min).lerp(total.min,k);
            objetivo.max.copy(cambio.desde.max).lerp(total.max,k);
            if(cambio.escalaFinal!=null) escalaBase=T.MathUtils.lerp(cambio.escalaInicial,cambio.escalaFinal,k);
          }
        }
      }
    }
    objetivo.getCenter(centro);
    orientar(cam,centro,distancia,azimut,altura);
    notificarLadoPuerta();
    escalaBase??=escalaDeEncuadre(objetivo,azimut,altura);
    escala=escalaBase/zoom;
    const x=desplazamiento.x,y=desplazamiento.y;
    proyectarFrontal(cam,w*escala/2,h*escala/2,x,y);
    actualizarEtiquetas(w,h);
    tren.prepararPegatinasInterior();
    const pulsarIntenso=Boolean(destacado && resalteIntenso.visible) && (t-destacadoInicio)<PULSO_DESTACADO_MS;
    if(resalteIntenso.visible){
      matRellenoIntenso.opacity=pulsarIntenso?.34+.22*(.5+.5*Math.sin(t*.0055)):.45;
    }
    if(cambio){
      resalte.visible=false;
      renderer.render(escena,cam);
      pedir();
      return;
    }
    oclusion.dibujar(cam,recorrido?.id??seleccionado??(aislado?destacado:null),()=>renderer.render(escena,cam));
    if(pulsarIntenso) pedir();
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
    notificarLadoPuerta();
    pedir();
  }
  function destacar(id) {
    destacado=id||null;
    if(destacado) destacadoInicio=performance.now();
    actualizarDestacado();
    pedir();
  }
  function encuadreNeumatico(id) {
    const panel=panelDelBloque(catalogo.montajes.get(id),catalogo);
    const box=panel&&tren.limites.get(panel.id);
    if(!box)return;
    return {
      hasta:box.clone().expandByScalar(.10),
      angulo:anclaje(panel,datos.shared_geometry).giro+vistaPanelNeumatico.yaw+giroCoche(panel?.coche),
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
      const [az,el]=encuadreArmario(catalogo.montajes.get(m.padre),true);
      const orientacion=[az+giroCoche(m?.coche),el];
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
      const giro=giroCoche(m?.coche);
      const hasta=box.clone().expandByScalar(.35);
      const az=m.lado==='izquierdo'?Math.PI:0;
      const angulo=m.zona==='salon'?[az-.38+giro,1.08]:
        m.zona==='armarios'?[(m.armarioModular?.frente==='E1'?-Math.PI/2:az)+giro,0]:
        m.zona==='cabina'?[Math.PI/2+giro,m.objeto===idPupitre?.58:m.codigo==='paso'||m.codigo==='tabique'?.32:1.15]:[az+giro,.08];
      return transicion(hasta,...angulo,850,1,new T.Vector2(),false,escalaDeEncuadre(hasta,...angulo));
    }
    const tipo=({cubierta:'arriba',bajos:'abajo'})[m?.zona] ??
      (m?.lado==='izquierdo' ? 'izquierdo' : m?.lado==='derecho' ? 'derecho':'libre');
    const hasta=box.clone().expandByScalar(.35);
    const [azBase,elBase]=angulos[tipo];
    const angulo=[tipo==='libre'?azBase:azBase+giroCoche(m?.coche),elBase];
    transicion(hasta,...angulo,850,1,new T.Vector2(),false,escalaDeEncuadre(hasta,...angulo));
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
  function esVentanaAtravesable(hit){
    if(!aislado) return false;
    if(!hit.object.material?.userData?.ventana) return false;
    const id=identidadImpacto(hit);
    return !id || !catalogo.montajes.has(id);
  }
  const ray=new T.Raycaster();
  function pulsar(e,accionar=true) {
    if(cambio) return;
    const r=canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),cam);
    const hit=ray.intersectObject(tren.raiz,true).find(h=>impactoVisible(h) && oclusion.visible(h) && !esVentanaAtravesable(h));
    if(!hit){elegir(null);return;}
    if(hit.object.userData.tiradorBogie){
      if(accionar)alternarTirador(hit.object,pedir);
      return false;
    }
    const impacto=identidadImpacto(hit);
    const montaje=catalogo.montajes.get(impacto);
    const id=montaje?.hoja?montaje.puerta:impacto;
    if(id) elegir(id);
    const puerta=catalogo.montajes.get(id);
    if(aislado && esPuertaDobleCara(puerta)){
      if(puerta.codigo==='paso'){
        caraPulsada={id,interior:ray.ray.direction.x*(giroCoche()?-1:1)>0};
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
    if(viaje?.recorrido || recorrido?.esperaTimer)cancelarRecorrido();
    viaje=null;
    sesion?.cerrarSesion();
    sesion=null;
    etiquetasCoches=[];
    etiquetasContenedor?.replaceChildren();
  }
  function reanudar(){
    if(sesion)return;
    tren.actualizarPaneles();
    sesion=abrirSesion(T);
    ({canvas,renderer}=sesion);
    canvas.tabIndex=0;
    rotularLienzo();
    reconstruirEtiquetas();
    marco.replaceChildren(canvas);
    controlarCamara(sesion,{
      iniciar(){
        if(viaje?.recorrido || recorrido?.esperaTimer)cancelarRecorrido();
        viaje=null;
      },
      pulsar,
      doble(e){ const id=pulsar(e,false); if(id)acercar?.(); else if(id!==false)vista('libre'); },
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
    geoIntenso.dispose();
    geoBordeIntenso.dispose();
    matRellenoIntenso.dispose();
    matBordeIntenso.dispose();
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
    if(cambio.tipo==='acoplar'){
      for(const {nodo,xFinal} of cambio.coches) nodo.position.x=xFinal;
    }
    if(cambio.azimutFinal!=null){
      azimut=Math.atan2(Math.sin(cambio.azimutFinal),Math.cos(cambio.azimutFinal));
    }
    if(cambio.objetivoFinal) objetivo=cambio.objetivoFinal;
    if(cambio.escalaBaseInicial!=null) escalaBase=cambio.escalaBaseInicial;
    cambio.saliente.raiz.removeFromParent();
    cambio.saliente.liberar();
    tren.raiz.position.set(0,0,0);
    resalte.visible=tren.limites.has(seleccionado);
    if(cambio.encuadre===objetivo){
      objetivo=total;
      if(cambio.escalaFinal!=null) escalaBase=cambio.escalaFinal;
    }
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
    const entrante=montarTren(T,datos,catalogo,unidadNueva,id,{alCargar:pedir});
    cancelarRecorrido();
    finalizarCambio();
    cancelarGiros();
    viaje=null;
    caraPulsada=null;
    const saliente=tren, unidadAnterior=unidad, aisladoAnterior=aislado;
    const limites=new T.Box3().setFromObject(entrante.raiz);
    const cambiaModo=Boolean(aisladoAnterior)!==Boolean(id);
    const anchoVista=marco.clientWidth*(escala??escalaDeEncuadre(total,azimut,altura));
    const inicio=performance.now();
    if(cambiaModo){
      const desacoplar=Boolean(id);
      const refId=desacoplar?id:aisladoAnterior;
      const uRef=desacoplar?unidadAnterior:unidadNueva;
      const dx=desplazamientoCoche(uRef,refId);
      const xRef=desacoplar?(uRef.coches.find(c=>c.id===refId)?.origenX??0)/1000:(entrante.limites.get(refId)?.getCenter(new T.Vector3()).x??0);
      objetivo=objetivo.clone().translate(new T.Vector3(desacoplar?-dx:dx,0,0));
      const unidadBox=desacoplar?total:limites;
      const desplazamiento=Math.max(unidadBox.max.x-unidadBox.min.x,anchoVista*.8);
      if(desacoplar){
        saliente.raiz.position.set(-dx,0,0);
        const coches=[];
        for(const c of saliente.raiz.children){
          if(!c.userData.id)continue;
          if(c.name===id){c.visible=false;continue;}
          const cx=saliente.limites.get(c.name)?.getCenter(new T.Vector3()).x??c.position.x;
          coches.push({nodo:c,xInicial:c.position.x,dir:cx<xRef?-1:1});
        }
        cambio={tipo:'desacoplar',saliente,coches,paso:desplazamiento,inicio:null,duracion:950,calentamiento:true};
      }else{
        saliente.raiz.visible=false;
        const coches=[];
        for(const c of entrante.raiz.children){
          if(!c.userData.id||c.name===aisladoAnterior)continue;
          const xFinal=c.position.x;
          const cx=entrante.limites.get(c.name)?.getCenter(new T.Vector3()).x??xFinal;
          const dir=cx<xRef?-1:1;
          c.position.x=xFinal+dir*desplazamiento;
          coches.push({nodo:c,xFinal,dir});
        }
        cambio={tipo:'acoplar',saliente,coches,paso:desplazamiento,inicio:null,duracion:950,calentamiento:true};
      }
      tren=entrante;
      unidad=unidadNueva;
      aislado=id;
      angulos.libre=id?[-.63,.32]:[-.27,.22];
      rotularLienzo();
      reconstruirEtiquetas();
      total=limites;
      escena.add(entrante.raiz);
      if(destacado) destacadoInicio=performance.now();
      actualizarDestacado();
      oclusion=prepararOclusion(T,tren,catalogo);
      pedir();
      return;
    }
    const desde=!id && objetivo.equals(total)?total:null;
    const encuadre=desde?.clone();
    const escalaInicial=encuadre?escalaBase:null;
    const escalaFinal=encuadre?escalaDeEncuadre(limites,azimut,altura):null;
    if(encuadre) objetivo=encuadre;
    const piezaAnterior=saliente.limites.get(seleccionado);
    const piezaNueva=entrante.limites.get(destino);
    let azimutInicial=null, azimutFinal=null;
    let objetivoInicial=null, objetivoFinal=null;
    let escalaBaseInicial=null, escalaArco=null, duracion=duracionCambio;
    if(piezaAnterior && piezaNueva && !objetivo.equals(total)){
      const punto=piezaAnterior.getCenter(new T.Vector3());
      if(objetivo.containsPoint(punto)){
        objetivoInicial=objetivo.clone();
        objetivoFinal=objetivo.clone().translate(piezaNueva.getCenter(new T.Vector3()).sub(punto));
        objetivo=objetivoInicial.clone();
        const giroAnt=giroCocheEn(unidadAnterior,aisladoAnterior);
        const giroNue=giroCocheEn(unidadNueva,id);
        if(giroAnt!==giroNue){
          duracion=850;
          azimutInicial=azimut;
          azimutFinal=azimut+Math.PI;
          escalaBaseInicial=escalaBase??escalaDeEncuadre(objetivoFinal,azimut,altura);
          escalaArco=Math.min(escalaDeEncuadre(limites,azimutFinal,altura),escalaBaseInicial*1.85);
        }
      }
    }
    let sentido=sentidoDeMarcha();
    if(id && aisladoAnterior && unidadAnterior.serie===unidadNueva.serie){
      const idxAnt=unidadAnterior.coches.findIndex(c=>c.id===aisladoAnterior);
      const idxNue=unidadNueva.coches.findIndex(c=>c.id===id);
      if(idxAnt>=0 && idxNue>=0 && idxAnt!==idxNue){
        sentido=idxNue<idxAnt?1:-1;
      }
    }
    const recorridoX=sentido<0?total.max.x-limites.min.x:limites.max.x-total.min.x;
    const paso=sentido*(recorridoX+Math.min(recorridoX*.12,anchoVista*.1));
    tren=entrante;
    unidad=unidadNueva;
    aislado=id;
    angulos.libre=id?[-.63,.32]:[-.27,.22];
    rotularLienzo();
    reconstruirEtiquetas();
    total=limites;
    entrante.raiz.position.x=-paso;
    escena.add(entrante.raiz);
    actualizarDestacado();
    oclusion=prepararOclusion(T,tren,catalogo);
    cambio={tipo:'desfile',saliente,paso,desde,encuadre,escalaInicial,escalaFinal,
      azimutInicial,azimutFinal,objetivoInicial,objetivoFinal,escalaBaseInicial,escalaArco,duracion,inicio};
    pedir();
  }
  function encuadrarCambio(){
    vista('libre',total);
    if(cambio && viaje){
      viaje.inicio=cambio.inicio==null?null:cambio.inicio;
      if(cambio.duracion!=null) viaje.duracion=cambio.duracion;
    }
  }
  function cabina(){
    const zona=tren.limites.get(aislado+'-pupitre').clone();
    zona.union(tren.limites.get(aislado+'-tabique')).expandByScalar(.15);
    const angulo=[1.05+giroCoche(),1.27];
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
  return {guardarVista,restaurarVista,cerrar,suspender,reanudar,marcar,destacar,enfocar,voltearPuerta,voltearCoche,panelEncuadrado,orientar:vista,cambiarComposicion,encuadrarCambio,
    get esUnidad(){return !aislado;},get limites(){return tren.limites;},mostrar,cabina,abrirArmario,alternarPuerta,puertaDesdeInterior,capotaAbierta,moverCapota,alternarCapota,moverPantografo,alternarPantografo,pantografoElevado,recorrerArmario,cancelarRecorrido,
    puertaAbierta:id=>tren.puertas.get(id)?.abierta??false,
    actualizarPaneles(){tren.actualizarPaneles();pedir();},
    visible:id=>tren.visible(id)};
}
