import {componentes,medidasPanelNeumatico} from '../models/panel-neumatico.js';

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

export function montarPanelNeumatico({T, raiz, caja, cilindro, a, m}) {
  const {ancho, alto} = medidasPanelNeumatico;
  const escala = Math.min(a.largo / ancho, a.alto / alto);
  const frontal = a.ancho / 2 + 10 * escala;
  const plano = (x, y) => [(x - 645) * escala, (422.5 - y) * escala];
  const palancas = new Map();
  caja(0xb3bfc7, 0, 0, frontal - 5 * escala, ancho * escala, alto * escala, 10 * escala);

  for (const parte of componentes) {
    const [x, y] = plano(parte.x, parte.y);
    if (parte.mando) {
      caja(0x929fa7, x, y, frontal + 9 * escala, 65 * escala, 100 * escala, 18 * escala);
      cilindro(0x677681, x, y, frontal + 19 * escala, 22 * escala, 6 * escala, 'z');
      const pivote = new T.Group();
      pivote.position.set(x / 1000, y / 1000, (frontal + 29 * escala) / 1000);
      raiz.add(pivote);
      const maneta = caja(Number(parte.color.replace('#', '0x')), 0, 0, 0, 27 * escala, 84 * escala, 16 * escala);
      // Las posiciones se sincronizan al volver del control del montaje.
      maneta.userData.agrupar = false;
      pivote.add(maneta);
      palancas.set(parte.id, pivote);
    } else if (parte.perfil) {
      const [diametro, alto] = {variable:[67,155], reductor:[88,141], rele:[122,120], filtro:[101,174]}[parte.perfil];
      cilindro(0x9ba8b1, x, y - alto * escala / 2, frontal + diametro * escala / 2, diametro * escala / 2, alto * escala);
    } else {
      const [ancho, alto, fondo] = parte.caja ?? [parte.presostato, parte.presostato, 26];
      caja(0xabb7bf, x, y - alto * escala / 2, frontal + fondo * escala / 2, ancho * escala, alto * escala, fondo * escala);
      if (parte.presostato) cilindro(0x687883, x, y - alto * escala / 2, frontal + fondo * escala, ancho * .41 * escala, 6 * escala, 'z');
    }
  }
  function actualizar() {
    const cerradas = leerLlaves(m.id);
    for (const [id, pivote] of palancas) pivote.rotation.z = cerradas.has(id) ? -Math.PI / 2 : 0;
  }
  actualizar();
  return actualizar;
}
