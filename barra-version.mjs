import {cabecera} from './navegacion.mjs';
import {esDemo,esApk,infoDemo,formatearRestante,bloquearSiCaducada} from './modo-demo.mjs';
const raiz = new URL('.', import.meta.url);

function cargarHojaBarra(){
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
}

function mostrarBarraDemo(){
  cargarHojaBarra();
  if(bloquearSiCaducada())return;
  const barra=document.createElement('div');
  barra.className='barra-version barra-demo';
  barra.setAttribute('role','region');
  barra.setAttribute('aria-label','Versión DEMO');
  const fila=document.createElement('div');
  const etiqueta=document.createElement('strong');
  etiqueta.textContent='Versión DEMO';
  const tiempo=document.createElement('span');
  tiempo.id='demo-tiempo';
  tiempo.setAttribute('role','status');
  tiempo.setAttribute('aria-live','polite');
  fila.append(etiqueta,tiempo);
  barra.append(fila);
  document.body.prepend(barra);

  const actualizarTiempo=()=>{
    const info=infoDemo();
    if(info.expired){
      clearInterval(reloj);
      bloquearSiCaducada();
      return;
    }
    tiempo.textContent='Caduca en '+formatearRestante(info.remainingMs);
    if(info.remainingMs<3600_000)tiempo.dataset.urgencia='critico';
    else if(info.remainingMs<6*3600_000)tiempo.dataset.urgencia='aviso';
    else delete tiempo.dataset.urgencia;
  };
  actualizarTiempo();
  const reloj=setInterval(actualizarTiempo,15_000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)actualizarTiempo();});
  window.addEventListener('focus',actualizarTiempo);
}

async function mostrarBarra() {
  if(esDemo()){
    mostrarBarraDemo();
    return;
  }
  if(esApk()){
    let barra = document.querySelector('.barra-version');
    if (!barra) {
      const respuesta = await fetch(new URL('catalogo.html', raiz));
      if (!respuesta.ok) return;
      const catalogo = new DOMParser().parseFromString(await respuesta.text(), 'text/html');
      barra = catalogo.querySelector('.barra-version');
      if (!barra) return;
      document.body.prepend(barra);
    }
    barra.querySelector('#recargar-web')?.remove();
    cargarHojaBarra();
    return;
  }
  const {prepararInstalacion,actualizarLocal}=await import('./instalacion.mjs');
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
  let barra = document.querySelector('.barra-version');
  if (!barra) {
    const respuesta = await fetch(new URL('catalogo.html', raiz));
    if (!respuesta.ok) return;
    const catalogo = new DOMParser().parseFromString(await respuesta.text(), 'text/html');
    barra = catalogo.querySelector('.barra-version');
    if (!barra) return;
    document.body.prepend(barra);
  }
  cargarHojaBarra();
  barra.querySelector('#recargar-web').addEventListener('click', actualizar);
  await prepararInstalacion(barra.firstElementChild);
}

if (window.self === window.top) {
  if(!(esDemo()&&bloquearSiCaducada())){
    cabecera();
    mostrarBarra().catch(console.error);
  }
}
