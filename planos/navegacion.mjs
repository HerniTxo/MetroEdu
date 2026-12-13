import {zonas} from './catalogo.mjs';

const $=id=>document.getElementById(id);
const normalizar=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();

export function destino(id,vista='2d',unidad){
  const url=new URL('planos.html',location.href);
  url.searchParams.set('elemento',id);
  url.searchParams.set('vista',vista);
  if(unidad) url.searchParams.set('unidad',unidad);
  return url.href;
}

function enlace(texto,href){
  const a=document.createElement('a');
  a.textContent=texto;
  a.href=href;
  return a;
}

export function compartir(m,vista,unidad){
  const grupo=document.createElement('div');
  grupo.id='compartir';
  const url=destino(m.id,vista,unidad);
  const copiar=document.createElement('button');
  copiar.textContent='Copiar enlace';
  copiar.onclick=async()=>{
    try {
      await navigator.clipboard.writeText(url);
      copiar.textContent='Enlace copiado';
    } catch {
      const campo=document.createElement('input');
      campo.value=url;
      campo.readOnly=true;
      campo.setAttribute('aria-label','Enlace al montaje');
      copiar.replaceWith(campo);
      campo.select();
    }
  };
  grupo.append(copiar,enlace('Enlace directo',url));
  return grupo;
}

export function buscador(cat){
  const campo=$('buscar'),salida=$('resultados');
  const indice=[];
  function agregar(nombre,datos,id,url){
    indice.push({nombre,id,url,clave:normalizar(nombre+' '+datos)});
  }
  for(const c of cat.coches.values())
    agregar('UT '+c.serie+' · Coche '+c.numero,c.letra,c.id);
  for(const m of cat.montajes.values()){
    const c=cat.coches.get(m.coche),def=cat.objetos.get(m.objeto);
    const padre=cat.montajes.get(m.padre);
    const nombre='UT '+c.serie+' · '+c.numero+' · '+m.codigo+' · '+def.nombre;
    agregar(nombre,[m.id,c.letra,'coche',zonas[m.zona],m.lado,def.categoria,m.detalle,
      padre?.codigo,padre && cat.objetos.get(padre.objeto).nombre].join(' '),m.id);
  }
  for(const d of cat.objetos.values()) if(!d.instalaciones.length)
    agregar(d.nombre+' · '+d.ubicacion,d.series.join(' ')+' '+d.id,null,'catalogo.html#'+d.id);

  function buscar(){
    const consulta=normalizar(campo.value);
    const tokens=consulta.split(' ');
    salida.replaceChildren();
    salida.hidden=!consulta;
    $('cuenta').textContent='';
    if(!consulta) return;
    const resultados=indice.filter(r=>tokens.every(t=>r.clave.includes(t)));
    $('cuenta').textContent=resultados.length ? resultados.length+' resultados' : 'Sin resultados. Prueba otro término.';
    let inicio=0;
    function pagina(){
      for(const r of resultados.slice(inicio,inicio+25)){
        const fila=document.createElement('article'),titulo=document.createElement('span');
        titulo.textContent=r.nombre;
        fila.append(titulo);
        if(r.id) fila.append(enlace('2D',destino(r.id)),enlace('3D',destino(r.id,'3d')));
        else fila.append(enlace('Abrir',r.url));
        salida.append(fila);
      }
      inicio+=25;
      if(inicio<resultados.length){
        const mas=document.createElement('button');
        mas.textContent='Más resultados';
        mas.onclick=()=>{mas.remove();pagina();};
        salida.append(mas);
      }
    }
    pagina();
  }
  campo.oninput=buscar;
  campo.onkeydown=e=>{
    if(e.key==='Escape'){campo.value='';buscar();}
    if(e.key==='Enter') salida.querySelector('a')?.click();
  };
  campo.value=history.state?.busqueda ?? new URLSearchParams(location.search).get('buscar') ?? '';
  salida.addEventListener('click',e=>{
    if(e.target.closest('a')) history.replaceState({busqueda:campo.value,scroll:salida.scrollTop},'');
  });
  buscar();
  window.addEventListener('pageshow',()=>{
    buscar();
    if(history.state?.busqueda) {
      salida.scrollTop=history.state.scroll;
      campo.focus({preventScroll:true});
    }
  });
  return (titulo,lineas,id)=>{
    for(const linea of lineas){
      const codigo=linea.match(/^\* .*?\(`([A-Z0-9-]+)`/)?.[1];
      if(!codigo) continue;
      for(const r of indice){
        const m=cat.montajes.get(r.id);
        if(m?.codigo===codigo && cat.objetos.get(m.objeto).apartado===Number(id.slice(5)))
          r.clave+=' '+normalizar(linea);
      }
    }
    agregar(titulo,lineas.filter(l=>!l.includes(' mm')).join(' '),null,'planos.html#'+id);
    buscar();
  };
}

export function guardarLectura(){
  const origen=document.activeElement;
  const y=scrollY;
  const top=origen.getBoundingClientRect().top;
  const volver=$('volver');
  volver.hidden=false;
  volver.onclick=()=>{
    volver.hidden=true;
    if(origen?.isConnected) origen.focus({preventScroll:true});
    scrollTo({top:origen.isConnected?scrollY+origen.getBoundingClientRect().top-top:y,behavior:'smooth'});
  };
}
