// Las rutas pertenecen al proveedor. Los consumidores solo conocen el tipo de contenido.
const recursos = {
  biblioteca: ['models/elementos.json', Array.isArray],
  trenes: ['Planos_3D_coches/cotas_maestras.json', datos => datos?.cars && datos.shared_geometry],
  manual: ['manual/guia.json', datos => Array.isArray(datos?.chapters) && datos.edition]
};

export function proveedorEstatico(raiz = new URL('../', import.meta.url)) {
  return async function leer(tipo, {version = '', cache = 'default', signal} = {}) {
    if (!Object.hasOwn(recursos, tipo)) throw Error('Contenido desconocido: ' + tipo);
    const [ruta, validar] = recursos[tipo];
    const url = new URL(ruta, raiz);
    url.search = version;
    const respuesta = await fetch(url, {cache, signal});
    if (!respuesta.ok) throw Error(tipo + ' · HTTP ' + respuesta.status);
    const datos = await respuesta.json();
    if (!validar(datos)) throw Error('Formato no válido: ' + tipo);
    return datos;
  };
}

export const leerContenido = proveedorEstatico();
