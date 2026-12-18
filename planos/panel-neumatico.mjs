import {modelo,medidasPanelNeumatico} from '../models/panel-neumatico.js';

export const objetoPanelNeumatico = 'tren-panel-neumatico';
export const vistaPanelNeumatico = {yaw: .22, pitch: -.22};
export const esPanelNeumatico = montaje => montaje?.objeto === objetoPanelNeumatico;

export function panelDelBloque(montaje, catalogo) {
  if (esPanelNeumatico(montaje)) return montaje;
  if (montaje?.objeto !== 'tren-bloque-neumatico') return;
  return montaje.hijos.map(id => catalogo.montajes.get(id)).find(esPanelNeumatico);
}

export function destinoPanelNeumatico(id, unidad, desdeEstudio = false) {
  const url = new URL('../estudio/', import.meta.url);
  url.searchParams.set('montaje', id);
  if (unidad) url.searchParams.set('unidad', unidad);
  if (desdeEstudio) url.searchParams.set('volver', 'estudio');
  url.hash = 'panel-neumatico/Prueba';
  return url.href;
}

const estados = new Map();
const clave = id => 'metroedu:panel-neumatico:' + id;

export function leerLlaves(id) {
  if (!id) return new Set();
  try {
    const guardado = sessionStorage.getItem(clave(id));
    if (guardado !== null) return new Set(guardado.split(',').filter(Boolean));
  } catch {
    // El visor también funciona si el navegador restringe el almacenamiento.
  }
  return new Set(estados.get(id));
}

export function guardarLlaves(id, cerradas) {
  if (!id) return;
  estados.set(id, new Set(cerradas));
  try { sessionStorage.setItem(clave(id), [...cerradas].join(',')); } catch {}
}

export function montarPanelNeumatico(T, a, id) {
  const {ancho, alto} = medidasPanelNeumatico;
  const escala = Math.min(a.largo / ancho, a.alto / alto) / 1000;
  const {raiz, actualizar} = modelo(T, {}, {simple: true});
  raiz.scale.setScalar(escala);
  raiz.position.z = a.ancho / 2000 + 10 * escala;
  const sincronizar = () => actualizar(leerLlaves(id));
  sincronizar();
  return {raiz, sincronizar};
}
