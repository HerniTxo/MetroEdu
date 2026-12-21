import {prepararInstalacion,actualizarLocal} from './instalacion.mjs';
import {cabecera} from './navegacion.mjs';
const raiz = new URL('.', import.meta.url);

async function actualizar(evento) {
  const boton = evento.currentTarget;
  boton.disabled = true;
  try{if(await actualizarLocal())return;}
  finally{boton.disabled=false;}
  const url = new URL(location.href);
  const recarga = new URL(url);
  recarga.hash = '';
  const recursos = performance.getEntriesByType('resource')
    .map(entrada => new URL(entrada.name))
    .filter(recurso => recurso.href.startsWith(raiz.href)
      && /\.(?:m?js|css|json|html)$/.test(recurso.pathname));
  const rutas = new Set([recarga.href, new URL('catalogo.html', raiz).href,
    ...recursos.map(recurso => recurso.href)]);
  await Promise.allSettled([...rutas].map(ruta => fetch(ruta, {
    cache: 'reload', signal: AbortSignal.timeout(4000)
  })));
  url.searchParams.set('v', Date.now().toString(36));
  location.replace(url.href);
}

async function mostrarBarra() {
  let barra = document.querySelector('.barra-version');
  if (!barra) {
    const respuesta = await fetch(new URL('catalogo.html', raiz));
    if (!respuesta.ok) return;
    const catalogo = new DOMParser().parseFromString(await respuesta.text(), 'text/html');
    barra = catalogo.querySelector('.barra-version');
    if (!barra) return;
    document.body.prepend(barra);
  }
  const avisarBarra=()=>{
    document.documentElement.dataset.barraVersionLista='1';
    window.dispatchEvent(new Event('barra-version-lista'));
  };
  const hoja = document.createElement('link');
  hoja.rel = 'stylesheet';
  hoja.href = new URL('barra-version.css' + new URL(import.meta.url).search, raiz);
  hoja.addEventListener('load', avisarBarra, {once:true});
  hoja.addEventListener('error', avisarBarra, {once:true});
  document.head.append(hoja);
  barra.querySelector('#recargar-web').addEventListener('click', actualizar);
  await prepararInstalacion(barra.firstElementChild);
}

if (window.self === window.top) {
  cabecera();
  mostrarBarra().catch(console.error);
}
