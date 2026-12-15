const destinos=[
  ['planos.html','Trenes','buscar-planos'],
  ['catalogo.html','Biblioteca','biblioteca-nav'],
  ['manual/','Manual de averías','manual-nav'],
  ['buscar.html','Buscar','buscar-nav'],
  ['documentacion.html','Documentación','dossier'],
  ['revisiones.html','Revisiones','revisiones-nav']
];

export function cabecera(){
  const nav=document.createElement('nav');
  nav.id='navegacion';
  nav.setAttribute('aria-label','Aula Técnica');
  const marca=document.createElement('strong');
  marca.textContent='MetroEdu';
  marca.style.userSelect='none';
  marca.style.webkitUserSelect='none';
  let espera;
  const cancelar=()=>{clearTimeout(espera);espera=null;};
  marca.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'&&e.button!==0)return;
    cancelar();
    espera=setTimeout(()=>{
      espera=null;
      location.href='http://127.0.0.1:3100/';
    },650);
  });
  for(const tipo of ['pointerup','pointercancel','pointerleave'])marca.addEventListener(tipo,cancelar);
  marca.addEventListener('contextmenu',e=>e.preventDefault());
  nav.append(marca);
  const raiz=new URL('.',import.meta.url);
  const actual=location.pathname.replace(/index\.html$/,'');
  const prefijo=actual===raiz.pathname+'manual/'?'../':'./';
  for(const [ruta,nombre,id] of destinos){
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
  const volver=history.state?.actualizando||performance.getEntriesByType('navigation')[0]?.type==='back_forward';
  if(history.state?.actualizando)history.replaceState({...history.state,actualizando:false},'');
  return volver?history.state?.regreso:null;
}
export function situar(estado){
  if(!estado)return;
  requestAnimationFrame(()=>{
    document.getElementById(estado.foco)?.focus({preventScroll:true});
    scrollTo(0,estado.y);
  });
}
