import * as T from '../vendor/three/three.module.min.js';
import {crearRenderizador} from './grafica.mjs';

// El tren y el diálogo de pieza se muestran por turnos en el mismo documento.
let renderer;
let activa;
export function abrirSesion() {
  if (activa) throw Error('Hay otra vista 3D activa');
  renderer ??= crearRenderizador(T, Math.min(2, devicePixelRatio));
  const canvas = renderer.domElement;
  const eventos = new AbortController();
  activa = eventos;
  let pendiente = 0;
  function solicitarDibujo(dibujar) {
    if (pendiente || eventos.signal.aborted) return;
    pendiente = requestAnimationFrame(tiempo => {
      pendiente = 0;
      dibujar(tiempo);
    });
  }

  function cerrarSesion() {
    if (activa !== eventos) return;
    cancelAnimationFrame(pendiente);
    eventos.abort();
    canvas.onpointerdown = canvas.onpointermove = canvas.onpointerup = null;
    canvas.onpointercancel = canvas.oncontextmenu = canvas.ondblclick = null;
    canvas.onwheel = canvas.onkeydown = null;
    canvas.remove();
    renderer.renderLists.dispose();
    activa = null;
  }
  return {renderer, canvas, eventos, solicitarDibujo, cerrarSesion};
}
