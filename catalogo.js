import {leerContenido} from './datos/contenidos.mjs';
import encuadres from './planos/encuadres.json' with {type:'json'};
let camaraGuardada;
const el = id => document.getElementById(id);
const consulta = new URL(import.meta.url).search;
const lista = el('lista'), vista = el('vista');
let datos, ficha, modulo, activo3D = false, revision = 0;
let T, renderer, escena, camara, pieza, x, y, zoom3D = 1, panX = 0, panY = 0;
let escala2D = 1, tx2D = 0, ty2D = 0;

function aplicarVista2D() {
  const nodo = !activo3D ? vista.firstElementChild : null;
  if (!nodo || nodo.tagName === 'IFRAME') {
    vista.classList.remove('ampliada');
    return;
  }
  const w = vista.clientWidth, h = vista.clientHeight;
  const maxX = Math.max(0, w * (escala2D - 1) / 2);
  const maxY = Math.max(0, h * (escala2D - 1) / 2);
  tx2D = Math.max(-maxX, Math.min(maxX, tx2D));
  ty2D = Math.max(-maxY, Math.min(maxY, ty2D));
  nodo.style.transformOrigin = '50% 50%';
  nodo.style.transform = escala2D === 1 && !tx2D && !ty2D
    ? ''
    : `translate(${tx2D}px, ${ty2D}px) scale(${escala2D})`;
  vista.classList.toggle('ampliada', escala2D > 1);
}



const duracionMovimiento = 300;

function animarCambio(objeto) {
  if (!objeto || ficha.moviendoLlave) return;
  objeto.getAnimations().filter(a => a.id === 'accion').forEach(a => a.cancel());
  objeto.animate([{opacity: .83}, {opacity: 1}], {id:'accion', duration:duracionMovimiento, easing:'ease-out'});
}

function pintarSVG(contenido) {
  const selector = '#aguja, .mando-frontal, .palanca';
  const anterior = vista.querySelector(selector)?.getAttribute('transform');
  const partesAnteriores = [...vista.querySelectorAll('.corredera, [data-recorrido]')]
    .map(parte => parte.getAttribute('transform'));
  vista.innerHTML = contenido;
  aplicarVista2D();
  if (ficha.moviendoLlave) return;
  let hayRecorrido = false;
  vista.querySelectorAll('.corredera, [data-recorrido]').forEach((parte, indice) => {
    const anterior = partesAnteriores[indice];
    const destino = parte.getAttribute('transform');
    if (!anterior || anterior === destino) return;
    const numeros = /-?\d+(?:\.\d+)?/g;
    const valores = [...anterior.matchAll(numeros)].map(([valor]) => Number(valor));
    if (anterior.replace(numeros, '#') !== destino.replace(numeros, '#')) return;
    const inicio = performance.now();
    function avanzar(ahora) {
      if (!parte.isConnected) return;
      const t = Math.min(1, Math.max(0, (ahora-inicio)/duracionMovimiento));
      let i = 0;
      parte.setAttribute('transform', destino.replace(numeros, valor => {
        const desde = valores[i++];
        return desde + (Number(valor)-desde)*t*t*(3-2*t);
      }));
      if (t < 1) requestAnimationFrame(avanzar);
      else parte.setAttribute('transform', destino);
    }
    avanzar(inicio);
    hayRecorrido = true;
  });
  if (hayRecorrido) return;
  const pieza = vista.querySelector(selector);
  const giro = /rotate\(([-.\d]+)/;
  const desde = Number(anterior?.match(giro)?.[1]);
  const destino = pieza?.getAttribute('transform');
  const hasta = Number(destino?.match(giro)?.[1]);
  if (!Number.isFinite(desde + hasta) || desde === hasta) {
    animarCambio(vista.firstElementChild);
    return;
  }
  let recorrido = hasta - desde;
  if (pieza.id !== 'aguja' && Math.abs(recorrido) > 180) recorrido -= Math.sign(recorrido) * 360;
  const inicio = performance.now();
  function girar(t) {
    if (!pieza.isConnected) return;
    const paso = Math.min(1, Math.max(0, (t-inicio)/duracionMovimiento));
    const angulo = desde + recorrido * (1 - (1-paso)**3);
    pieza.setAttribute('transform', paso === 1 ? destino : destino.replace(giro, 'rotate(' + angulo));
    if (paso < 1) requestAnimationFrame(girar);
  }
  girar(inicio);
}

function botonesModelo() {
  const pulsador = 'pulsado' in ficha;
  const bloqueado = ficha.tapa === 'cerrada' || ficha.proteccion === 'cerrada';
  el('acciones').hidden = !pulsador && !ficha.polos;
  el('palanca').hidden = !ficha.polos;
  el('palanca').textContent = ficha.subido ? 'Bajar palanca' : 'Subir palanca';
  el('palanca').ariaPressed = String(Boolean(ficha.subido));
  el('pulsar').hidden = !pulsador;
  el('pulsar').disabled = bloqueado;
  el('pulsar').textContent = ficha.pulsado && ficha.seta !== 'momentanea' ? 'Soltar' : 'Pulsar';
  el('pulsar').ariaPressed = String(Boolean(ficha.pulsado));
}

function controlarEscala(x, y) {
  let control, proporcion;
  if (ficha.medida) {
    control = el('medida');
    proporcion = (Math.atan2(x-250,267-y)*180/Math.PI + 120)/240;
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
  if (!activo3D) {
    const svg = vista.querySelector('svg');
    if (!svg) return;
    return new DOMPoint(evento.clientX,evento.clientY).matrixTransform(svg.getScreenCTM().inverse());
  }
  if (!pieza || !vista.contains(renderer.domElement) || !(ficha.selector || ficha.mando)) return;
  const rect = renderer.domElement.getBoundingClientRect();
  const rayo = new T.Raycaster();
  rayo.setFromCamera({
    x: 2*(evento.clientX-rect.left)/rect.width - 1,
    y: 1 - 2*(evento.clientY-rect.top)/rect.height
  },camara);
  const local = rayo.ray.applyMatrix4(pieza.matrixWorld.clone().invert());
  const altura = ficha.selector ? .063 : ficha.mando === 'retrovisor' ? .224 : .119;
  const punto = local.intersectPlane(new T.Plane(new T.Vector3(0,0,1),-altura),new T.Vector3());
  if (!punto || local.direction.z >= 0) return;
  if (ficha.mando === 'retrovisor') return {x:150+punto.x*100,y:150-punto.y*100};
  return {x:punto.x,y:-punto.y};
}

function controlInversor(x,y) {
  if (!ficha.insertado || y > .74) return el('insertar');
  const marcha = x < .42 ? -1 : x > .58 ? 1 : 0;
  return document.querySelector('[data-marcha="' + marcha + '"]');
}

function destinoImagen(evento) {
  if (ficha.llave) {
    if (ficha.llave !== 'individual' || !activo3D) return el('accion-llave');
    return;
  }
  if (ficha.id === 'alojamiento-inversor' && !activo3D) {
    const rect = vista.getBoundingClientRect();
    const x = (evento.clientX-rect.left)/rect.width;
    const y = (evento.clientY-rect.top)/rect.height;
    return controlInversor(x,y);
  }
  const punto = puntoModelo(evento);
  if (!punto) return;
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
  if (ficha.tapa === 'abierta' && y < -25 && y > -195) return grupos.get(el('tapa')).querySelector('[value=cerrada]');
  if (ficha.proteccion === 'abierta' && y < -.95) return grupos.get(el('proteccion')).querySelector('[value=cerrada]');
  if (ficha.medida || ficha.presiones || typeof ficha.actual === 'number') {
    return {click: () => controlarEscala(x,y)};
  }
}

const grupos = new Map();
function prepararOpciones() {
  for (const select of document.querySelectorAll('select:not(#lista)')) {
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
  if (ficha.id === 'piloto-rectangular') return 'encendido';
  if (ficha.polos) return 'subido';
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
  el('frente').ariaPressed = String(!activo3D);
  el('giro').ariaPressed = String(activo3D);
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
  const destino = evento.type === 'pointerdown' ? destinoImagen(evento) : null;
  if (!destino && !accion) return;
  pulsacion = {
    accion: destino ? 'directo' : accion, destino, inicio: performance.now(), anterior: ficha[accion],
    x: evento.clientX, y: evento.clientY, id: evento.pointerId
  };
  if (destino || activo3D) return;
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
    ficha.pulsado = ficha.seta === 'enclavada' || ficha.id === 'pulsador-cabina' ? !paso.anterior : !ficha.seta && breve && !paso.anterior;
  } else {
    ficha[paso.accion] = !paso.anterior;

  }
  mostrar();
}

function cancelarPulsacion() {
  terminarPulsacion(true);
}
vista.addEventListener('pointerdown', e => {
  if (!e.isPrimary) cancelarPulsacion();
  if (e.button !== 0 || !e.isPrimary || !ficha || ficha.teclasActivas) return;
  if (e.pointerType === 'touch' && !activo3D && escala2D > 1) return;
  iniciarPulsacion(e);
  if (pulsacion && !activo3D && e.pointerType !== 'touch') vista.setPointerCapture(e.pointerId);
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
document.addEventListener('contextmenu', e => {
  if (e.target.closest('#vista,button')) e.preventDefault();
});

let animacionInversor;
function pintarAlojamiento() {
  cancelAnimationFrame(animacionInversor);
  const destino = ficha.insertado ? 19 + ficha.marcha * 10 : 0;
  let dibujo = vista.querySelector('[data-inversor]');
  const inicial = dibujo ? Number(dibujo.dataset.inversor) : destino;
  if (!dibujo) {
    vista.innerHTML = '<svg data-inversor viewBox="0 0 480 334" role="img" aria-label="Alojamiento del inversor"><image href="./models/inversor-movimiento.webp" width="2880" height="1670"/></svg>';
    dibujo = vista.firstElementChild;
    aplicarVista2D();
  }
  const imagen = dibujo.firstElementChild;
  function pintar(fotograma) {
    dibujo.dataset.inversor = fotograma;
    imagen.setAttribute('x', -(fotograma % 6) * 480);
    imagen.setAttribute('y', -Math.floor(fotograma / 6) * 334);
  }
  const inicio = performance.now();
  function avanzar(ahora) {
    if (!dibujo.isConnected) return;
    const t = Math.min(1, Math.max(0, (ahora-inicio)/duracionMovimiento));
    // La inserción y las marchas comparten el fotograma de neutro.
    const recorrido = inicial <= 8 && destino >= 9 ? [[inicial,8],[19,destino]]
      : inicial >= 9 && destino === 0 ? [[inicial,19],[8,0]] : [[inicial,destino]];
    const longitud = recorrido.reduce((total,[a,b]) => total + Math.abs(b-a),0);
    const [primero,segundo] = recorrido;
    const distancia = longitud*t*t*(3-2*t);
    const tramo = segundo && distancia > Math.abs(primero[1]-primero[0]) ? segundo : primero;
    const avance = tramo === segundo ? distancia - Math.abs(primero[1]-primero[0]) : distancia;
    pintar(t === 1 ? destino : Math.round(tramo[0]+Math.sign(tramo[1]-tramo[0])*avance));
    if (t < 1 && longitud) animacionInversor = requestAnimationFrame(avanzar);
  }
  avanzar(inicio);
}

function mostrarInversor() {
  const solo = ficha.id === 'inversor-individual';
  el('insertar').textContent = ficha.insertado ? 'Retirar inversor' : 'Insertar inversor';
  for (const boton of el('inversor').querySelectorAll('[data-marcha]')) {
    boton.disabled = !ficha.insertado;
    boton.ariaPressed = String(Boolean(ficha.insertado) && Number(boton.dataset.marcha) === ficha.marcha);
  }
  vista.removeAttribute('aria-label');
  if (!activo3D) {
    if (!solo) return pintarAlojamiento();
    const imagen = new Image();
    imagen.alt = ficha.nombre + ' · Vista 2D';
    imagen.src = './models/inversor-solo.webp';
    vista.replaceChildren(imagen);
    aplicarVista2D();
    animarCambio(imagen);
    return;
  }
  if (vista.querySelector('iframe')?.title === ficha.nombre) return;
  const marco = document.createElement('iframe');
  marco.src = './models/' + ficha.visor + '?catalogo' + (consulta ? '&' + consulta.slice(1) : '');
  marco.title = ficha.nombre;
  marco.dataset.insertado = String(Boolean(ficha.insertado));
  marco.dataset.marcha = ficha.marcha;
  marco.onload = () => {
    if (!marco.isConnected) return;
    const canvas = marco.contentDocument.querySelector('canvas');
    if (canvas && !solo) {
      let inicio;
      const activos = new Set();
      canvas.addEventListener('touchstart', e => { if (e.touches.length > 1) inicio = null; }, { passive: true });
      canvas.addEventListener('pointerdown', e => {
        activos.add(e.pointerId);
        inicio = activos.size === 1 ? {x:e.clientX, y:e.clientY} : null;
      });
      canvas.addEventListener('pointermove', e => {
        if (inicio && Math.hypot(e.clientX-inicio.x,e.clientY-inicio.y)>7) inicio=null;
      });
      const limpiar = e => { activos.delete(e.pointerId); };
      canvas.addEventListener('pointerup', e => {
        const eraUnico = activos.size === 1 && inicio && e.button === 0;
        limpiar(e);
        if (!eraUnico) { inicio = null; return; }
        inicio = null;
        const rect = canvas.getBoundingClientRect();
        controlInversor((e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height).click();
      });
      canvas.addEventListener('pointercancel', e => { limpiar(e); inicio = null; });
    }
    if (!canvas) {
      activo3D = false;
      mostrar();
      el('aviso').textContent = '3D no disponible.';
    }
  };
  vista.replaceChildren(marco);
}

el('inversor').onclick = e => {
  const boton = e.target.closest('button');
  if (!boton) return;
  if (boton.id === 'insertar') {
    ficha.insertado = !ficha.insertado;
    ficha.marcha = 0;
  } else ficha.marcha = Number(boton.dataset.marcha);
  const marco = vista.querySelector('iframe');
  if (marco) {
    marco.dataset.insertado = String(ficha.insertado);
    marco.dataset.marcha = ficha.marcha;
    const destino = boton.id === 'insertar' ? '#poner' : '[data-p="' + ficha.marcha + '"]';
    marco.contentDocument.querySelector(destino)?.click();
  }
  mostrarInversor();
};

function animarPiezas(nueva, turno) {
  if (!pieza || !vista.contains(renderer.domElement)) return false;
  const movimientos = [];
  for (const nombre of ['accion','metacrilato']) {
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
    movimientos.push(aplicar);
  }
  if (!movimientos.length) return false;
  const inicio = performance.now();
  function avanzar(ahora) {
    if (turno !== revision) return;
    const t = Math.max(0,Math.min(1,(ahora-inicio)/duracionMovimiento));
    for (const aplicar of movimientos) aplicar(1-(1-t)**3);
    dibujar();
    if (t < 1) requestAnimationFrame(avanzar);
  }
  requestAnimationFrame(avanzar);
  return true;
}

function dibujar() {
  if (!pieza) return;
  if (camaraGuardada) {
    const {centro, radio, ortografica} = camaraGuardada;
    const alto = radio * 1.08 / zoom3D;
    const ancho = alto * 1.6;
    Object.assign(ortografica, {left:panX-ancho, right:panX+ancho, top:panY+alto, bottom:panY-alto});
    ortografica.position.setFromSphericalCoords(radio*5, Math.PI/2-x, -y).add(centro);
    ortografica.lookAt(centro);
    ortografica.updateProjectionMatrix();
    renderer.render(escena, ortografica);
    return;
  }
  camara.zoom = zoom3D;
  camara.updateProjectionMatrix();
  camara.position.x = panX;
  camara.position.y = panY;
  pieza.rotation.set(x, y, 0, 'YXZ');
  renderer.render(escena, camara);
}

function liberar(obj) {
  obj?.traverse(m => {
    m.geometry?.dispose();
    m.material?.map?.dispose();
    m.material?.dispose();
  });
}

function preparar() {
  renderer = new T.WebGLRenderer({alpha:true, antialias:true});
  renderer.setSize(1440, 900, false);
  escena = new T.Scene();
  camara = new T.PerspectiveCamera(29, 1.6, .1, 100);
  camara.position.z = 12;
  const sol = new T.DirectionalLight(0xffffff, 2.4);
  sol.position.set(-4, 7, 3);
  escena.add(sol, new T.HemisphereLight(0xffffff, 0x818499, 1.3));
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label', 'Girar con las flechas');
  function escalaMundo() {
    if (camaraGuardada) return 2.16 * camaraGuardada.radio / zoom3D / Math.max(1, canvas.clientHeight);
    return 2 * camara.position.z * Math.tan(29 * Math.PI / 360) / zoom3D / Math.max(1, canvas.clientHeight);
  }
  function medidaToque3D(a, b) {
    const r = canvas.getBoundingClientRect();
    return {
      mx: (a.clientX + b.clientX) / 2 - r.left - r.width / 2,
      my: r.height / 2 - ((a.clientY + b.clientY) / 2 - r.top),
      dist: Math.max(1, Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY)),
      ang: Math.atan2(b.clientY - a.clientY, b.clientX - a.clientX)
    };
  }
  function aplicarPellizco3D(factor, mx, my, mdx, mdy, giro = 0) {
    if (giro) y += giro;
    const escalaAnterior = escalaMundo();
    zoom3D = Math.min(4, Math.max(.5, zoom3D * factor));
    const escalaNueva = escalaMundo();
    panX = Math.max(-8, Math.min(8, panX + mx * (escalaAnterior - escalaNueva) - mdx * escalaNueva));
    panY = Math.max(-8, Math.min(8, panY + my * (escalaAnterior - escalaNueva) - mdy * escalaNueva));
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
  let ultimoTap3D = 0, ultimoTapPos3D = null;
  canvas.ondblclick = () => {
    if (performance.now() - ultimoTap3D > 400 && recentrar3D()) cancelarPulsacion();
  };
  canvas.oncontextmenu = e => e.preventDefault();
  const puntos = new Map();
  let multitoque = false, toque = null;
  canvas.onpointerdown = e => {
    if (e.pointerType === 'touch') return;
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    puntos.set(e.pointerId, e);
    if (puntos.size > 1) multitoque = true;
  };
  canvas.onpointermove = e => {
    if (e.pointerType === 'touch') return;
    const previo = puntos.get(e.pointerId);
    if (!previo) return;
    const dx = e.clientX - previo.clientX, dy = e.clientY - previo.clientY;
    if (puntos.size === 2) {
      const otro = [...puntos.values()].find(p => p.pointerId !== e.pointerId);
      const previoM = medidaToque3D(previo, otro), actualM = medidaToque3D(e, otro);
      aplicarPellizco3D(actualM.dist / previoM.dist, previoM.mx, previoM.my, actualM.mx - previoM.mx, actualM.my - previoM.my);
    } else if (puntos.size > 2 || multitoque) {
    } else if (e.shiftKey || e.buttons === 2) {
      const s = escalaMundo();
      panX = Math.max(-8, Math.min(8, panX - dx * s));
      panY = Math.max(-8, Math.min(8, panY + dy * s));
    } else {
      x += dy * .01;
      y += dx * .01;
    }
    puntos.set(e.pointerId, e);
    dibujar();
  };
  canvas.onpointerup = canvas.onpointercancel = e => {
    if (e.pointerType === 'touch') return;
    puntos.delete(e.pointerId);
    if (!puntos.size) multitoque = false;
  };
  canvas.addEventListener('touchstart', e => {
    if (e.touches.length >= 2) {
      e.preventDefault();
      cancelarPulsacion();
      multitoque = true;
      toque = { tipo: 2, ...medidaToque3D(e.touches[0], e.touches[1]), angAcum: 0, girando: false };
    } else if (e.touches.length === 1 && !multitoque) {
      const t = e.touches[0];
      toque = { tipo: 1, x: t.clientX, y: t.clientY, inicioX: t.clientX, inicioY: t.clientY, arrastre: false };
    }
  }, { passive: false });
  canvas.addEventListener('touchmove', e => {
    e.preventDefault();
    if (e.touches.length === 2) {
      cancelarPulsacion();
      const m = medidaToque3D(e.touches[0], e.touches[1]);
      if (!toque || toque.tipo !== 2) { toque = { tipo: 2, ...m, angAcum: 0, girando: false }; return; }
      let dAng = m.ang - toque.ang;
      dAng = Math.atan2(Math.sin(dAng), Math.cos(dAng));
      let giro = 0;
      if (m.dist >= 40) {
        if (toque.girando) giro = dAng;
        else {
          toque.angAcum += dAng;
          if (Math.abs(toque.angAcum) >= .14) { toque.girando = true; giro = dAng; }
        }
      }
      aplicarPellizco3D(m.dist / toque.dist, toque.mx, toque.my, m.mx - toque.mx, m.my - toque.my, giro);
      toque = { tipo: 2, ...m, angAcum: toque.angAcum, girando: toque.girando };
      dibujar();
    } else if (e.touches.length === 1 && !multitoque && toque?.tipo === 1) {
      const t = e.touches[0];
      if (!toque.arrastre && Math.hypot(t.clientX - toque.inicioX, t.clientY - toque.inicioY) < 5) return;
      toque.arrastre = true;
      cancelarPulsacion();
      x += (t.clientY - toque.y) * .01;
      y += (t.clientX - toque.x) * .01;
      toque.x = t.clientX; toque.y = t.clientY;
      dibujar();
    }
  }, { passive: false });
  const finToque = e => {
    if (e.type === 'touchend' && e.touches.length === 0 && !multitoque && toque?.tipo === 1 && !toque.arrastre) {
      const t = e.changedTouches[0], ahora = performance.now();
      if (ultimoTapPos3D && ahora - ultimoTap3D < 320 && Math.hypot(t.clientX - ultimoTapPos3D.x, t.clientY - ultimoTapPos3D.y) < 36) {
        ultimoTap3D = 0; ultimoTapPos3D = null;
        if (recentrar3D()) cancelarPulsacion();
      } else {
        ultimoTap3D = ahora; ultimoTapPos3D = { x: t.clientX, y: t.clientY };
      }
    }
    if (e.touches.length === 0) { multitoque = false; toque = null; }
    else if (e.touches.length === 2) toque = { tipo: 2, ...medidaToque3D(e.touches[0], e.touches[1]), angAcum: 0, girando: false };
    else toque = null;
  };
  canvas.addEventListener('touchend', finToque, { passive: false });
  canvas.addEventListener('touchcancel', finToque, { passive: false });
  canvas.onwheel = e => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left - rect.width / 2;
    const my = rect.height / 2 - (e.clientY - rect.top);
    const escalaAnterior = escalaMundo();
    zoom3D = Math.min(4, Math.max(.5, zoom3D * (e.deltaY < 0 ? 1.15 : 1 / 1.15)));
    const escalaNueva = escalaMundo();
    panX = Math.max(-8, Math.min(8, panX + mx * (escalaAnterior - escalaNueva)));
    panY = Math.max(-8, Math.min(8, panY + my * (escalaAnterior - escalaNueva)));
    dibujar();
  };
  canvas.onkeydown = e => {
    if (!e.key.startsWith('Arrow')) return;
    e.preventDefault();
    x += (Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp')) * .12;
    y += (Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft')) * .12;
    dibujar();
  };
}

async function mostrar(error = '', reutilizarLlave = false) {
  el('aviso').textContent = error;
  const turno = ++revision;
  actualizarControles();
  if (ficha.visor) {
    mostrarInversor();
    return;
  }
  if (ficha.teclasActivas) {
    const desplazamiento = vista.scrollLeft;
    vista.removeAttribute('role');
    vista.removeAttribute('aria-label');
    const anteriores = [...vista.querySelectorAll('.tecla')].map(t => t.ariaPressed);
    vista.innerHTML = modulo.svg(ficha.teclasActivas);
    aplicarVista2D();
    vista.querySelectorAll('.tecla').forEach((tecla,i) => {
      el('teclas-alternativas').querySelector('div').children[i].ariaPressed = tecla.ariaPressed;
      if (anteriores[i] !== tecla.ariaPressed) animarCambio(tecla);
    });
    vista.scrollLeft = desplazamiento;
    return;
  }
  if (ficha.presiones) {
    const {tdp, freno} = ficha.presiones;
    for (const id of ['tdp','freno']) {
      el(id+'-valor').value = ficha.presiones[id].toLocaleString('es-ES') + ' kg/cm²';
    }
    vista.removeAttribute('aria-label');
    vista.removeAttribute('role');
    pintarSVG(modulo.svg(tdp, freno));
    return;
  }
  if (!accionModelo()) vista.setAttribute('role', 'img');
  if (ficha.medida) {
    const {valor, unidad, etiqueta} = ficha.medida;
    const sentido = unidad === 'kN' && valor !== 0 ? (valor < 0 ? ' · Frenado' : ' · Tracción') : '';
    const lectura = Math.abs(valor).toLocaleString('es-ES') + ' ' + unidad + sentido;
    el('lectura-medida').value = lectura;
    vista.setAttribute('aria-label', etiqueta + ' · ' + lectura);
    pintarSVG(modulo.svg(valor));
    return;
  }
  if (typeof ficha.actual === 'number') {
    for (const id of ['actual','objetivo']) el(id+'-valor').value = ficha[id] + ' km/h';
    vista.setAttribute('aria-label', 'Velocidad actual ' + ficha.actual + ' km/h. Objetivo ' + ficha.objetivo + ' km/h.');
    pintarSVG(modulo.svg(ficha.actual, ficha.objetivo));
    const aviso = ficha.actual > ficha.objetivo ? 'Sobrevelocidad' : '';
    if (el('aviso').textContent !== aviso) el('aviso').textContent = aviso;
    return;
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
    el('controles-llave').hidden = solo && activo3D;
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

  el('luz').ariaPressed = String(ficha.encendido);
  el('luz').textContent = ficha.encendido ? 'Apagar piloto' : 'Encender piloto';
  vista.setAttribute('aria-label', [ficha.nombre,...[ficha.texto || []].flat(),ficha.mando || ficha.selector || ficha.seta || ficha.ondas !== undefined ? "" : ficha.encendido?'Encendido':'Apagado'].join(' '));
  if (!activo3D) {
    const llavin = reutilizarLlave && vista.querySelector('[data-llavin]');
    if (llavin) {
      llavin.setAttribute('transform', 'translate(0 28) rotate(' + ficha.angulo + ')');
      llavin.setAttribute('opacity', ficha.insercion);
    } else {
      pintarSVG((modulo.vistaFrontal || modulo.svg)(ficha));
    }
    return;
  }
  if (reutilizarLlave && pieza?.userData.moverLlave && vista.contains(renderer.domElement)) {
    pieza.userData.moverLlave(ficha.angulo, ficha.insercion);
    dibujar();
    return;
  }
  try {
    T = await import('./vendor/three/three.module.min.js');
    if (revision !== turno) return;
    if (!renderer) preparar();
    const nueva = await modulo.modelo(T, ficha);
    if (revision !== turno) return liberar(nueva);
    const enMovimiento = animarPiezas(nueva, turno);
    if (pieza) escena.remove(pieza);
    liberar(pieza);
    pieza = nueva;
    const vistaInicial = encuadres[ficha.id];
    if (vistaInicial && !camaraGuardada) {
      const esfera = new T.Box3().setFromObject(pieza).getBoundingSphere(new T.Sphere());
      const radio = esfera.radius;
      camaraGuardada = {centro:esfera.center, radio, ortografica:new T.OrthographicCamera(-1,1,1,-1,.001,radio*12)};
      x = vistaInicial.pitch;
      y = -vistaInicial.yaw;
      zoom3D = vistaInicial.zoom;
      panX = -vistaInicial.x * radio * 2.16 * 1.6 / zoom3D;
      panY = vistaInicial.y * radio * 2.16 / zoom3D;
      camaraGuardada.zoomInicial = zoom3D;
      camaraGuardada.panXInicial = panX;
      camaraGuardada.panYInicial = panY;
    }
    escena.add(pieza);
    if (!reutilizarLlave && !enMovimiento) animarCambio(renderer.domElement);
    if (!vista.contains(renderer.domElement)) vista.replaceChildren(renderer.domElement);
    camara.position.z = ficha.tapa ? 17 : ficha.mando ? 12 : ficha.placa || ficha.seta || ficha.selector ? 9 : 12;
    dibujar();
  } catch {
    if (revision !== turno) return;
    activo3D = false;
    mostrar('3D no disponible.');
  }
}

async function cargar() {
  pararAudio();
  cancelarPulsacion();
  const turno = ++revision;
  const base = datos[lista.selectedIndex];
  const nuevo = base.visor ? null : await import('./models/' + base.modulo + new URL(import.meta.url).search);
  if (turno !== revision) return;
  modulo = nuevo;
  activo3D = false;
  ficha = {...base};
  el('controles-llave').hidden = !base.llave;
  const zumbador = typeof base.ondas === 'boolean';
  const velocimetro = typeof base.actual === 'number';
  el('controles-velocidad').hidden = !velocimetro;
  const instrumento = velocimetro || Boolean(base.medida || base.presiones || base.teclasActivas);
  vista.classList.toggle('botonera', Boolean(base.teclasActivas));
  el('apagar-botonera').hidden = !base.teclasActivas;
  el('teclas-alternativas').hidden = !base.teclasActivas;
  if (base.teclasActivas) {
    ficha.teclasActivas = [...base.teclasActivas];
    const panel = el('teclas-alternativas').querySelector('div');
    panel.replaceChildren();
    for (const [id,,,,,nombre] of modulo.teclas) {
      const boton = document.createElement('button');
      boton.textContent = nombre.replaceAll('|',' ');
      boton.onclick = () => vista.querySelector('[data-id="' + id + '"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));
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
  el('inversor').hidden = base.id !== 'alojamiento-inversor';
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
  el('controles-redondo').hidden = !redondo;
  el('proteccion-control').hidden = !base.proteccion;
  if (redondo) {
    el('placa').value = base.placa;
    el('proteccion').value = base.proteccion || 'sin';
    el('texto-placa').value = base.texto;
  }
  el('termico').hidden = !base.polos;
  el('rotulo').hidden = zumbador || instrumento || redondo || Boolean(base.mando) || Boolean(base.selector) || Boolean(base.seta) || Boolean(base.polos);
  if (base.polos) {
    for (const id of ['polos','superior','inferior']) el(id).value = base[id];
  }

  if (base.visor || base.llave) el('rotulo').hidden = true;
  el('ondas').hidden = !zumbador;
  el('tapa').querySelector('[value=sin]').hidden = zumbador;
  el('tecla').hidden = !base.tapa;
  x = base.mando ? -.67 : base.selector ? -.68 : base.seta ? -.83 : redondo ? .65 : base.tapa ? -.09 : .27;
  y = base.mando ? -.38 : base.selector ? -.44 : base.seta ? -.44 : redondo ? -.55 : base.tapa ? -.54 : .48;
  camaraGuardada = null;
  zoom3D = 1;
  panX = 0;
  panY = 0;
  escala2D = 1;
  tx2D = 0;
  ty2D = 0;
  aplicarVista2D();
  el('lugar').textContent = ficha.ubicacion;
  el('series').textContent = ficha.series.map(n => 'UT ' + n).join(' · ') + (base.serieProvisional ? ' · Por confirmar' : '');
  vista.toggleAttribute('data-directo', Boolean(base.llave || base.selector || base.mando || instrumento || base.id === 'alojamiento-inversor'));
  el('luz').hidden = !('encendido' in base);
  if (base.visor) ficha.marcha = 0;
  prepararOpciones();
  campos();
}

function campos() {
  if (ficha.visor || ficha.llave || ficha.mando || ficha.selector || ficha.teclasActivas || ficha.presiones || ficha.seta || ficha.placa || ficha.medida || typeof ficha.actual === 'number' || ficha.polos || typeof ficha.ondas === 'boolean') return mostrar();
  el('color').value = ficha.color;
  el('a').value = ficha.texto[0] || '';
  el('b').value = ficha.texto[1] || '';
  el('c').value = ficha.texto[2] || '';
  mostrar();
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

try {
  datos = await leerContenido('biblioteca',{version:consulta});
  for (const item of datos) lista.add(new Option(item.nombre, item.id));
  if (datos.some(d => d.id === location.hash.slice(1))) lista.value = location.hash.slice(1);
  await cargar();
  el('palanca').onclick = () => {
    ficha.subido = !ficha.subido;
    mostrar();
  };
  el('pulsar').onclick = () => {
    if (ficha.seta === 'momentanea') return;
    ficha.pulsado = !ficha.pulsado;
    mostrar();
  };
  mantenerBoton('pulsar', valor => {
    if (ficha.seta !== 'momentanea' || ficha.pulsado === valor) return;
    ficha.pulsado = valor;
    mostrar();
  }, () => ficha.seta === 'momentanea');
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
  function alternarTecla(tecla, recuperarFoco) {
    if (!ficha.teclasActivas || !tecla) return;
    const id = tecla.dataset.id;
    const activas = new Set(ficha.teclasActivas);
    if (activas.has(id)) activas.delete(id);
    else activas.add(id);
    ficha.teclasActivas = [...activas];
    mostrar();
    if (recuperarFoco) vista.querySelector('[data-id="' + id + '"]').focus({preventScroll:true});
  }
  vista.addEventListener('click', e => alternarTecla(e.target.closest('.tecla[data-id]'), false));
  vista.addEventListener('keydown', e => {
    const tecla = e.target.closest('.tecla[data-id]');
    if (!tecla || e.repeat || !['Enter',' '].includes(e.key)) return;
    e.preventDefault();
    alternarTecla(tecla, true);
  });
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
  lista.onchange = () => {
    history.replaceState(null, '', '#' + lista.value);
    cargar();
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
  el('frente').onclick = () => { activo3D = false; escala2D = 1; tx2D = 0; ty2D = 0; mostrar(); };
  el('giro').onclick = () => { activo3D = true; mostrar(); };
  function medida2D(a, b) {
    const r = vista.getBoundingClientRect();
    return {
      mx: (a.clientX + b.clientX) / 2 - r.left - r.width / 2,
      my: (a.clientY + b.clientY) / 2 - r.top - r.height / 2,
      dist: Math.max(1, Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY))
    };
  }
  function zoom2D(factor, mx, my, mdx = 0, mdy = 0) {
    const anterior = escala2D;
    escala2D = Math.min(5, Math.max(1, anterior * factor));
    const k = escala2D / anterior;
    tx2D = mx + mdx - (mx - tx2D) * k;
    ty2D = my + mdy - (my - ty2D) * k;
    aplicarVista2D();
  }
  let multitoque2D = false, toque2D = null, arrastreRaton2D = null, ultimoTap2D = 0, ultimoTapPos2D = null;
  function dobleToque2D(clientX, clientY) {
    if (escala2D > 1.05) {
      cancelarPulsacion();
      escala2D = 1; tx2D = 0; ty2D = 0;
      aplicarVista2D();
      return true;
    }
    if (!accionModelo()) {
      const r = vista.getBoundingClientRect();
      zoom2D(2.5 / escala2D, clientX - r.left - r.width / 2, clientY - r.top - r.height / 2);
      return true;
    }
    return false;
  }
  vista.addEventListener('dblclick', e => {
    if (!activo3D && performance.now() - ultimoTap2D > 400) dobleToque2D(e.clientX, e.clientY);
  });
  vista.addEventListener('touchstart', e => {
    if (activo3D) return;
    if (e.touches.length >= 2) {
      e.preventDefault();
      cancelarPulsacion();
      multitoque2D = true;
      toque2D = { tipo: 2, ...medida2D(e.touches[0], e.touches[1]) };
    } else if (e.touches.length === 1 && !multitoque2D) {
      const t = e.touches[0];
      toque2D = { tipo: 1, x: t.clientX, y: t.clientY, inicioX: t.clientX, inicioY: t.clientY, arrastre: false };
    }
  }, { passive: false });
  vista.addEventListener('touchmove', e => {
    if (activo3D) return;
    if (e.touches.length === 2) {
      e.preventDefault();
      cancelarPulsacion();
      const m = medida2D(e.touches[0], e.touches[1]);
      if (!toque2D || toque2D.tipo !== 2) { toque2D = { tipo: 2, ...m }; return; }
      zoom2D(m.dist / toque2D.dist, toque2D.mx, toque2D.my, m.mx - toque2D.mx, m.my - toque2D.my);
      toque2D = { tipo: 2, ...m };
    } else if (e.touches.length === 1 && !multitoque2D && toque2D?.tipo === 1 && escala2D > 1) {
      const t = e.touches[0];
      if (!toque2D.arrastre && Math.hypot(t.clientX - toque2D.inicioX, t.clientY - toque2D.inicioY) < 6) return;
      e.preventDefault();
      toque2D.arrastre = true;
      cancelarPulsacion();
      tx2D += t.clientX - toque2D.x;
      ty2D += t.clientY - toque2D.y;
      toque2D.x = t.clientX; toque2D.y = t.clientY;
      aplicarVista2D();
    }
  }, { passive: false });
  const finToque2D = e => {
    if (activo3D) { multitoque2D = false; toque2D = null; return; }
    if (e.type === 'touchend' && e.touches.length === 0 && !multitoque2D && toque2D?.tipo === 1 && !toque2D.arrastre) {
      const t = e.changedTouches[0], ahora = performance.now();
      if (ultimoTapPos2D && ahora - ultimoTap2D < 320 && Math.hypot(t.clientX - ultimoTapPos2D.x, t.clientY - ultimoTapPos2D.y) < 36) {
        ultimoTap2D = 0; ultimoTapPos2D = null;
        dobleToque2D(t.clientX, t.clientY);
      } else {
        ultimoTap2D = ahora; ultimoTapPos2D = { x: t.clientX, y: t.clientY };
      }
    }
    if (e.touches.length === 0) { multitoque2D = false; toque2D = null; }
    else if (e.touches.length === 2) toque2D = { tipo: 2, ...medida2D(e.touches[0], e.touches[1]) };
    else toque2D = null;
  };
  vista.addEventListener('touchend', finToque2D, { passive: false });
  vista.addEventListener('touchcancel', finToque2D, { passive: false });
  vista.addEventListener('wheel', e => {
    if (activo3D) return;
    if (escala2D === 1 && e.deltaY > 0) return;
    e.preventDefault();
    const r = vista.getBoundingClientRect();
    zoom2D(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2);
  }, { passive: false });
  vista.addEventListener('pointerdown', e => {
    if (activo3D || e.pointerType === 'touch' || escala2D <= 1) return;
    if (e.buttons === 2 || e.shiftKey || !accionModelo()) {
      arrastreRaton2D = { id: e.pointerId, x: e.clientX, y: e.clientY };
    }
  });
  vista.addEventListener('pointermove', e => {
    if (!arrastreRaton2D || arrastreRaton2D.id !== e.pointerId) return;
    tx2D += e.clientX - arrastreRaton2D.x;
    ty2D += e.clientY - arrastreRaton2D.y;
    arrastreRaton2D.x = e.clientX; arrastreRaton2D.y = e.clientY;
    aplicarVista2D();
  });
  vista.addEventListener('pointerup', e => { if (arrastreRaton2D?.id === e.pointerId) arrastreRaton2D = null; });
  vista.addEventListener('pointercancel', e => { if (arrastreRaton2D?.id === e.pointerId) arrastreRaton2D = null; });
  el('luz').onclick = () => { ficha.encendido = !ficha.encendido; mostrar(); };
  for (const id of ['color','a','b','c']) el(id).oninput = () => {
    ficha.color = el('color').value;
    ficha.texto = [el('a').value, el('b').value, el('c').value].filter(Boolean);
    mostrar();
  };
} catch {
  el('aviso').textContent = 'No se pudo abrir el catálogo.';
}
