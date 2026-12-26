import * as T from '../vendor/three/three.module.min.js';
import {modelo as crearModeloPanel, componentes as componentesPanel} from '../models/panel-neumatico.js';
import {abrirSesion} from '../motor/sesion.mjs';
import {controlarCamara} from '../motor/controles.mjs';
import {iluminarPieza, liberarPieza, ajustarResolucion, orientar, proyectarFrontal} from '../motor/grafica.mjs';
import {movimiento} from './movimiento.mjs';
import {leerLlaves, guardarLlaves} from './panel-neumatico.mjs';

const $ = id => document.getElementById(id);

export function mostrarPanelNeumatico(catalogo, panelMontaje, volver) {
  const dialogo = $('dialog-panel-neumatico');
  const titulo = $('nombre-panel-neumatico');
  const escenario = $('escena-panel-neumatico');
  const selector = $('componente-neumatico-modal');
  const mandos = $('llaves-panel-neumatico-modal');
  const ajustar = $('ajustar-neumatico');

  const coche = catalogo.coches.get(panelMontaje.coche);
  titulo.textContent = `Panel Neumático · UT ${panelMontaje.serie} · ${coche?.numero ?? ''}`;

  const cerradas = leerLlaves(panelMontaje.id);
  const raiz = crearModeloPanel(T, {llavesCerradas: cerradas}, {simple: false});
  const escena = new T.Scene();
  iluminarPieza(T, escena);
  escena.add(raiz);

  const sesion = abrirSesion(T);
  const {canvas, renderer} = sesion;
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label', 'Panel neumático en 3D');
  escenario.replaceChildren(canvas);

  const caja = new T.Box3().setFromObject(raiz);
  const centro = caja.getCenter(new T.Vector3());
  const medidas = caja.getSize(new T.Vector3());
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const distancia = Math.max(medidas.x, medidas.y, medidas.z) * 4 + 2;
  let azimut = 0, altura = 0, zoom = 1;
  const pan = new T.Vector2();
  const llaves = new Map();
  let anterior = '';
  let observador = null;

  function escalaBase() {
    const w = Math.max(1, escenario.clientWidth);
    const h = Math.max(1, escenario.clientHeight);
    // Escala del rectángulo completo. dibujar divide por dos al proyectar.
    return 1.12 * Math.max(medidas.x / w, medidas.y / h);
  }

  function dibujar() {
    const w = escenario.clientWidth;
    const h = escenario.clientHeight;
    if (!w || !h) return;
    ajustarResolucion(renderer, w, h);
    orientar(camara, centro, distancia, azimut, altura);
    const esc = escalaBase() / zoom;
    proyectarFrontal(camara, w * esc / 2, h * esc / 2, pan.x, pan.y);
    renderer.render(escena, camara);
  }

  function encuadrar() {
    azimut = 0;
    altura = 0;
    zoom = 1;
    pan.set(0, 0);
    dibujar();
  }

  function seleccionar(id) {
    selector.value = id;
    for (const nodo of raiz.children) {
      const ref = nodo.userData.referenciaPanel;
      if (!ref || (ref !== anterior && ref !== id)) continue;
      nodo.traverse(pieza => pieza.material?.emissive?.setHex(ref === id ? 0x184263 : 0));
    }
    anterior = id;
    dibujar();
  }

  function activar(id) {
    seleccionar(id);
    const llave = llaves.get(id);
    if (!llave) return;
    llave.cerrada = !llave.cerrada;
    if (llave.cerrada) cerradas.add(id);
    else cerradas.delete(id);
    guardarLlaves(panelMontaje.id, cerradas);
    llave.boton.ariaPressed = String(llave.cerrada);
    llave.estado.textContent = llave.cerrada ? 'Cerrada' : 'Abierta';
    const grupo = raiz.children.find(nodo => nodo.userData.referenciaPanel === id);
    const maneta = grupo?.getObjectByName('maneta');
    if (!maneta) return;
    const inicio = maneta.rotation.z;
    const destino = llave.cerrada ? -Math.PI / 2 : 0;
    llave.transicion.iniciar(t => {
      maneta.rotation.z = inicio + (destino - inicio) * t;
      dibujar();
    }, 300);
  }

  selector.replaceChildren(
    new Option('Seleccionar componente', ''),
    ...componentesPanel.map(({id, nombre}) => new Option(`${id} · ${nombre}`, id))
  );
  selector.onchange = () => seleccionar(selector.value);

  mandos.replaceChildren();
  for (const mando of ['Areneros', 'Balonas', 'Estacionamiento', 'Bogie 2', 'Bogie 1']) {
    const parte = componentesPanel.find(item => item.mando === mando);
    if (!parte) continue;
    const {id, color} = parte;
    const boton = document.createElement('button');
    const estado = document.createElement('span');
    boton.type = 'button';
    boton.ariaLabel = mando;
    const cerrada = cerradas.has(id);
    boton.ariaPressed = String(cerrada);
    boton.style.setProperty('--color-maneta', color);
    estado.textContent = cerrada ? 'Cerrada' : 'Abierta';
    boton.append(mando, estado);
    boton.onclick = () => activar(id);
    mandos.append(boton);
    const maneta = raiz.children.find(nodo => nodo.userData.referenciaPanel === id)?.getObjectByName('maneta');
    if (maneta) maneta.rotation.z = cerrada ? -Math.PI / 2 : 0;
    llaves.set(id, {boton, estado, cerrada, transicion: movimiento()});
  }

  const ray = new T.Raycaster();
  function pulsar(e) {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2(
      2 * (e.clientX - r.left) / r.width - 1,
      1 - 2 * (e.clientY - r.top) / r.height
    ), camara);
    const hit = ray.intersectObjects(raiz.children, true)[0];
    if (!hit) { seleccionar(''); return; }
    let nodo = hit.object;
    while (nodo && !nodo.userData.referenciaPanel) nodo = nodo.parent;
    const ref = nodo?.userData.referenciaPanel;
    if (!ref) return;
    if (llaves.has(ref)) activar(ref);
    else seleccionar(ref);
  }

  controlarCamara(sesion, {
    pulsar,
    doble: encuadrar,
    girar(dx, dy) {
      azimut -= dx * 0.008;
      altura = T.MathUtils.clamp(altura + dy * 0.008, -Math.PI / 2.2, Math.PI / 2.2);
      dibujar();
    },
    desplazar(dx, dy) {
      const esc = escalaBase() / zoom;
      pan.x -= dx * esc;
      pan.y += dy * esc;
      dibujar();
    },
    pellizco(factor, mx, my, mdx, mdy, giro = 0) {
      if (giro) azimut -= giro;
      const ant = zoom;
      const escAnt = escalaBase() / ant;
      zoom = Math.min(8, Math.max(0.75, ant * factor));
      const esc = escalaBase() / zoom;
      pan.x += mx * (escAnt - esc) - mdx * esc;
      pan.y += my * (escAnt - esc) - mdy * esc;
      dibujar();
    },
    rueda(factor, x, y) {
      const ant = zoom;
      const escAnt = escalaBase() / ant;
      zoom = Math.min(8, Math.max(0.75, ant * factor));
      const esc = escalaBase() / zoom;
      pan.x += x * (escAnt - esc);
      pan.y += y * (escAnt - esc);
      dibujar();
    },
    flecha(dx, dy) {
      azimut += dx * 0.14;
      altura = T.MathUtils.clamp(altura - dy * 0.14, -Math.PI / 2.2, Math.PI / 2.2);
      dibujar();
    }
  });

  ajustar.onclick = encuadrar;

  dialogo.onclose = () => {
    dialogo.onclose = null;
    observador?.disconnect();
    for (const llave of llaves.values()) llave.transicion.cancelar();
    selector.onchange = null;
    ajustar.onclick = null;
    mandos.replaceChildren();
    liberarPieza(escena);
    sesion.cerrarSesion();
    volver();
  };

  if (!dialogo.open) dialogo.showModal();
  observador = new ResizeObserver(dibujar);
  observador.observe(escenario);
  encuadrar();
  dialogo.querySelector('form button')?.focus({preventScroll: true});
}
