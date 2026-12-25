import {identificarPivotes,indexarComponentes} from '../motor/componentes.mjs';
import {controlarCamara} from '../motor/controles.mjs';
import {abrirSesion} from '../motor/sesion.mjs';
import {ajustarResolucion, escalaEncuadre, orientar, proyectarFrontal, liberarPieza, iluminarPieza} from '../motor/grafica.mjs';
import {recursoModelo} from '../datos/modelos.mjs';
import {prepararPanel} from './panel-neumatico.mjs';
import {movimiento} from '../planos/movimiento.mjs';
import {leerLlaves} from '../planos/panel-neumatico.mjs';
import {alCargarPegatina} from '../models/pegatina.js';
import encuadres from '../datos/encuadres.mjs';
let camaraGuardada, parpadeo, intervaloParpadeo, faseParpadeo = true, inicial, quitarAvisoPegatina;
const esInstrumento=f=>Boolean(f?.medida||f?.presiones||f?.teclasActivas||f?.lineaPilotos||typeof f?.actual==='number');
const esPilotoConParpadeo=f=>['piloto.js','pulsador.js'].includes(f?.modulo)&&!f?.pupitreFijo&&'encendido' in f;
const ESTADOS_TEXTO={apagado:'Apagado',encendido:'Encendido',parpadeo:'Parpadeo'};
const el = id => document.getElementById(id);
const clavePiezaActual=()=>ficha.lineaPilotos?ficha.id+':'+(ficha.composicion??'apilada'):ficha.id;
function detenerParpadeo(){
  clearInterval(intervaloParpadeo);
  intervaloParpadeo=null;
  faseParpadeo=true;
}
function iniciarParpadeo(turno,alAlternar){
  detenerParpadeo();
  intervaloParpadeo=setInterval(()=>{
    if(revision!==turno)return detenerParpadeo();
    faseParpadeo=!faseParpadeo;
    alAlternar(faseParpadeo);
    dibujar();
  },550);
}
const consulta = new URL(import.meta.url).search;
const vista = el('vista');
let ficha={}, cerrar, modulo, revision = 0;
let panelNeumatico, alturaPantografo=0;
const maniobraPantografo=movimiento();
const maniobraTeclas=movimiento();
let T, renderer, escena, pieza, x, y, zoom3D = 1, panX = 0, panY = 0;
const duracionMovimiento = 300;
const pulsacionMomentanea=()=>ficha.seta==='momentanea'||ficha.pulsadorMomentaneo;

function animarCambio(objeto) {
  if (!objeto || ficha.moviendoLlave) return;
  objeto.getAnimations().filter(a => a.id === 'accion').forEach(a => a.cancel());
  objeto.animate([{opacity: .83}, {opacity: 1}], {id:'accion', duration:duracionMovimiento, easing:'ease-out'});
}

function botonesModelo() {
  const pulsador = 'pulsado' in ficha;
  const palanca = 'subido' in ficha;
  const bloqueado = ficha.tapa === 'cerrada' || ficha.proteccion === 'cerrada';
  el('acciones').hidden = !pulsador && !palanca;
  el('palanca').hidden = !palanca;
  el('palanca').textContent = ficha.subido ? 'Bajar palanca' : 'Subir palanca';
  el('palanca').ariaPressed = String(Boolean(ficha.subido));
  el('pulsar').hidden = !pulsador;
  el('pulsar').disabled = bloqueado;
  el('pulsar').textContent = ficha.pulsado && !pulsacionMomentanea() ? 'Soltar' : 'Pulsar';
  el('pulsar').ariaPressed = String(Boolean(ficha.pulsado));
}

function controlarEscala(x, y) {
  let control, proporcion;
  if (ficha.medida) {
    control = el('medida');
    const [ancho,alto]=pieza.getObjectByName('escala').userData.superficie;
    const aguja=pieza.getObjectByName('aguja');
    const centroY=alto/2-aguja.position.y;
    proporcion = (Math.atan2(x-ancho/2,centroY-y)*180/Math.PI + 120)/240;
  } else if (ficha.presiones) {
    control = el(x < 250 ? 'tdp' : 'freno');
    proporcion = (Math.atan2(Math.abs(x-250),y-253)*180/Math.PI - 10)/150;
  } else {
    const radio = Math.hypot(x-250,y-244);
    control = el(radio < 200 ? 'objetivo' : 'actual');
    proporcion = ((Math.atan2(y-244,x-250)*180/Math.PI + 255) % 360)/330;
  }
  control.value = Number(control.min) + (control.max-control.min)*Math.max(0,Math.min(1,proporcion));
  control.dispatchEvent(new Event('input'));
}

function puntoModelo(evento) {
  if (!pieza || !camaraGuardada || !vista.contains(renderer.domElement)) return;
  const rect = renderer.domElement.getBoundingClientRect();
  const rayo = new T.Raycaster();
  rayo.setFromCamera({
    x: 2*(evento.clientX-rect.left)/rect.width - 1,
    y: 1 - 2*(evento.clientY-rect.top)/rect.height
  },camaraGuardada.ortografica);
  if(ficha.giroMomentaneo && rayo.ray.direction.z<0){
    const impacto=rayo.intersectObject(pieza).find(({object})=>
      object.userData.zonaGiro||object.parent?.name==='accion');
    if(impacto && Math.abs(impacto.point.x)>.045){
      const posicion=ficha.posicionesGiro.find(({grados})=>grados*impacto.point.x<0);
      return {grados:posicion?.grados};
    }
    return;
  }
  if(ficha.teclasMomentaneas && rayo.ray.direction.z<0){
    return {tecla:rayo.intersectObject(pieza)[0]?.object.userData.tecla};
  }
  if(ficha.panelEquipo){
    let nodo=rayo.intersectObject(pieza)[0]?.object;
    while(nodo){
      if(nodo.name==='metacrilato')return {panel:'tapa'};
      if(nodo.userData.teclaPanel)return {panel:nodo.userData.teclaPanel};
      nodo=nodo.parent;
    }
  }
  if(ficha.pulsadorMomentaneo){
    let nodo=rayo.intersectObject(pieza)[0]?.object;
    const objetivo='giroFrontal' in ficha?'accion-pulsador':'accion';
    while(nodo&&nodo.name!==objetivo)nodo=nodo.parent;
    return {tecla:Boolean(nodo)};
  }
  if (ficha.panelNeumatico) {
    let nodo = rayo.intersectObject(pieza)[0]?.object;
    while (nodo && !nodo.userData.referenciaPanel) nodo = nodo.parent;
    if (nodo) return {referenciaPanel: nodo.userData.referenciaPanel};
  }
  if (ficha.colorManeta) {
    const maneta = pieza.getObjectByName('maneta');
    let nodo = rayo.intersectObject(pieza)[0]?.object;
    while (nodo && nodo !== maneta) nodo = nodo.parent;
    if (nodo) return {girarManeta: true};
  }
  if(ficha.tapa==='abierta'||ficha.proteccion==='abierta'){
    let n=rayo.intersectObject(pieza)[0]?.object;
    while(n){
      if(n.name==='metacrilato')return {cerrar:true};
      n=n.parent;
    }
  }
  if(!(ficha.selector||ficha.mando))return;
  const local = rayo.ray.applyMatrix4(pieza.matrixWorld.clone().invert());
  const altura = ficha.selector ? .063 : ficha.mando === 'retrovisor' ? .224 : .119;
  const punto = local.intersectPlane(new T.Plane(new T.Vector3(0,0,1),-altura),new T.Vector3());
  if (!punto || local.direction.z >= 0) return;
  if (ficha.mando === 'retrovisor') return {x:150+punto.x*100,y:150-punto.y*100};
  return {x:punto.x,y:-punto.y};
}

function controlInversor(x,y) {
  if (!ficha.manipulador && (!ficha.insertado || y > .74)) return el('insertar');
  const marcha = x < .42 ? -1 : x > .58 ? 1 : 0;
  return document.querySelector('[data-marcha="' + marcha + '"]');
}

function destinoImagen(evento) {
  if (ficha.llave) {
    if (ficha.llave !== 'individual') return el('accion-llave');
    return;
  }
  if (ficha.id === 'alojamiento-inversor' || ficha.manipulador) {
    const rect = vista.getBoundingClientRect();
    const x = (evento.clientX-rect.left)/rect.width;
    const y = (evento.clientY-rect.top)/rect.height;
    return controlInversor(x,y);
  }
  const punto = puntoModelo(evento);
  if (!punto) return;
  if (punto.referenciaPanel) return {click: () => panelNeumatico?.activar(punto.referenciaPanel)};
  if (punto.girarManeta) return el('girar-maneta');
  if(punto.cerrar)return grupos.get(el(ficha.tapa?'tapa':'proteccion')).querySelector('[value=cerrada]');
  const {x,y} = punto;
  const cerca = (cx,cy,r) => Math.hypot(x-cx,y-cy) <= r;
  if (ficha.mando === 'puertas') {
    if (Math.abs(x)>2.35 || Math.abs(y)>2.52) return;
    const piloto = modulo.pilotos.findIndex(([cx,cy]) => cerca(cx,-cy,.36));
    if (piloto >= 0) return el('piloto-puerta-'+piloto);
    const posicion = Math.abs(x) > Math.abs(y) ? (x < 0 ? 'PI' : 'PD') : (y < 0 ? 'AMBAS' : 'NEUTRO');
    return document.querySelector('[data-posicion="' + posicion + '"]');
  }
  if (ficha.selector) {
    const indice = modulo.puntos[ficha.selector].findIndex(([cx,cy]) => cerca(cx,cy,.33));
    return grupos.get(el('posicion-selector')).children[indice];
  }
  if (ficha.mando === 'retrovisor') {
    const posicion = y > 218 ? 'abajo' : x < 103 ? 'izquierdo' : x > 197 ? 'derecho' : null;
    return grupos.get(el('posicion-mando')).querySelector('[value="' + posicion + '"]');
  }

}

const grupos = new Map();
function prepararOpciones() {
  for (const select of document.querySelectorAll('#mandos-ficha select:not(#display-caracteres)')) {
    let grupo = grupos.get(select);
    if (!grupo) {
      grupo = document.createElement('div');
      grupo.className = 'opciones';
      grupo.setAttribute('role', 'group');
      const etiqueta = select.closest('label');
      grupo.ariaLabel = select.ariaLabel || etiqueta.firstChild.textContent.trim();
      if (etiqueta) {
        const bloque = document.createElement('div');
        bloque.id = etiqueta.id;
        bloque.hidden = etiqueta.hidden;
        etiqueta.replaceWith(bloque);
        bloque.append(...etiqueta.childNodes);
      }
      select.after(grupo);
      grupos.set(select, grupo);
    }
    if (select.id === 'posicion-selector') grupo.className = 'opciones ' + (ficha.selector === 'limpia' ? 'limpia' : 'arco');
    if (select.id === 'posicion-mando') grupo.className = 'opciones retrovisor';
    grupo.hidden = select.hidden;
    select.style.display = 'none';
    grupo.replaceChildren();
    for (const opcion of select.options) {
      if (opcion.hidden) continue;
      const boton = document.createElement('button');
      boton.textContent = opcion.text;
      boton.value = opcion.value;
      boton.onclick = () => {
        select.value = opcion.value;
        select.dispatchEvent(new Event('input'));
        select.dispatchEvent(new Event('change'));
      };
      grupo.append(boton);
    }
  }
}

function sincronizarOpciones() {
  for (const [select, grupo] of grupos) {
    for (const boton of grupo.children) {
      boton.ariaPressed = String(select.value === boton.value);
      boton.disabled = select.disabled;
    }
  }
}

function accionModelo() {
  if (!ficha) return null;
  if (ficha.id === 'piloto-rectangular' || 'colorPiloto' in ficha) return 'encendido';
  if ('subido' in ficha) return 'subido';
  if (ficha.mando === 'acusticas') return 'sonido';
  if (ficha.mando === 'retrovisor' && ficha.posicion !== 'abajo') return 'mantener';
  if (ficha.selector === 'limpia') return 'agua';
  if (ficha.tapa === 'cerrada' || ficha.proteccion === 'cerrada') return 'tapa';
  if ('pulsado' in ficha) return 'pulsado';
  if ('ondas' in ficha) return 'ondas';
  return null;
}

function actualizarControles() {
  botonesModelo();
  el('ondas').ariaPressed = String(Boolean(ficha.ondas));
  el('ondas').textContent = ficha.ondas ? 'Ocultar ondas' : 'Mostrar ondas';
  if (ficha.tapa) el('tapa').value = ficha.tapa;
  sincronizarOpciones();
  const accion = accionModelo();
  vista.removeAttribute('aria-pressed');
  if (!accion) {
    vista.removeAttribute('tabindex');
    vista.removeAttribute('role');
    return;
  }
  vista.tabIndex = 0;
  vista.setAttribute('role', 'button');
  if (accion === 'sonido') vista.ariaPressed = String(ficha.posicion !== 0);
  else if (accion !== 'tapa') vista.ariaPressed = String(Boolean(ficha[accion]));
}

let pulsacion;
function iniciarPulsacion(evento) {
  const accion = accionModelo();
  if (pulsacion) return;
  const puntero=evento.type==='pointerdown';
  if(puntero&&ficha.giroMomentaneo){
    iniciarGiroMomentaneo(puntoModelo(evento)?.grados,evento);
    return;
  }
  if(puntero&&ficha.teclasMomentaneas){
    iniciarTeclaMomentanea(puntoModelo(evento)?.tecla,evento);
    return;
  }
  if(puntero&&ficha.panelEquipo){
    const destino=puntoModelo(evento)?.panel;
    if(!destino)return;
    pulsacion={panel:destino,id:evento.pointerId,x:evento.clientX,y:evento.clientY};
    vista.setPointerCapture(evento.pointerId);
    if(destino!=='tapa')pulsarPanel(destino,true);
    return;
  }
  if(puntero&&ficha.pulsadorMomentaneo&&!puntoModelo(evento)?.tecla)return;
  const destino = puntero ? destinoImagen(evento) : null;
  if (!destino && !accion) return;
  pulsacion = {
    accion: destino ? 'directo' : accion, destino, inicio: performance.now(), anterior: ficha[accion],
    x: evento.clientX, y: evento.clientY, id: evento.pointerId
  };
  if (destino) return;
  if (accion === 'sonido') {
    const rect = vista.getBoundingClientRect();
    pulsacion.direccion = evento.clientY > rect.top + rect.height / 2 ? 1 : -1;
    cambiarSonido(pulsacion.direccion, true);
  } else if (accion === 'mantener' || accion === 'agua') {
    ficha[accion] = true;
    mostrar();
  } else if (accion === 'pulsado' && ficha.seta !== 'enclavada') {
    ficha.pulsado = true;
    mostrar();
  }
}

function terminarPulsacion(cancelada) {
  const paso = pulsacion;
  pulsacion = null;
  if (!paso) return;
  if(paso.grados!==undefined){
    girarFrontal(0);
    return;
  }
  if(paso.tecla){
    ficha.teclasActivas=[];
    mostrar();
    return;
  }
  if(paso.panel){
    if(paso.panel!=='tapa')pulsarPanel(paso.panel,false);
    else if(!cancelada)el('panel-equipo-tapa').click();
    return;
  }
  if (paso.accion === 'sonido') return cambiarSonido(paso.direccion, false);
  if (paso.accion === 'mantener' || paso.accion === 'agua') {
    ficha[paso.accion] = false;
    mostrar();
    return;
  }
  if (cancelada) {
    if (paso.accion === 'pulsado' && ficha.pulsado !== paso.anterior) {
      ficha.pulsado = paso.anterior;
      mostrar();
    }
    return;
  }
  if (paso.destino) return paso.destino.click();
  if (paso.accion === 'tapa') {
    if (ficha.tapa) ficha.tapa = 'abierta';
    else ficha.proteccion = el('proteccion').value = 'abierta';
  } else if (paso.accion === 'pulsado') {
    const breve = performance.now() - paso.inicio < 350;
    ficha.pulsado = ficha.seta === 'enclavada' || ficha.id === 'pulsador-cabina' ? !paso.anterior : !pulsacionMomentanea() && breve && !paso.anterior;
  } else {
    ficha[paso.accion] = !paso.anterior;
    if (paso.accion === 'encendido' && esPilotoConParpadeo(ficha)) {
      ficha.estadoLuz = ficha.encendido ? 'encendido' : 'apagado';
    }
  }
  mostrar();
}

function cancelarPulsacion() {
  terminarPulsacion(true);
}
vista.addEventListener('pointerdown', e => {
  if (!e.isPrimary) cancelarPulsacion();
  if (e.button !== 0 || !e.isPrimary || (esInstrumento(ficha)&&!ficha.teclasMomentaneas)) return;
  iniciarPulsacion(e);
});
vista.addEventListener('pointermove', e => {
  if (pulsacion?.id === e.pointerId && Math.hypot(e.clientX-pulsacion.x, e.clientY-pulsacion.y) > 7) {
    cancelarPulsacion();
  }
});
vista.addEventListener('pointerup', e => {
  if (pulsacion?.id === e.pointerId) terminarPulsacion(false);
});
vista.addEventListener('pointercancel', cancelarPulsacion);
vista.addEventListener('lostpointercapture', cancelarPulsacion);
vista.addEventListener('keydown', e => {
  if (!accionModelo() || ![' ', 'Enter'].includes(e.key)) return;
  e.preventDefault();
  if (!e.repeat) iniciarPulsacion(e);
});
vista.addEventListener('keyup', e => {
  if ([' ', 'Enter'].includes(e.key) && pulsacion && pulsacion.id === undefined) terminarPulsacion(false);
});
vista.addEventListener('focusout', cancelarPulsacion);
window.addEventListener('blur', cancelarPulsacion);
document.addEventListener('visibilitychange', () => { if (document.hidden) cancelarPulsacion(); });
vista.addEventListener('contextmenu', e => {
  if (e.target.closest('#vista,button')) e.preventDefault();
});

function controlesInversor(){
  el('insertar').textContent=ficha.insertado?'Retirar inversor':'Insertar inversor';
  const disponible=ficha.manipulador||ficha.insertado;
  for(const boton of el('inversor').querySelectorAll('[data-marcha]')){
    boton.disabled=!disponible;
    boton.ariaPressed=String(disponible&&Number(boton.dataset.marcha)===ficha.marcha);
  }
}

el('inversor').onclick=e=>{
  const boton=e.target.closest('button');
  if(!boton||!pieza?.userData.transicion)return;
  if(boton.id==='insertar'){
    ficha.insertado=!ficha.insertado;
    ficha.marcha=0;
  }else ficha.marcha=Number(boton.dataset.marcha);
  controlesInversor();
  const turno=++revision,inicio=performance.now();
  const aplicar=pieza.userData.transicion(ficha);
  function avanzar(ahora){
    if(turno!==revision)return;
    const t=Math.max(0,Math.min(1,(ahora-inicio)/duracionMovimiento));
    aplicar(t*t*(3-2*t));
    dibujar();
    if(t<1)requestAnimationFrame(avanzar);
  }
  avanzar(inicio);
};

function animarPiezas(nueva, turno) {
  if (!pieza || !vista.contains(renderer.domElement)) return false;
  const movimientos = [];
  for (const nombre of ['accion','metacrilato',...(nueva.userData.pivotes??[])]) {
    const origen = pieza.getObjectByName(nombre);
    const destino = nueva.getObjectByName(nombre);
    if (!origen?.parent?.visible || !destino?.parent?.visible) continue;
    if (origen.position.equals(destino.position) && origen.quaternion.equals(destino.quaternion)) continue;
    const fin = destino.position.clone();
    const giro = destino.quaternion.clone();
    function aplicar(t) {
      destino.position.lerpVectors(origen.position,fin,t);
      destino.quaternion.slerpQuaternions(origen.quaternion,giro,t);
    }
    aplicar(0);
    movimientos.push({nombre,aplicar});
  }
  if (!movimientos.length) return false;
  const inicio = performance.now();
  function avanzar(ahora) {
    if (turno !== revision) return;
    const t = Math.max(0,Math.min(1,(ahora-inicio)/duracionMovimiento));
    for (const {nombre,aplicar} of movimientos) {
      // Despejar la ruleta antes de girar o alinearla antes de bajar la tapa.
      const segundo = ficha.tapaAbierta ? nombre === 'accion' : nombre === 'tapa-abatible';
      const fase = ficha.selectorConTapa && movimientos.length === 2
        ? Math.max(0,Math.min(1,2*t-Number(segundo))) : t;
      aplicar(1-(1-fase)**3);
    }
    dibujar();
    if (t < 1) requestAnimationFrame(avanzar);
  }
  requestAnimationFrame(avanzar);
  return true;
}

function escalaMundo(w, h) {
  const {medidas, radio} = camaraGuardada;
  const escala = medidas
    ? escalaEncuadre(medidas, w, h)
    : radio * 1.08 / Math.min(h, w / 1.6);
  return 2 * escala / zoom3D;
}

function dibujar() {
  if (!pieza || !camaraGuardada) return;
  const w=vista.clientWidth,h=vista.clientHeight;
  if(!w||!h)return;
  const {centro, radio, ortografica} = camaraGuardada;
  ajustarResolucion(renderer,w,h);
  const escala=escalaMundo(w,h)/2;
  orientar(ortografica, centro, radio*5, -y, x);
  proyectarFrontal(ortografica, w*escala, h*escala, panX, panY);
  renderer.render(escena, ortografica);
}

function sinWebGL(error){
  console.warn('Prueba 3D',error);
  vista.textContent='Vista 3D no disponible. Comprueba WebGL en el navegador.';
  el('vistas').hidden=el('frontal-instrumento').hidden=true;
}

function preparar() {
  const sesion = abrirSesion(T);
  cerrar=sesion.cerrarSesion;
  renderer = sesion.renderer;
  const observador = new ResizeObserver(() => sesion.solicitarDibujo(dibujar));
  observador.observe(vista);
  sesion.eventos.signal.addEventListener('abort', () => observador.disconnect(), {once:true});
  escena = new T.Scene();
  iluminarPieza(T,escena);
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label', 'Girar con las flechas');
  function aplicarPellizco3D(factor, mx, my, mdx, mdy, giro = 0) {
    if (giro) y += giro;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const escalaAnterior = escalaMundo(w,h);
    zoom3D = Math.min(4, Math.max(.5, zoom3D * factor));
    const escalaNueva = escalaMundo(w,h);
    const limite=camaraGuardada.radio*2;
    panX = Math.max(-limite, Math.min(limite, panX + mx * (escalaAnterior - escalaNueva) - mdx * escalaNueva));
    panY = Math.max(-limite, Math.min(limite, panY + my * (escalaAnterior - escalaNueva) - mdy * escalaNueva));
  }
  function recentrar3D() {
    const z0 = camaraGuardada?.zoomInicial ?? 1;
    const x0 = camaraGuardada?.panXInicial ?? 0;
    const y0 = camaraGuardada?.panYInicial ?? 0;
    if (Math.abs(zoom3D - z0) <= .01 && Math.abs(panX - x0) <= .01 && Math.abs(panY - y0) <= .01) return false;
    zoom3D = z0;
    panX = x0;
    panY = y0;
    dibujar();
    return true;
  }
  controlarCamara(sesion, {
    pulsar(e){
      const giratorio='giroFrontal' in ficha;
      if(ficha.giroMomentaneo)return;
      if(!camaraGuardada||pieza?.userData.ficha!==ficha.id||(!giratorio&&!ficha.tapaAbatible&&!ficha.tiradorEmergencia&&!ficha.desbloqueoPuertas&&!esInstrumento(ficha)))return;
      const rect=canvas.getBoundingClientRect();
      const ray=new T.Raycaster();
      ray.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},camaraGuardada.ortografica);
      const hit=ray.intersectObject(pieza)[0];
      if(!hit||ray.ray.direction.z>=0)return;
      if(hit.object.parent?.name==='tapa-abatible' && (ficha.tapaAbatible||ficha.selectorConTapa)){
        el('tapa-abatible').click();
        return;
      }
      if(ficha.tapaAbatible)return;
      if(ficha.lineaPilotos){
        const impacto=pieza.userData.identificarImpacto?.(hit);
        if(!impacto)return;
        if(impacto.tipo==='tapa-manual')animarTapaManualLinea();
        else if(impacto.tipo==='prueba-lamparas')el('prueba-lamparas').click();
        else if(impacto.tipo==='piloto'||impacto.tipo==='pulsador')ciclarPilotoLinea(impacto.id);
        return;
      }
      if(ficha.desbloqueoPuertas){
        let nodo=hit.object;
        while(nodo&&!nodo.userData.accionDesbloqueo)nodo=nodo.parent;
        const accion=nodo?.userData.accionDesbloqueo;
        if(accion==='tapa')el('desbloqueo-tapa').click();
        else if(accion==='bombin')el('desbloqueo-bombin').click();
        else if(accion==='palanca')el('desbloqueo-palanca').click();
        else if(accion==='rearmar')el('desbloqueo-rearmar').click();
      }else if(ficha.tiradorEmergencia){
        let nodo=hit.object;
        while(nodo&&!nodo.userData.accionTirador)nodo=nodo.parent;
        const accion=nodo?.userData.accionTirador;
        if(accion==='tapa')el('tirador-tapa').click();
        else if(accion==='tirar')el('tirador-accionar').click();
        else if(accion==='rearmar')el('tirador-rearmar').click();
      }else if(giratorio){
        if(ficha.selectorConTapa && !ficha.tapaAbierta && hit.object.parent?.name==='accion'){
          el('tapa-abatible').click();
          return;
        }
        if(hit.object.parent===pieza.getObjectByName('accion')){
          if(ficha.posicionesGiro?.length){
            const actual=ficha.posicionesGiro.findIndex(p=>p.grados===ficha.giroFrontal);
            girarFrontal(ficha.posicionesGiro[(actual+1)%ficha.posicionesGiro.length].grados);
          }else el('girar-frontal').click();
        }
      }else if(ficha.teclasActivas && !ficha.teclasMomentaneas){
        const id=hit.object.userData.tecla;
        if(id)el('teclas-alternativas').querySelector('[data-id="'+id+'"]')?.click();
      }else if(!ficha.teclasMomentaneas){
        const [w,h]=pieza.getObjectByName('escala').userData.superficie;
        controlarEscala(hit.point.x+w/2,h/2-hit.point.y);
      }
    },
    cancelarPulsacion,
    doble(){ if (recentrar3D()) cancelarPulsacion(); },
    girar(dx, dy){
      cancelarPulsacion();
      x += dy * .01;
      y += dx * .01;
      dibujar();
    },
    desplazar(dx, dy){
      aplicarPellizco3D(1, 0, 0, dx, -dy);
      dibujar();
    },
    pellizco(...args){
      aplicarPellizco3D(...args);
      dibujar();
    }
  });
}

function alternarTecla(tecla) {
  if (!ficha.teclasActivas || !tecla) return;
  const id = tecla.dataset.id;
  const activas = new Set(ficha.teclasActivas);
  if (activas.has(id)) activas.delete(id);
  else activas.add(id);
  ficha.teclasActivas = [...activas];
  mostrar();
}

function iniciarTeclaMomentanea(tecla,evento){
  if(!tecla||pulsacion)return;
  pulsacion={tecla,id:evento.pointerId,x:evento.clientX,y:evento.clientY};
  ficha.teclasActivas=[tecla];
  mostrar();
}

function conectarPulsacionMomentanea(boton,iniciar,activa){
  boton.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return;
    boton.setPointerCapture(e.pointerId);
    iniciar(e);
  };
  boton.onkeydown=e=>{
    if(![' ','Enter'].includes(e.key))return;
    e.preventDefault();
    if(!e.repeat)iniciar(e);
  };
  function soltar(){
    if(activa())cancelarPulsacion();
  }
  boton.onpointerup=boton.onpointercancel=boton.onlostpointercapture=boton.onblur=soltar;
  boton.onkeyup=e=>{if([' ','Enter'].includes(e.key))soltar();};
}

function vistaEnlazada(predeterminada){
  const params=new URLSearchParams(location.search);
  const ruta=params.get('componente');
  if(ruta){
    const nodo=indexarComponentes(pieza).get(ruta);
    if(nodo){
      const limites=new T.Box3().setFromObject(nodo);
      if(!limites.isEmpty()&&limites.getSize(new T.Vector3()).length()>0)camaraGuardada={limites};
    }
  }
  encuadrar(params.get('vista')==='frontal'?undefined:predeterminada);
}
function encuadrar(guardada){
  const limites=camaraGuardada?.limites??new T.Box3().setFromObject(pieza);
  const esfera=limites.getBoundingSphere(new T.Sphere());
  const {center:centro,radius:radio}=esfera;
  const vistaInicial={pitch:0,yaw:0,x:0,y:0,zoom:1,...guardada};
  const manual=Boolean(guardada&&guardada===encuadres[ficha.id]);
  x=vistaInicial.pitch;
  y=-vistaInicial.yaw;
  zoom3D=manual?vistaInicial.zoom:1;
  panX=manual?-vistaInicial.x*radio*2.16*1.6/zoom3D:0;
  panY=manual?vistaInicial.y*radio*2.16/zoom3D:0;
  const ortografica=new T.OrthographicCamera(-1,1,1,-1,.001,radio*12);
  orientar(ortografica,centro,radio*5,-y,x);
  const medidas=manual?null:limites.clone().applyMatrix4(ortografica.matrixWorldInverse).getSize(new T.Vector3());
  camaraGuardada={limites,centro,radio,ortografica,medidas,
    zoomInicial:zoom3D,panXInicial:panX,panYInicial:panY};
}

el('frontal-instrumento').onclick=()=>{
  if(pieza?.userData.ficha!==ficha.id)return;
  encuadrar();
  dibujar();
};

function sincronizarLineaPilotos(){
  if(!ficha.lineaPilotos)return;
  const abierta=ficha.tapaManual==='abierta';
  el('prueba-lamparas').ariaPressed=String(Boolean(ficha.pruebaLamparas));
  el('tapa-manual-linea').ariaExpanded=String(abierta);
  el('tapa-manual-linea').textContent=abierta?'Cerrar tapa MANUAL':'Abrir tapa MANUAL';
  for(const boton of el('teclas-alternativas').querySelectorAll('button')){
    const id=boton.dataset.id;
    const estado=ficha.estados?.[id]??'apagado';
    boton.dataset.estado=estado;
    boton.ariaPressed=String(estado!=='apagado');
    boton.disabled=id==='manual'&&!abierta;
    const etiqueta=boton.querySelector('.estado-piloto');
    if(etiqueta)etiqueta.textContent=ESTADOS_TEXTO[estado];
  }
}

function animarTapaManualLinea(){
  if(!ficha.lineaPilotos||!pieza?.userData.tapaManual)return;
  ficha.tapaManual=ficha.tapaManual==='abierta'?'cerrada':'abierta';
  sincronizarLineaPilotos();
  const pivot=pieza.userData.tapaManual;
  const inicio=pivot.rotation.x;
  const fin=ficha.tapaManual==='abierta'?-1.89:0;
  maniobraTeclas.iniciar(t=>{
    pivot.rotation.x=inicio+(fin-inicio)*(1-(1-t)**3);
    dibujar();
  },280,t=>t);
}

function ciclarPilotoLinea(id){
  if(!ficha.lineaPilotos)return;
  if(id==='manual'&&ficha.tapaManual==='cerrada'){
    animarTapaManualLinea();
    return;
  }
  ficha.pruebaLamparas=false;
  const actual=ficha.estados?.[id]??'apagado';
  const siguiente=actual==='apagado'?'encendido':actual==='encendido'?'parpadeo':'apagado';
  ficha.estados={...(ficha.estados??{})};
  if(siguiente==='apagado')delete ficha.estados[id];
  else ficha.estados[id]=siguiente;
  faseParpadeo=true;
  mostrar();
}

async function mostrarInstrumento(turno){
  try{
    const clave=clavePiezaActual();
    if(!camaraGuardada||pieza?.userData.clavePieza!==clave){
      detenerParpadeo();
      T=await import('../vendor/three/three.module.min.js');
      if(turno!==revision)return;
      if(!renderer)preparar();
      const nueva=await modulo.modelo(T,ficha);
      if(turno!==revision)return liberarPieza(nueva);
      if(pieza)escena.remove(pieza);
      liberarPieza(pieza);
      pieza=nueva;
      pieza.userData.ficha=ficha.id;
      pieza.userData.clavePieza=clave;
      vistaEnlazada(encuadres[ficha.id]);
      escena.add(pieza);
      renderer.domElement.dataset.modelo=renderer.domElement.dataset.instrumento=ficha.id;
      vista.replaceChildren(renderer.domElement);
    }else if(ficha.lineaPilotos){
      pieza.userData.actualizar({...ficha,omitirTapa:true},faseParpadeo);
    }else if(ficha.medida){
      const aguja=pieza.getObjectByName('aguja');
      const inicio=performance.now(),desde=aguja.rotation.z;
      const hasta=-modulo.grados(ficha.medida.valor)*Math.PI/180;
      function avanzar(t){
        if(turno!==revision)return;
        const k=Math.min(1,Math.max(0,(t-inicio)/duracionMovimiento));
        aguja.rotation.z=hasta+(desde-hasta)*(1-k)**3;
        dibujar();
        if(k<1)requestAnimationFrame(avanzar);
      }
      requestAnimationFrame(avanzar);
    }else if(ficha.teclasMomentaneas){
      pieza.userData.actualizar(ficha,aplicar=>maniobraTeclas.iniciar(t=>{
        aplicar(t);
        dibujar();
      },120));
    }else pieza.userData.actualizar(ficha);
    dibujar();
    if(ficha.lineaPilotos){
      if(pieza.userData.hayParpadeo?.()){
        iniciarParpadeo(turno,fase=>pieza?.userData.aplicarParpadeo?.(fase));
      }else detenerParpadeo();
      return;
    }
    if(ficha.actual>ficha.objetivo){
      let visible=true;
      function alternar(){
        if(turno!==revision)return;
        visible=!visible;
        pieza.userData.actualizar(ficha,visible);
        dibujar();
        parpadeo=setTimeout(alternar,500);
      }
      parpadeo=setTimeout(alternar,500);
    }
  }catch(error){
    if(turno!==revision)return;
    sinWebGL(error);
  }
}

async function mostrar(error = '', reutilizarLlave = false) {
  el('aviso').textContent = error;
  const turno = ++revision;
  actualizarControles();
  if(ficha.inversor)controlesInversor();
  if (ficha.lineaPilotos) {
    vista.setAttribute('aria-label',ficha.nombre);
    sincronizarLineaPilotos();
    return mostrarInstrumento(turno);
  }
  if (ficha.teclasActivas) {
    vista.setAttribute('aria-label',ficha.nombre);
    for(const boton of el('teclas-alternativas').querySelectorAll('button'))
      boton.ariaPressed=String(ficha.teclasActivas.includes(boton.dataset.id));
    return mostrarInstrumento(turno);
  }
  if (ficha.presiones) {
    const {tdp, freno} = ficha.presiones;
    for (const id of ['tdp','freno']) {
      el(id+'-valor').value = ficha.presiones[id].toLocaleString('es-ES') + ' kg/cm²';
    }
    vista.setAttribute('aria-label','TDP '+tdp+' y cilindro '+freno+' kg/cm²');
    return mostrarInstrumento(turno);
  }
  if (!accionModelo()) vista.setAttribute('role', 'img');
  if (ficha.medida) {
    const {valor, unidad, etiqueta} = ficha.medida;
    const sentido = unidad === 'kN' && valor !== 0 ? (valor < 0 ? ' · Frenado' : ' · Tracción') : '';
    const lectura = Math.abs(valor).toLocaleString('es-ES') + ' ' + unidad + sentido;
    el('lectura-medida').value = lectura;
    vista.setAttribute('aria-label', etiqueta + ' · ' + lectura);
    return mostrarInstrumento(turno);
  }
  if (typeof ficha.actual === 'number') {
    for (const id of ['actual','objetivo']) el(id+'-valor').value = ficha[id] + ' km/h';
    vista.setAttribute('aria-label', 'Velocidad actual ' + ficha.actual + ' km/h. Objetivo ' + ficha.objetivo + ' km/h.');
    const aviso = ficha.actual > ficha.objetivo ? 'Sobrevelocidad' : '';
    if(!error)el('aviso').textContent=aviso;
    return mostrarInstrumento(turno);
  }

  if (ficha.placa) {
    const cilindroSolo = ficha.proteccion === 'sin';
    el('placa').disabled = cilindroSolo;
    sincronizarOpciones();
    el('texto-placa').disabled = cilindroSolo || ficha.placa === 'sin';
  }
  if (ficha.seta) {
    const enclavada = ficha.seta === 'enclavada';
    const estado = ficha.pulsado ? (enclavada ? 'Pulsada · Base iluminada' : 'Pulsada') : 'En reposo';
    if (el('estado-seta').value !== estado) el('estado-seta').value = estado;
  }
  if (ficha.selector) {
    el('agua-selector').ariaPressed = String(ficha.agua);
    const estados = ficha.selector === 'limpia'
      ? ['Parado','Velocidad 1','Velocidad 2','Velocidad 3']
      : ['Normal','Maniobra','Acoplamiento'];
    el('estado-selector').value = estados[ficha.posicion] + (ficha.agua ? ' · Agua' : '');
  }
  if (ficha.mando) {
    if (ficha.mando === 'puertas') {
      for (const boton of el('pilotos-puertas').querySelectorAll('button')) {
        boton.ariaPressed = String(boton.dataset.posicion === ficha.posicion);
      }
    }
    const abrir = el('abrir-retrovisor');
    abrir.disabled = ficha.posicion === 'abajo';
    abrir.ariaPressed = String(Boolean(ficha.mantener));
    el('silbato').ariaPressed = String(ficha.mando === 'acusticas' && ficha.posicion === -1);
    el('bocina').ariaPressed = String(ficha.mando === 'acusticas' && ficha.posicion === 1);
    const estado = ficha.mando === 'retrovisor'
      ? (ficha.mantener ? 'Retrovisor ' + ficha.posicion + ' abierto · 45°' : 'Ambos retrovisores cerrados')
      : ficha.mando === 'acusticas' ? ['Silbato','Reposo','Bocina'][ficha.posicion+1] : '';
    if (el('estado-mando').value !== estado) el('estado-mando').value = estado;
  }
  if (ficha.llave) {
    const solo = ficha.llave === 'individual';
    el('controles-llave').hidden = false;
    const estado = ficha.estadoLlave || 0;
    el('accion-llave').textContent = solo
      ? (ficha.reverso ? 'Ver anverso' : 'Ver reverso')
      : ['Insertar llavín', 'Girar 90° y activar', 'Desactivar'][estado];
    el('retirar-llave').hidden = solo;
    el('retirar-llave').disabled = estado !== 1 || ficha.moviendoLlave;
    el('accion-llave').disabled = Boolean(ficha.moviendoLlave);
    el('estado-llave').value = solo
      ? (ficha.reverso ? 'Reverso' : 'Anverso')
      : ['Sin llavín', 'Llavín insertado · Cabina deshabilitada', 'Cabina habilitada'][estado];
  }

  const estadoLuz = esPilotoConParpadeo(ficha)
    ? (ficha.estadoLuz ?? (ficha.encendido ? 'encendido' : 'apagado'))
    : (ficha.encendido ? 'encendido' : 'apagado');
  el('luz').ariaPressed = String(ficha.encendido);
  el('luz').textContent = ficha.encendido ? 'Apagar piloto' : 'Encender piloto';
  el('parpadeo-piloto').ariaPressed = String(estadoLuz === 'parpadeo');
  el('parpadeo-piloto').textContent = estadoLuz === 'parpadeo' ? 'Parpadeando' : 'Parpadeo';
  for(const boton of el('color-piloto').querySelectorAll('button')){
    boton.ariaPressed=String(boton.dataset.color===ficha.colorPiloto);
  }
  for(const boton of el('aro-piloto').querySelectorAll('button')){
    boton.ariaPressed=String((boton.dataset.aro==='si')===ficha.aroMetalico);
  }
  const etiquetaLuz = 'encendido' in ficha
    ? (estadoLuz === 'parpadeo' ? 'Parpadeo' : ficha.encendido ? 'Encendido' : 'Apagado')
    : '';
  vista.setAttribute('aria-label', [ficha.nombre,...[ficha.texto || []].flat(),ficha.colorPiloto,etiquetaLuz].filter(Boolean).join(' '));
  if (reutilizarLlave && pieza?.userData.moverLlave && vista.contains(renderer.domElement)) {
    pieza.userData.moverLlave(ficha.angulo, ficha.insercion);
    dibujar();
    return;
  }
  detenerParpadeo();
  try {
    T = await import('../vendor/three/three.module.min.js');
    if (revision !== turno) return;
    if (!renderer) preparar();
    const nueva = await modulo.modelo(T, ficha);
    if (revision !== turno) return liberarPieza(nueva);
    const enMovimiento = animarPiezas(nueva, turno);
    if (pieza) escena.remove(pieza);
    liberarPieza(pieza);
    pieza = identificarPivotes(nueva);
    pieza.userData.ficha=ficha.id;
    pieza.userData.clavePieza=clavePiezaActual();
    delete renderer.domElement.dataset.instrumento;
    renderer.domElement.dataset.modelo=ficha.id;
    if(!camaraGuardada){
      const aplicar=ficha.pantografoCaptacion?modulo.movimientoPantografo(pieza):undefined;
      aplicar?.(1);
      vistaEnlazada(encuadres[ficha.id]??inicial);
      aplicar?.(0);
    }
    escena.add(pieza);
    if (!reutilizarLlave && !enMovimiento) animarCambio(renderer.domElement);
    if (!vista.contains(renderer.domElement)) vista.replaceChildren(renderer.domElement);
    dibujar();
    if (esPilotoConParpadeo(ficha) && estadoLuz === 'parpadeo') {
      iniciarParpadeo(turno, fase => pieza?.userData.aplicarParpadeo?.(fase));
    }
  } catch (error) {
    if (revision !== turno) return;
    sinWebGL(error);
  }
}

export function cerrarPrueba(){
  quitarAvisoPegatina?.();
  quitarAvisoPegatina = null;
  maniobraPantografo.cancelar();
  alturaPantografo=0;
  cancelarPulsacion();
  maniobraTeclas.cancelar();
  pararAudio();
  panelNeumatico?.cerrar();
  panelNeumatico = null;
  revision++;
  clearTimeout(parpadeo);
  detenerParpadeo();
  if(pieza){
    escena.remove(pieza);
    liberarPieza(pieza);
    pieza=null;
  }
  if(renderer){
    delete renderer.domElement.dataset.instrumento;
    delete renderer.domElement.dataset.modelo;
    cerrar();
    renderer=null;
  }
  ficha={};
  camaraGuardada=null;
  vista.replaceChildren();
}

export async function probar(base){
  const turno=++revision;
  ficha=structuredClone(base);
  el('controles-pantografo').hidden=!base.pantografoCaptacion;
  el('controles-tirador').hidden=!base.tiradorEmergencia;
  if(base.tiradorEmergencia)actualizarTirador();
  el('controles-desbloqueo').hidden=!base.desbloqueoPuertas;
  if(base.desbloqueoPuertas){
    el('desbloqueo-coche').value=String(ficha.numeroCoche??'X');
    el('desbloqueo-puerta').value=String(ficha.numeroPuerta??'X');
    actualizarDesbloqueo();
  }
  const nuevo=await import(recursoModelo(base.modulo,consulta));
  if(turno!==revision)return;
  modulo=nuevo;
  if(base.imagen)quitarAvisoPegatina=alCargarPegatina(dibujar);
  if (base.panelNeumatico) {
    ficha.llavesCerradas = leerLlaves(base.montajePanel);
    panelNeumatico = prepararPanel(modulo.componentes, () => pieza, dibujar, ficha.llavesCerradas, base.montajePanel);
  }
  el('controles-display').hidden=!base.display;
  el('display-cantidad').hidden=Boolean(base.panelEquipo);
  el('controles-panel-equipo').hidden=!base.panelEquipo;
  for(const id of ['panel-equipo-tapa','panel-equipo-HM'])el(id).hidden=base.panelEquipo!=='cesis';
  if(base.panelEquipo)actualizarPanelEquipo();
  if(base.display){
    const cantidad=el('display-caracteres');
    cantidad.replaceChildren(...Array.from({length:modulo.maximoCaracteres},(_,i)=>new Option(i+1,i+1)));
    cantidad.value=ficha.display.caracteres;
    actualizarValorDisplay();
  }
  const rotulos=el('rotulos-selector');
  rotulos.hidden=base.panelSelector?.tipo!=='flg';
  rotulos.querySelectorAll('label').forEach(label=>label.remove());
  if(!rotulos.hidden){
    const campos=[
      ['Cabecera',ficha.panelSelector,'titulo'],
      ...ficha.posicionesGiro.map((posicion,i)=>['Posición '+(i+1),posicion,'rotulo'])
    ];
    for(const [nombre,datos,campo] of campos){
      const label=document.createElement('label');
      const input=document.createElement('input');
      input.type='text';
      input.value=datos[campo];
      input.maxLength=campo==='titulo'?22:12;
      input.onchange=()=>{
        datos[campo]=input.value;
        actualizarBotonesGiro();
        mostrar();
      };
      label.append(nombre,input);
      rotulos.append(label);
    }
  }
  actualizarBotonesGiro();
  el('girar-frontal').hidden = !('giroFrontal' in base) || Boolean(base.posicionesGiro?.length);
  el('girar-frontal').ariaPressed = String(Boolean(base.giroFrontal));
  el('controles-llave').hidden = !base.llave;
  el('controles-llave-de-paso').hidden = !base.colorManeta;
  if (base.colorManeta) {
    el('color-maneta').value = base.colorManeta;
    el('angulo-maneta').value = base.anguloManeta;
    el('angulo-maneta-valor').value = base.anguloManeta + '°';
  }
  const zumbador = typeof base.ondas === 'boolean';
  const velocimetro = typeof base.actual === 'number';
  el('controles-velocidad').hidden = !velocimetro;
  const tieneLinea = Boolean(base.lineaPilotos);
  const instrumento = velocimetro || Boolean(base.medida || base.presiones || base.teclasActivas || tieneLinea);
  vista.classList.toggle('botonera', Boolean(base.teclasActivas));
  el('apagar-botonera').hidden = !base.teclasActivas || base.teclasMomentaneas;
  el('controles-linea-pilotos').hidden = !tieneLinea;
  el('teclas-alternativas').querySelector('summary').textContent = tieneLinea ? 'Pilotos de la línea' : 'Botones del panel';
  el('teclas-alternativas').hidden = !base.teclasActivas && !tieneLinea;
  el('teclas-alternativas').classList.toggle('teclas-momentaneas',Boolean(base.teclasMomentaneas));
  el('teclas-alternativas').classList.toggle('linea-pilotos-lista',tieneLinea);
  if (tieneLinea) {
    const composicion = base.composicion ?? 'apilada';
    ficha.composicion = composicion;
    ficha.estados = {...(base.estados ?? {})};
    ficha.tapaManual = base.tapaManual ?? 'cerrada';
    ficha.pruebaLamparas = Boolean(base.pruebaLamparas);
    el('tapa-manual-linea').hidden = composicion === 'centro' || composicion === 'derecha';
    const panel = el('teclas-alternativas').querySelector('div');
    panel.replaceChildren();
    for (const item of modulo.pilotosLinea) {
      const visible = composicion === 'apilada' || composicion === 'horizontal' || item.bloque === composicion;
      if (!visible || item.tipo === 'zumbador' || item.esPruebaLamparas) continue;
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.dataset.id = item.id;
      const nombre = document.createElement('span');
      nombre.textContent = item.nombre;
      const estado = document.createElement('span');
      estado.className = 'estado-piloto';
      boton.append(nombre, estado);
      boton.onclick = () => ciclarPilotoLinea(item.id);
      panel.append(boton);
    }
    sincronizarLineaPilotos();
  } else if (base.teclasActivas) {
    ficha.teclasActivas = [...base.teclasActivas];
    const panel = el('teclas-alternativas').querySelector('div');
    panel.replaceChildren();
    for (const [id,,,,,nombre] of modulo.teclas) {
      const boton = document.createElement('button');
      boton.textContent = nombre.replaceAll('|',' ');
      boton.dataset.id=id;
      if(base.teclasMomentaneas){
        conectarPulsacionMomentanea(boton,e=>iniciarTeclaMomentanea(id,e),()=>pulsacion?.tecla===id);
      }
      else boton.onclick=()=>alternarTecla(boton);
      panel.append(boton);
    }
  }
  el('controles-presion').hidden = !base.presiones;
  if (base.presiones) {
    ficha.presiones = {...base.presiones};
    for (const id of ['tdp','freno']) el(id).value = base.presiones[id];
  }
  vista.classList.toggle('instrumento', instrumento);
  el('control-medida').hidden = !base.medida;
  if (base.medida) {
    ficha.medida = {...base.medida};
    const {min,max,paso,valor,etiqueta} = ficha.medida;
    Object.assign(el('medida'), {min,max,step:paso,value:valor});
    el('etiqueta-medida').textContent = etiqueta;
  }
  el('vistas').hidden = instrumento;
  el('giro').hidden = Boolean(base.panelNeumatico);
  el('frontal-instrumento').hidden=!instrumento;
  const mandoMontado=base.id==='alojamiento-inversor'||base.manipulador;
  el('inversor').hidden = !mandoMontado;
  el('inversor').ariaLabel = base.manipulador ? 'Manipulador' : 'Inversor';
  el('insertar').hidden = Boolean(base.manipulador);
  if (velocimetro) {
    for (const id of ['actual','objetivo']) el(id).value = base[id];
  }
  const redondo = Boolean(base.placa);
  vista.classList.toggle('mando-cabina', Boolean(base.mando));
  el('controles-mando').hidden = !base.mando || base.mando === 'puertas';
  el('posicion-mando-control').hidden = base.mando === 'acusticas';
  el('abrir-retrovisor').hidden = base.mando !== 'retrovisor';
  el('silbato').hidden = el('bocina').hidden = base.mando !== 'acusticas';
  el('pilotos-puertas').hidden = base.mando !== 'puertas';
  if (base.mando) {
    const posiciones = [['← Izquierdo','izquierdo'],['↓ Abajo','abajo'],['Derecho →','derecho']];
    el('posicion-mando').replaceChildren(...posiciones.map(([texto,valor]) => new Option(texto,valor)));
    el('posicion-mando').value = base.posicion;
    if (base.pilotos) {
      ficha.pilotos = [...base.pilotos];
      ficha.pilotos.forEach((v,i) => el('piloto-puerta-'+i).checked = v);
    }
  }
  el('controles-selector').hidden = !base.selector;
  el('agua-selector').hidden = base.selector !== 'limpia';
  if (base.selector) {
    el('posicion-selector').replaceChildren(...modulo.rotulos[base.selector].map((r,i) => new Option(r,i)));
    el('posicion-selector').value = base.posicion;
  }
  el('controles-seta').hidden = !base.seta;
  el('controles-redondo').hidden = !redondo||Boolean(base.arranque);
  el('proteccion-control').hidden = !base.proteccion;
  if (redondo) {
    el('placa').value = base.placa;
    el('proteccion').value = base.proteccion || 'sin';
    el('texto-placa').value = base.texto;
  }
  el('termico').hidden = !base.polos;
  el('rotulo').hidden = base.pupitreFijo||!(['piloto.js','pulsador.js'].includes(base.modulo) && base.color && Array.isArray(base.texto));
  if (base.polos) {
    for (const id of ['polos','superior','inferior']) el(id).value = base[id];
  }

  el('ondas').hidden = !zumbador;
  el('tapa').querySelector('[value=sin]').hidden = zumbador;
  el('tecla').hidden = !base.tapa||base.pupitreFijo&&base.tapa==='sin';
  x = base.mando ? -.67 : base.selector ? -.68 : base.seta ? -.83 : redondo ? .65 : base.tapa ? -.09 : .27;
  y = base.mando ? -.38 : base.selector ? -.44 : base.seta ? -.44 : redondo ? -.55 : base.tapa ? -.54 : .48;
  inicial=base.encuadre??(ficha.inversor
    ? {pitch:mandoMontado?.69:.09,yaw:mandoMontado?.47:1.02,zoom:1.16}
    : base.colorManeta || base.panelNeumatico || base.tapaAbatible || 'giroFrontal' in base ? {pitch:0,yaw:0} : {pitch:x,yaw:-y,zoom:1});
  camaraGuardada = null;
  zoom3D = 1;
  panX = 0;
  panY = 0;
  vista.toggleAttribute('data-directo', Boolean('giroFrontal' in base || base.tapaAbatible || base.pulsadorMomentaneo || base.tiradorEmergencia || base.desbloqueoPuertas || base.llave || base.colorManeta || base.panelNeumatico || base.selector || base.mando || instrumento || mandoMontado));
  if (esPilotoConParpadeo(base)) {
    ficha.estadoLuz = base.estadoLuz ?? (base.encendido ? 'encendido' : 'apagado');
  }
  el('luz').hidden = !('encendido' in base);
  el('parpadeo-piloto').hidden = !esPilotoConParpadeo(base);
  el('color-piloto').hidden = !('colorPiloto' in base);
  el('aro-piloto').hidden = !('aroMetalico' in base);
  if (base.inversor) Object.assign(ficha,{marcha:0,insertado:false});
  prepararOpciones();
  return campos();
}

function actualizarBotonesGiro(){
  const posiciones=el('posiciones-giro');
  posiciones.hidden=!ficha.posicionesGiro?.length;
  posiciones.classList.toggle('posiciones-con-tapa',Boolean(ficha.selectorConTapa));
  posiciones.classList.toggle('giro-momentaneo',Boolean(ficha.giroMomentaneo));
  posiciones.replaceChildren(...(ficha.posicionesGiro??[]).map(({rotulo,grados},i)=>{
    const boton=document.createElement('button');
    boton.type='button';
    boton.textContent=rotulo||String(i+1);
    boton.dataset.grados=grados;
    boton.ariaPressed=String(grados===ficha.giroFrontal);
    if(ficha.giroMomentaneo){
      boton.disabled=grados===0;
      if(grados!==0){
        conectarPulsacionMomentanea(boton,e=>iniciarGiroMomentaneo(grados,e),()=>pulsacion?.grados===grados);
      }
    }else boton.onclick=()=>girarFrontal(grados);
    return boton;
  }));
  actualizarTapaSelector();
}

function iniciarGiroMomentaneo(grados,evento){
  if(!grados||pulsacion)return;
  pulsacion={grados,id:evento.pointerId,x:evento.clientX,y:evento.clientY};
  girarFrontal(grados);
}

function actualizarTapaSelector(){
  const tapa=el('tapa-abatible');
  tapa.hidden=!(ficha.selectorConTapa||ficha.tapaAbatible);
  if(tapa.hidden)return;
  const abierta=Boolean(ficha.tapaAbierta);
  const bloqueada=ficha.selectorConTapa && abierta && ficha.giroFrontal!==0;
  tapa.disabled=bloqueada;
  tapa.ariaExpanded=String(abierta);
  tapa.textContent=bloqueada ? 'Cerrar tapa en '+ficha.posicionesGiro[0].rotulo
    : abierta ? 'Cerrar tapa' : 'Abrir tapa';
  for(const boton of el('posiciones-giro').children)boton.disabled=!abierta;
}

el('tapa-abatible').onclick=()=>{
  if(!(ficha.selectorConTapa||ficha.tapaAbatible) || el('tapa-abatible').disabled)return;
  ficha.tapaAbierta=!ficha.tapaAbierta;
  actualizarTapaSelector();
  mostrar();
};

function girarFrontal(grados){
  if(ficha.giroFrontal===grados || (ficha.selectorConTapa && !ficha.tapaAbierta))return;
  ficha.giroFrontal=grados;
  for(const boton of el('posiciones-giro').children)
    boton.ariaPressed=String(Number(boton.dataset.grados)===grados);
  el('girar-frontal').ariaPressed=String(Boolean(grados));
  actualizarTapaSelector();
  mostrar();
}
el('girar-frontal').onclick=()=>{
  if('giroFrontal' in ficha)girarFrontal(ficha.giroFrontal?0:-90);
};

const teclasPanelEquipo=['F','S','A','R','HM'];
function actualizarPanelEquipo(){
  for(const id of teclasPanelEquipo)
    el('panel-equipo-'+id).ariaPressed=String(ficha.panelPulsado===id);
  const abierta=ficha.tapaPanel==='abierta';
  el('panel-equipo-tapa').textContent=abierta?'Cerrar tapa':'Abrir tapa';
  el('panel-equipo-HM').disabled=!abierta;
}
function pulsarPanel(id,pulsado){
  if(!ficha.panelEquipo||(!pulsado&&ficha.panelPulsado!==id))return;
  if(pulsado&&id==='HM'&&ficha.tapaPanel!=='abierta')return;
  ficha.panelPulsado=pulsado?id:null;
  actualizarPanelEquipo();
  mostrar();
}
el('panel-equipo-tapa').onclick=()=>{
  if(ficha.panelEquipo!=='cesis')return;
  ficha.tapaPanel=ficha.tapaPanel==='abierta'?'cerrada':'abierta';
  ficha.panelPulsado=null;
  actualizarPanelEquipo();
  mostrar();
};

function actualizarValorDisplay(){
  const {caracteres,valor}=ficha.display;
  const entrada=el('display-valor');
  ficha.display.valor=modulo.ajustarValor(valor,caracteres);
  entrada.maxLength=caracteres;
  if(entrada.value!==ficha.display.valor)entrada.value=ficha.display.valor;
}
el('display-caracteres').onchange=({target})=>{
  ficha.display.caracteres=modulo.ajustarCaracteres(target.value);
  actualizarValorDisplay();
  camaraGuardada=null;
  mostrar();
};
el('display-valor').oninput=({target})=>{
  ficha.display.valor=target.value;
  actualizarValorDisplay();
  mostrar();
};

function moverPantografo(hasta){
  if(!ficha.pantografoCaptacion||!pieza)return;
  const aplicar=modulo.movimientoPantografo(pieza);
  const origen=alturaPantografo;
  maniobraPantografo.iniciar(t=>{
    alturaPantografo=origen+(hasta-origen)*t;
    aplicar(alturaPantografo);
    dibujar();
  },1200);
}
el('elevar-pantografo').onclick=()=>moverPantografo(1);
el('plegar-pantografo').onclick=()=>moverPantografo(0);

function actualizarTirador(){
  const abierta=Boolean(ficha.tapaAbierta);
  const accionado=Boolean(ficha.accionado);
  el('tirador-tapa').textContent=abierta?'Cerrar tapa':'Abrir tapa';
  el('tirador-tapa').ariaPressed=String(abierta);
  el('tirador-tapa').disabled=accionado;
  el('tirador-accionar').disabled=!abierta||accionado;
  el('tirador-accionar').ariaPressed=String(accionado);
  el('tirador-rearmar').disabled=!accionado;
}
el('tirador-tapa').onclick=()=>{
  if(!ficha.tiradorEmergencia||ficha.accionado)return;
  ficha.tapaAbierta=!ficha.tapaAbierta;
  actualizarTirador();
  mostrar();
};
el('tirador-accionar').onclick=()=>{
  if(!ficha.tiradorEmergencia||!ficha.tapaAbierta||ficha.accionado)return;
  ficha.accionado=true;
  actualizarTirador();
  mostrar();
};
el('tirador-rearmar').onclick=()=>{
  if(!ficha.tiradorEmergencia||!ficha.accionado)return;
  ficha.accionado=false;
  actualizarTirador();
  mostrar();
};

function actualizarDesbloqueo(){
  const es600=ficha.varianteDesbloqueo==='600';
  const abierta=Boolean(ficha.tapaAbierta);
  const bombin=Boolean(ficha.bombinActivo);
  const palanca=Boolean(ficha.palancaActiva);
  el('desbloqueo-tapa').textContent=abierta?'Cerrar tapa':'Abrir tapa';
  el('desbloqueo-tapa').ariaPressed=String(abierta);
  el('desbloqueo-bombin').hidden=es600;
  el('desbloqueo-bombin').textContent=bombin?'Desactivar bombín':'Activar bombín';
  el('desbloqueo-bombin').ariaPressed=String(bombin);
  el('desbloqueo-bombin').disabled=!abierta;
  el('desbloqueo-palanca').textContent=es600?(palanca?'Volver ruleta':'Girar ruleta'):'Accionar palanca';
  el('desbloqueo-palanca').disabled=!abierta||(!es600&&palanca);
  el('desbloqueo-palanca').ariaPressed=String(palanca);
  el('desbloqueo-rearmar').hidden=es600;
  el('desbloqueo-rearmar').disabled=!abierta||!palanca;
}
el('desbloqueo-tapa').onclick=()=>{
  if(!ficha.desbloqueoPuertas)return;
  ficha.tapaAbierta=!ficha.tapaAbierta;
  actualizarDesbloqueo();
  mostrar();
};
el('desbloqueo-bombin').onclick=()=>{
  if(!ficha.desbloqueoPuertas||!ficha.tapaAbierta)return;
  ficha.bombinActivo=!ficha.bombinActivo;
  actualizarDesbloqueo();
  mostrar();
};
el('desbloqueo-palanca').onclick=()=>{
  if(!ficha.desbloqueoPuertas||!ficha.tapaAbierta)return;
  if(ficha.varianteDesbloqueo==='600')ficha.palancaActiva=!ficha.palancaActiva;
  else if(!ficha.palancaActiva)ficha.palancaActiva=true;
  else return;
  actualizarDesbloqueo();
  mostrar();
};
el('desbloqueo-rearmar').onclick=()=>{
  if(!ficha.desbloqueoPuertas||!ficha.tapaAbierta||!ficha.palancaActiva)return;
  ficha.palancaActiva=false;
  actualizarDesbloqueo();
  mostrar();
};
el('desbloqueo-coche').onchange=({target})=>{
  if(!ficha.desbloqueoPuertas)return;
  ficha.numeroCoche=target.value==='X'?'X':Number(target.value);
  mostrar();
};
el('desbloqueo-puerta').onchange=({target})=>{
  if(!ficha.desbloqueoPuertas)return;
  ficha.numeroPuerta=target.value==='X'?'X':Number(target.value);
  mostrar();
};

function campos() {
  if (el('rotulo').hidden) return mostrar();
  el('color').value = ficha.color;
  el('a').value = ficha.texto[0] || '';
  el('b').value = ficha.texto[1] || '';
  el('c').value = ficha.texto[2] || '';
  return mostrar();
}

let ctx, sonido, turno = 0;
function silencio(){
 if(!sonido)return;
 const {osciladores,volumen}=sonido,t=ctx.currentTime;
 volumen.gain.cancelScheduledValues(t);volumen.gain.setTargetAtTime(0,t,.008);
 for(const o of osciladores)o.stop(t+.045);
 sonido=null;
}
async function sonar(v,n){
 try{
 ctx ||= new (window.AudioContext||window.webkitAudioContext)();
 await ctx.resume();
 if(n!==turno||ficha?.mando !== 'acusticas' || ficha.posicion !== v)return;
 const volumen=ctx.createGain(),t=ctx.currentTime;
 volumen.gain.setValueAtTime(0,t);volumen.gain.setTargetAtTime(v<0?.075:.11,t,.024);volumen.connect(ctx.destination);
 const osciladores=(v<0?[[1040,'sine',1],[1091,'sine',.26],[2080,'sine',.13]]:[[190,'triangle',1],[242,'triangle',.65],[380,'sine',.20]]).map(([f,tipo,nivel])=>{
 const o=ctx.createOscillator(),ag=ctx.createGain();o.frequency.value=f;o.type=tipo;ag.gain.value=nivel;o.connect(ag);ag.connect(volumen);o.start();return o;
 });sonido={osciladores,volumen};
 }catch{el('aviso').textContent='El navegador no ha podido activar el sonido.'}
}
function cambiarSonido(direccion, valor) {
  if (ficha.mando !== 'acusticas' || (valor ? ficha.posicion === direccion : ficha.posicion !== direccion)) return;
  ficha.posicion = valor ? direccion : 0;
  pararAudio();
  mostrar();
  if (valor) sonar(direccion, turno);
}

function pararAudio() { turno++; silencio(); }

let animacionManeta;
function girarManeta(vueltaCompleta = false) {
  const maneta = pieza?.getObjectByName('maneta');
  if (!maneta || !pieza.userData.colorearManeta) return;
  cancelAnimationFrame(animacionManeta);
  const turno = revision;
  const inicio = performance.now();
  const origen = maneta.rotation.z;
  const angulo = -ficha.anguloManeta * Math.PI / 180;
  const destino = angulo - (vueltaCompleta ? 2 * Math.PI : 0);
  function animar(t) {
    if (revision !== turno) return;
    const avance = Math.min(1, (t - inicio) / (vueltaCompleta ? 800 : duracionMovimiento));
    maneta.rotation.z = avance === 1 ? angulo : T.MathUtils.lerp(origen, destino, 1 - (1 - avance) ** 2);
    dibujar();
    if (avance < 1) animacionManeta = requestAnimationFrame(animar);
  }
  animacionManeta = requestAnimationFrame(animar);
}

function enlazarControles(){
  el('color-maneta').oninput = ({target}) => {
    ficha.colorManeta = target.value;
    pieza?.userData.colorearManeta?.(ficha.colorManeta);
    if (pieza?.userData.colorearManeta) dibujar();
  };
  el('angulo-maneta').oninput = ({target}) => {
    ficha.anguloManeta = target.valueAsNumber;
    el('angulo-maneta-valor').value = ficha.anguloManeta + '°';
    girarManeta();
  };
  el('girar-maneta').onclick = () => girarManeta(true);
  el('palanca').onclick = () => {
    ficha.subido = !ficha.subido;
    mostrar();
  };
  el('pulsar').onclick = () => {
    if (pulsacionMomentanea()) return;
    ficha.pulsado = !ficha.pulsado;
    mostrar();
  };
  mantenerBoton('pulsar', valor => {
    if (!pulsacionMomentanea() || ficha.pulsado === valor) return;
    ficha.pulsado = valor;
    mostrar();
  }, pulsacionMomentanea);
  el('proteccion').onchange = () => {
    ficha.proteccion = el('proteccion').value;
    if (ficha.proteccion === 'cerrada') ficha.pulsado = false;
    mostrar();
  };
  el('placa').onchange = () => {
    ficha.placa = el('placa').value;
    mostrar();
  };
  el('texto-placa').oninput = () => {
    ficha.texto = el('texto-placa').value;
    mostrar();
  };
  for (const id of ['tdp','freno']) el(id).oninput = () => {
    ficha.presiones[id] = Number(el(id).value);
    mostrar();
  };
  el('apagar-botonera').onclick = () => {
    ficha.teclasActivas = [];
    mostrar();
  };
  el('posicion-selector').onchange = () => {
    ficha.posicion = Number(el('posicion-selector').value);
    mostrar();
  };
  const agua = el('agua-selector');
  function cambiarAgua(valor) {
    if (ficha.selector !== 'limpia' || ficha.agua === valor) return;
    ficha.agua = valor;
    mostrar();
  }
  const soltarAgua = () => cambiarAgua(false);
  agua.onpointerdown = e => {
    if (e.button !== 0) return;
    agua.setPointerCapture(e.pointerId);
    cambiarAgua(true);
  };
  agua.onpointerup = agua.onpointercancel = agua.onlostpointercapture = agua.onblur = soltarAgua;
  agua.onkeydown = e => {
    if ([' ', 'Enter'].includes(e.key)) {
      e.preventDefault();
      cambiarAgua(true);
    }
  };
  agua.onkeyup = e => {
    if ([' ', 'Enter'].includes(e.key)) soltarAgua();
  };
  window.addEventListener('blur', soltarAgua);
  for (const boton of el('pilotos-puertas').querySelectorAll('button')) {
    boton.onclick = () => {
      ficha.posicion = boton.dataset.posicion;
      mostrar();
    };
  }
  el('posicion-mando').onchange = () => {
    ficha.posicion = el('posicion-mando').value;
    ficha.mantener = false;
    mostrar();
  };
  for (let i=0;i<4;i++) el('piloto-puerta-'+i).onchange = e => {
    ficha.pilotos[i] = e.target.checked;
    mostrar();
  };
  function mantenerBoton(id, cambiar, disponible = () => true) {
    const boton = el(id);
    let activo = false;
    function presionar() {
      if (activo) return;
      activo = true;
      cambiar(true);
    }
    function soltar() {
      if (!activo) return;
      activo = false;
      cambiar(false);
    }
    boton.onpointerdown = e => {
      if (e.button !== 0 || !disponible()) return;
      boton.setPointerCapture(e.pointerId);
      presionar();
    };
    boton.onpointerup = boton.onpointercancel = boton.onlostpointercapture = boton.onblur = soltar;
    boton.onkeydown = e => {
      if (disponible() && [' ', 'Enter'].includes(e.key)) { e.preventDefault(); presionar(); }
    };
    boton.onkeyup = e => { if ([' ', 'Enter'].includes(e.key)) soltar(); };
    window.addEventListener('blur', soltar);
    document.addEventListener('visibilitychange', () => { if (document.hidden) soltar(); });
  }
  for(const id of teclasPanelEquipo){
    const boton='panel-equipo-'+id;
    mantenerBoton(boton,valor=>pulsarPanel(id,valor),()=>Boolean(ficha.panelEquipo)&&!el(boton).disabled);
  }
  mantenerBoton('abrir-retrovisor', valor => {
    if (ficha.mando !== 'retrovisor' || ficha.posicion === 'abajo' || ficha.mantener === valor) return;
    ficha.mantener = valor;
    mostrar();
  });
  for (const [id, direccion] of [['silbato',-1],['bocina',1]]) {
    mantenerBoton(id, valor => cambiarSonido(direccion, valor));
  }
  el('medida').oninput = () => {
    ficha.medida.valor = Number(el('medida').value);
    mostrar();
  };
  for (const id of ['actual','objetivo']) el(id).oninput = () => {
    ficha[id] = Number(el(id).value);
    mostrar();
  };
  for (const id of ['polos','superior','inferior']) el(id).oninput = () => {
    ficha[id] = id === 'polos' ? Number(el(id).value) : el(id).value;
    mostrar();
  };
  el('ondas').onclick = () => {
    ficha.ondas = !ficha.ondas;
    mostrar();
  };
  el('tapa').onchange = () => {
    ficha.tapa = el('tapa').value;
    ficha.pulsado = false;
    mostrar();
  };
  function moverLlave(destino) {
    const actual = ficha;
    if (actual.moviendoLlave) return;
    actual.moviendoLlave = true;
    const inicio = performance.now();
    const angulo = actual.angulo || 0;
    const insercion = actual.insercion || 0;
    function animar(t) {
      if (ficha !== actual) return;
      const progreso = Math.max(0, Math.min(1, (t - inicio) / duracionMovimiento));
      const suave = progreso * progreso * (3 - 2 * progreso);
      actual.angulo = angulo + ((destino === 2 ? 90 : 0) - angulo) * suave;
      actual.insercion = insercion + ((destino ? 1 : 0) - insercion) * suave;
      if (progreso < 1) requestAnimationFrame(animar);
      else {
        actual.estadoLlave = destino;
        actual.moviendoLlave = false;
      }
      mostrar(undefined, true);
    }
    requestAnimationFrame(animar);
  }
  el('accion-llave').onclick = () => {
    if (ficha.llave === 'individual') {
      ficha.reverso = !ficha.reverso;
      mostrar();
    } else moverLlave(ficha.estadoLlave === 2 ? 1 : (ficha.estadoLlave || 0) + 1);
  };
  el('retirar-llave').onclick = () => {
    if (ficha.estadoLlave === 1) moverLlave(0);
  };
  el('frente').onclick=()=>{if(pieza){encuadrar();dibujar()}};
  el('giro').onclick=()=>{if(pieza){encuadrar(encuadres[ficha.id]??inicial);dibujar()}};
  el('luz').onclick = () => {
    if (esPilotoConParpadeo(ficha)) {
      const actual = ficha.estadoLuz ?? (ficha.encendido ? 'encendido' : 'apagado');
      ficha.encendido = actual === 'apagado';
      ficha.estadoLuz = ficha.encendido ? 'encendido' : 'apagado';
    } else {
      ficha.encendido = !ficha.encendido;
    }
    mostrar();
  };
  el('parpadeo-piloto').onclick = () => {
    if (!esPilotoConParpadeo(ficha)) return;
    ficha.estadoLuz = ficha.estadoLuz === 'parpadeo' ? 'apagado' : 'parpadeo';
    ficha.encendido = ficha.estadoLuz !== 'apagado';
    faseParpadeo = true;
    mostrar();
  };
  el('prueba-lamparas').onclick = () => {
    if (!ficha.lineaPilotos) return;
    ficha.pruebaLamparas = !ficha.pruebaLamparas;
    mostrar();
  };
  el('apagar-linea-pilotos').onclick = () => {
    if (!ficha.lineaPilotos) return;
    ficha.pruebaLamparas = false;
    ficha.estados = {};
    detenerParpadeo();
    mostrar();
  };
  el('tapa-manual-linea').onclick = () => {
    animarTapaManualLinea();
  };
  for(const boton of el('color-piloto').querySelectorAll('button')){
    boton.onclick=()=>{
      ficha.colorPiloto=boton.dataset.color;
      mostrar();
    };
  }
  for(const boton of el('aro-piloto').querySelectorAll('button')){
    boton.onclick=()=>{
      ficha.aroMetalico=boton.dataset.aro==='si';
      mostrar();
    };
  }
  for (const id of ['color','a','b','c']) el(id).oninput = () => {
    ficha.color = el('color').value;
    ficha.texto = [el('a').value, el('b').value, el('c').value].filter(Boolean);
    mostrar();
  };
}
enlazarControles();
