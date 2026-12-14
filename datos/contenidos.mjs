// Las rutas pertenecen al proveedor. Los consumidores solo conocen el tipo de contenido.
function encuadresValidos(datos) {
  if (!datos || typeof datos !== 'object' || Array.isArray(datos)) return false;
  return Object.values(datos).every(vista => vista && vista.zoom > 0 &&
    ['yaw', 'pitch', 'zoom', 'x', 'y'].every(campo => Number.isFinite(vista[campo])));
}

const recursos = {
  interiores: ['Planos_Interiores_3D/cotas_interiores_maestras.json', datos => datos?.cars && datos.interior_envelope],
  encuadres: ['planos/encuadres.json', encuadresValidos],
  biblioteca: ['models/elementos.json', Array.isArray],
  trenes: ['Planos_3D_coches/cotas_maestras.json', datos => datos?.cars && datos.shared_geometry],
  referencias: ['manual/referencias.json', datos => Array.isArray(datos?.enlaces) && datos.edicion],
  manual: ['manual/guia.json', datos => Array.isArray(datos?.chapters) && datos.edition]
};

export function proveedorEstatico(raiz = new URL('../', import.meta.url)) {
  return async function leer(tipo, {version = '', cache = 'default', signal} = {}) {
    if (!Object.hasOwn(recursos, tipo)) throw Error('Contenido desconocido: ' + tipo);
    const [ruta, validar] = recursos[tipo];
    const url = new URL(ruta, raiz);
    url.search = version;
    const datos = await leerJSON(url, {cache, signal}, tipo);
    if (!validar(datos)) throw Error('Formato no válido: ' + tipo);
    return datos;
  };
}

async function leerJSON(url, opciones, tipo) {
  if (url.protocol === 'file:' && typeof window === 'undefined') {
    const {readFile} = await import('node:fs/promises');
    return JSON.parse(await readFile(url, {encoding: 'utf8', signal: opciones.signal}));
  }
  const respuesta = await fetch(url, opciones);
  if (!respuesta.ok) throw Error(tipo + ' · HTTP ' + respuesta.status);
  return respuesta.json();
}

export const leerContenido = proveedorEstatico();
