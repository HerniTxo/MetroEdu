import {esDemo} from './modo-demo.mjs';

const destinos=[
  ['planos.html','Trenes','buscar-planos'],
  ['averias.html','Averías','averias-nav'],
  ['iris-tim.html','Simulador IRIS-TIM','iris-tim-nav'],
  ['catalogo/','Catálogo','catalogo-nav'],
  ['manual/','Manual de averías','manual-nav'],
  ['buscar.html','Buscar','buscar-nav'],
  ['documentacion.html','Documentación','dossier'],
  ['revisiones.html','Revisiones','revisiones-nav']
];
const rutasDemo=new Set(['planos.html','averias.html','manual/']);

export function cabecera(){
  const nav=document.createElement('nav');
  nav.id='navegacion';
  nav.setAttribute('aria-label','Aula Técnica');
  const marca=document.createElement('strong');
  marca.textContent='MetroEdu';
  const raiz=new URL('.',import.meta.url);
  const actual=location.pathname.replace(/index\.html$/,'');
  const prefijo=actual===raiz.pathname+'manual/'?'../':'./';
  nav.append(marca);
  const lista=esDemo()?destinos.filter(([ruta])=>rutasDemo.has(ruta)):destinos;
  for(const [ruta,nombre,id] of lista){
    const enlace=document.createElement('a');
    enlace.id=id;
    enlace.href=prefijo+ruta;
    enlace.textContent=nombre;
    if(actual===new URL(ruta,raiz).pathname)enlace.setAttribute('aria-current','page');
    nav.append(enlace);
  }
  document.body.insertBefore(nav,document.querySelector('.barra-version')?.nextSibling??document.body.firstChild);
}

// El estado pertenece a cada entrada, incluso si hay dos pestañas con la misma URL.
export function memoria(leer){
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  function guardar(){
    const foco=document.activeElement;
    history.replaceState({...history.state,regreso:{...leer(),y:scrollY,foco:foco?.id}},'');
  }
  window.addEventListener('pagehide',guardar);
  document.addEventListener('click',e=>{
    if(e.target.closest('a[href]')&&!e.defaultPrevented)guardar();
  },true);
  return guardar;
}
export function regreso(){
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  const volver=history.state?.actualizando||performance.getEntriesByType('navigation')[0]?.type==='back_forward';
  if(history.state?.actualizando)history.replaceState({...history.state,actualizando:false},'');
  return volver?history.state?.regreso:null;
}
export function situar(estado){
  if(!estado)return;
  const aplicar=()=>scrollTo(0,estado.y);
  requestAnimationFrame(()=>{
    document.getElementById(estado.foco)?.focus({preventScroll:true});
    aplicar();
  });
  if(typeof estado.y==='number'&&!document.documentElement.dataset.barraVersionLista){
    const cancelar=()=>{
      window.removeEventListener('barra-version-lista',reaplicar);
      for(const ev of ['wheel','touchstart','keydown'])window.removeEventListener(ev,cancelar);
    };
    const reaplicar=()=>{
      cancelar();
      requestAnimationFrame(aplicar);
    };
    window.addEventListener('barra-version-lista',reaplicar,{once:true});
    for(const ev of ['wheel','touchstart','keydown'])window.addEventListener(ev,cancelar,{once:true,passive:true});
  }
}
