import {zonas} from './catalogo.mjs';
import {guardarLectura} from './navegacion.mjs';

const $=id=>document.getElementById(id);
function nodo(tag,contenido) {
  const n=document.createElement(tag);
  n.textContent=contenido;
  return n;
}
function accion(titulo,fn) {
  const b=nodo('button',titulo);
  b.onclick=fn;
  return b;
}

// El documento local contiene párrafos, listas, títulos y tablas. Todo se inserta como texto.
function contenido(lineas) {
  const fragmento=document.createDocumentFragment();
  let tabla;
  for(const raw of lineas){
    const l=raw.trim().replaceAll('**','').replaceAll(String.fromCharCode(96),'');
    if(!l || l==='---') continue;
    if(l.startsWith('|')){
      if(/^\|[ :|-]+$/.test(l)) continue;
      const encabezado=!tabla;
      if(!tabla){
        const div=document.createElement('div');
        div.className='tabla';
        tabla=document.createElement('table');
        div.append(tabla);
        fragmento.append(div);
      }
      const fila=tabla.insertRow();
      for(const celda of l.slice(1,-1).split('|')) fila.append(nodo(encabezado?'th':'td',celda.trim()));
    } else {
      tabla=null;
      fragmento.append(nodo(l.startsWith('### ')?'h3':'p',l.replace(/^### /,'').replace(/^\* /,'• ')));
    }
  }
  return fragmento;
}

export function conectarBiblioteca(cat,localizar,indexar) {
  const serie=$('serie-equipo'),tipo=$('tipo-equipo'),zona=$('zona-equipo'),objeto=$('objeto');
  const lista=$('instalaciones'),detalle=$('detalle');
  const definiciones=[...cat.objetos.values()].sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'));
  function opciones(control,etiqueta,pares){
    control.add(new Option(etiqueta,''));
    for(const [id,nombre] of pares) control.add(new Option(nombre,id));
    control.onchange=filtrar;
  }
  opciones(serie,'Todas',[500,550,600].map(n=>[n,'UT '+n]));
  opciones(tipo,'Todos',['M','N','R'].map(n=>[n,n]));
  opciones(zona,'Todas',Object.entries({...zonas,mandos:'Mandos e instrumentación'}));

  function compatibles(def) {
    return def.instalaciones.map(id=>cat.montajes.get(id)).filter(m=>
      (!serie.value || m.serie===Number(serie.value)) &&
      (!tipo.value || cat.coches.get(m.coche).letra===tipo.value) &&
      (!zona.value || m.zona===zona.value));
  }
  function filtrar(){
    const previo=objeto.value;
    objeto.replaceChildren();
    for(const def of definiciones) {
      const admite=def.instalaciones.length ? compatibles(def).length :
        (!tipo.value && (!zona.value || zona.value==='mandos') && (!serie.value || def.series.includes(Number(serie.value))));
      if(admite) objeto.add(new Option(def.nombre,def.id,false,def.id===previo));
    }
    objeto.disabled=!objeto.length;
    mostrar();
  }
  function abrir(def){
    if(document.activeElement.closest('#apartados')) guardarLectura();
    serie.value=tipo.value=zona.value='';
    filtrar();
    objeto.value=def.id;
    mostrar();
    $('biblioteca').scrollIntoView({behavior:'smooth'});
  }
  function guia(n){
    const d=$('guia-'+n);
    if(d){d.open=true;d.scrollIntoView({behavior:'smooth'});d.querySelector('summary').focus({preventScroll:true});}
  }
  function montaje(m){
    const c=cat.coches.get(m.coche);
    return accion('UT '+m.serie+' · '+c.numero+' · '+m.codigo,()=>localizar(m));
  }
  function mostrar(){
    const def=cat.objetos.get(objeto.value);
    lista.replaceChildren();
    if(!def){lista.textContent='Sin objetos para esta combinación.';return;}
    lista.append(nodo('strong',def.categoria));
    if(!def.instalaciones.length){
      const a=nodo('a','Abrir ficha del catálogo');
      a.href='catalogo.html#'+def.id;
      lista.append(nodo('p',def.ubicacion),a);
      return;
    }
    lista.append(nodo('p','Instalaciones disponibles'));
    for(const m of compatibles(def)) lista.append(montaje(m));
    lista.append(document.createElement('br'),accion('Consultar guía · '+def.apartado,()=>guia(def.apartado)));
  }
  objeto.onchange=mostrar;
  filtrar();
  async function cargar(){
    const r=await fetch('./Planos_3D_coches/README_Guia_Tecnica_y_Modelado_3D.md');
    if(!r.ok) throw Error('Guía no disponible');
    const bloques=(await r.text()).split(/^## /m).slice(1);
    bloques.forEach((bloque,i)=>{
      if(i===0) return;
      const [titulo,...lineas]=bloque.split(/\r?\n/);
      indexar(titulo,lineas,'guia-'+(i+1));
      const d=document.createElement('details');
      d.id='guia-'+(i+1);
      d.append(nodo('summary',titulo));
      d.addEventListener('toggle',()=>{
        if(!d.open || d.children.length>1) return;
        d.append(contenido(lineas.filter(l=>!l.includes(' mm') && !l.includes('Dimensiones principales'))));
        for(const def of definiciones.filter(o=>o.apartado===i+1))
          d.append(accion(def.nombre,()=>abrir(def)));
      });
      $('apartados').append(d);
    });
    const destino=location.hash.slice(1);
    window.addEventListener('hashchange',()=>{
      if(/^#guia-[2-6]$/.test(location.hash)) guia(Number(location.hash.at(-1)));
    });
    if(/^guia-[1-6]$/.test(destino)) guia(Number(destino.at(-1)));
    else if(['biblioteca','documentacion'].includes(destino)) $(destino).scrollIntoView();
  }
  cargar().catch(()=>{$('apartados').textContent='Consulta el PDF original. No se pudo cargar el texto.';});
  return function actualizar(m,modo3d){
    const def=m && cat.objetos.get(m.objeto);
    $('seleccion2d').textContent=$('seleccion3d').textContent='';
    detalle.hidden=!m;
    detalle.replaceChildren();
    if(!m) return;
    $('seleccion'+(modo3d?'3d':'2d')).textContent=def.nombre+' · '+m.codigo;
    detalle.append(nodo('h2','Información del equipo'),nodo('strong',def.nombre+' · '+m.codigo),
      nodo('p',def.categoria+' · UT '+m.serie+' · '+cat.coches.get(m.coche).numero+' · '+zonas[m.zona]));
    if(m.detalle && !m.detalle.includes(' mm')) detalle.append(nodo('p',m.detalle));
    if(m.padre) detalle.append(nodo('p','Conjunto · '+cat.objetos.get(cat.montajes.get(m.padre).objeto).nombre));
    if(m.hijos.length){
      detalle.append(nodo('h3','Componentes'));
      for(const id of m.hijos){
        const hijo=cat.montajes.get(id),o=cat.objetos.get(hijo.objeto);
        detalle.append(accion(hijo.codigo+' · '+o.nombre,()=>abrir(o)));
      }
    }
    detalle.append(nodo('h3','Referencias'),accion('Ver instalaciones',()=>abrir(def)),
      accion('Consultar guía · '+def.apartado,()=>guia(def.apartado)));
    const enlace=nodo('a','Lámina original ↗');
    const indice=['M','N','R'].indexOf(cat.coches.get(m.coche).letra)+(m.serie===600?3:0);
    const pagina=({bogies:16,uniones:17,bajos:m.serie===600?15:14})[m.zona] ?? 2+indice*2+Number(m.zona==='cubierta');
    enlace.href='./Planos_3D_coches/Planos_Tecnicos_Trenes_Metro_Bilbao_A3.pdf#page='+pagina;
    enlace.target='_blank';
    detalle.append(enlace);
  };
}
