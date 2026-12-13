import { crearCatalogo } from './catalogo.mjs';
import { capas, proyectar } from './proyeccion.mjs';

const $ = id => document.getElementById(id);
const raiz = './Planos_3D_coches/';
const pdf = raiz+'Planos_Tecnicos_Trenes_Metro_Bilbao_A3.pdf';
const nombres = {
  alzado_izquierdo:'Alzado izquierdo', alzado_derecho:'Alzado derecho',
  planta_cubierta:'Cubierta', planta_bajo_bastidor:'Bajo bastidor',
  vista_frontal_cabina:'Frontal de cabina', vista_testero_seccion:'Testero y sección'
};
const marco = $('marco'), papel = $('papel');
const formato = n => new Intl.NumberFormat('es-ES',{useGrouping:'always'}).format(n);
function boton(texto, accion, activo) {
  const b = document.createElement('button');
  b.textContent = texto;
  b.onclick = accion;
  if (activo !== undefined) b.setAttribute('aria-pressed',activo);
  return b;
}
function texto(tag, valor) {
  const e = document.createElement(tag);
  e.textContent = valor;
  return e;
}
async function obtener(url) {
  const r = await fetch(url);
  if (!r.ok) throw Error(url);
  return r;
}

let escala = 1;
function ampliar(valor, cx=marco.clientWidth/2, cy=marco.clientHeight/2) {
  const nueva = Math.max(1,Math.min(16,valor));
  const factor = nueva/escala;
  papel.style.width = papel.style.height = nueva*100+'%';
  marco.scrollTo((marco.scrollLeft+cx)*factor-cx,(marco.scrollTop+cy)*factor-cy);
  escala = nueva;
  $('ajustar').textContent = Math.round(100*escala)+' %';
  $('menos').disabled = escala===1;
  $('mas').disabled = escala===16;
}
$('menos').onclick = ()=>ampliar(escala/1.5);
$('mas').onclick = ()=>ampliar(escala*1.5);
$('ajustar').onclick = ()=>ampliar(1);
marco.onkeydown = e=>{
  if (e.key==='+' || e.key==='-') ampliar(escala*(e.key==='+' ? 1.5 : 1/1.5));
};
marco.onwheel = e=>{
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (escala===1 && e.deltaY>0) return;
  e.preventDefault();
  const box = marco.getBoundingClientRect();
  ampliar(escala*(e.deltaY<0 ? 1.2 : 1/1.2),e.clientX-box.left,e.clientY-box.top);
};
let inicio, arrastre;
marco.onpointerdown = e=>{
  arrastre = false;
  if (e.pointerType==='mouse' && e.button===0 && escala>1)
    inicio = {x:e.clientX,y:e.clientY,left:marco.scrollLeft,top:marco.scrollTop};
};
marco.onpointermove = e=>{
  if (!inicio) return;
  const dx = inicio.x-e.clientX, dy = inicio.y-e.clientY;
  if (Math.hypot(dx,dy)>5) {
    arrastre = true;
    marco.setPointerCapture(e.pointerId);
  }
  if (arrastre) marco.scrollTo(inicio.left+dx,inicio.top+dy);
};
marco.onpointerup = marco.onpointercancel = ()=>{ inicio=null; };

async function iniciar() {
  const [datos,fichas] = await Promise.all([raiz+'cotas_maestras.json','./models/elementos.json']
    .map(async url=>(await obtener(url)).json()));
  const catalogo = crearCatalogo(datos,fichas);
  const modelos = Object.values(datos.cars);
  const titulos = ['Resumen y comparativa',...modelos.flatMap(m=>[
    m.car_type+' · UT '+m.series+' · Alzados',m.car_type+' · UT '+m.series+' · Plantas y secciones'
  ]),'Bajos y paneles · UT 500 y 550','Bajos y paneles · UT 600','Tres tipos de bogie','Enganches y sección maestra'];
  titulos.forEach((t,i)=>$('lamina').add(new Option((i+1)+' · '+t,i+1)));
  for (const u of catalogo.unidades.values())
    $('unidad').add(new Option(`UT ${u.serie} · ${u.coches.length} coches`,u.id));
  let unidad, coche, acabado='livery_color', seleccion, zonas=[], a3=false, turno=0;
  const ocultas = new Set();
  let tridimensional=false, completa=false, escenaTren;

  function elegirUnidad(numero, vistaSolicitada) {
    unidad = catalogo.unidades.get($('unidad').value);
    $('longitud').replaceChildren('Longitud',texto('strong',formato(unidad.longitud)+' mm'));
    const posicion = unidad.coches.find(p=>catalogo.coches.get(p.id).numero===numero) || unidad.coches[0];
    coche = catalogo.coches.get(posicion.id);
    $('semis').replaceChildren();
    for (const semi of unidad.semiunidades) {
      const grupo = document.createElement('div');
      grupo.className='semi';
      const fila = document.createElement('div');
      fila.className='grupo';
      for (const n of semi.coches) fila.append(boton(n,()=>{
        completa=false;
        elegirUnidad(n);
        [...$('semis').querySelectorAll('button')].find(b=>b.textContent===n).focus({preventScroll:true});
      },!(tridimensional && completa) && n===coche.numero));
      grupo.append(texto('span','Semiunidad '+semi.numero),fila);
      $('semis').append(grupo);
    }
    const vista = vistaSolicitada || $('vista').value;
    $('vista').replaceChildren();
    for (const {view} of datos.png_calibration[coche.modelo]) {
      if (completa && view.startsWith('vista_')) continue;
      $('vista').add(new Option(nombres[view],view,false,view===vista));
    }
    seleccion=null;
    render();
  }

  function ficha() {
    const panel = $('ficha');
    const semi = unidad.coches.find(p=>p.id===coche.id).semiunidad;
    panel.replaceChildren(texto('small',`UT ${coche.serie} · ${coche.numero} · Semiunidad ${semi}`));
    const m = catalogo.montajes.get(seleccion);
    if (!m) {
      const g = datos.shared_geometry;
      panel.append(texto('h2',nombres[$('vista').value]),
        texto('p',`Caja · ${formato(coche.longitud)} × ${formato(g.car_width)} mm`),
        texto('p',`Distancia entre bogies · ${formato(g.bogie_centers_distance)} mm`),
        texto('p',`Altura de piso · ${formato(g.floor_height_z)} mm`));
      return;
    }
    panel.append(texto('h2',catalogo.objetos.get(m.objeto).nombre),texto('small',m.codigo));
    if (m.detalle) panel.append(texto('p',m.detalle));
    if (m.lado) panel.append(texto('p','Orientación · '+m.lado));
    for (const [k,v] of Object.entries(m.posicion || {})) {
      if (v!=null) panel.append(texto('p',k.toUpperCase()+' · '+[v].flat().map(formato).join(' a ')+' mm'));
    }
    panel.append(texto('p',m.estado));
    if (!tridimensional && m.posicion && !m.posicion.referencia) panel.append(boton('Ver pieza en 3D',async()=>{
      const dialogo=$('pieza');
      const escena=dialogo.querySelector('.escena');
      $('nombre-pieza').textContent=catalogo.objetos.get(m.objeto).nombre+' · '+m.codigo;
      escena.textContent='Cargando modelo…';
      $('rotar').hidden=true;
      dialogo.showModal();
      try {
        const { mostrarPieza }=await import('./preview.mjs');
        if (!dialogo.open || escena.querySelector('canvas')) return;
        $('rotar').hidden=false;
        mostrarPieza(dialogo,datos,catalogo,m);
      } catch {
        $('rotar').hidden=true;
        escena.textContent='Vista 3D no disponible. El plano 2D sigue accesible.';
      }
    }));
    if (!tridimensional) panel.append(boton('Ver cotas del coche',()=>seleccionar(null)));
  }

  function seleccionar(id, enfocar=false) {
    seleccion=id;
    for (const z of zonas) {
      const activa = z.item.id===id;
      z.node.classList.toggle('activo',activa);
      z.boton.setAttribute('aria-pressed',activa);
      if (activa && enfocar) {
        const r=z.node.getBoundingClientRect(), b=marco.getBoundingClientRect();
        marco.scrollBy(r.left+r.width/2-b.left-b.width/2,r.top+r.height/2-b.top-b.height/2);
      }
    }
    ficha();
  }

  function controlesCapas(svg,actualizar) {
    $('checks').replaceChildren();
    for (const [capa,nombre] of Object.entries(capas)) {
      const grupos=svg.querySelectorAll('#'+capa+',[data-capa="'+capa+'"]');
      if (!grupos.length) continue;
      const label=document.createElement('label'), check=document.createElement('input');
      check.type='checkbox';
      check.checked=!ocultas.has(capa);
      label.append(check,nombre);
      $('checks').append(label);
      for (const grupo of grupos) grupo.style.display=check.checked ? '' : 'none';
      check.onchange=()=>{
        if (check.checked) ocultas.delete(capa); else ocultas.add(capa);
        for (const grupo of grupos) grupo.style.display=check.checked ? '' : 'none';
        actualizar();
      };
    }
  }
  function preparar(svg) {
    const vista=$('vista').value;
    svg.setAttribute('aria-label',coche.numero+' · '+nombres[vista]);
    zonas=proyectar(svg,vista,coche,catalogo);
    controlesCapas(svg,listar);
    for (const z of zonas) {
      const m=z.item;
      z.node.onclick=()=>{ if (!arrastre) seleccionar(m.id); };
      z.boton=boton(m.codigo+' · '+catalogo.objetos.get(m.objeto).nombre,()=>seleccionar(m.id,true),false);
    }
    listar();
  }

  function listar() {
    $('lista').replaceChildren();
    for (const z of zonas) {
      const visible=!ocultas.has(z.capa);
      z.node.style.display=visible ? '' : 'none';
      if (visible) $('lista').append(z.boton);
      else if (seleccion===z.item.id) seleccion=null;
    }
    if (!zonas.some(z=>z.item.id===seleccion)) seleccion=null;
    seleccionar(seleccion);
  }

  function mostrarLamina(n) {
    $('original').hidden=false;
    const img=new Image();
    img.alt=titulos[n-1];
    img.onerror=()=>{if (img.isConnected) error();};
    img.src='planos/laminas/'+n+'.webp';
    papel.append(img);
    $('original').href=pdf+'#page='+n;
    $('original').textContent='PDF original ↗';
    $('anterior').disabled=n===1;
    $('siguiente').disabled=n===17;
    $('ficha').replaceChildren(texto('small',`A3 · ${n} de 17`),texto('h2',img.alt));
    function enlace(modelo, vista, rotulo) {
      $('ficha').append(boton(rotulo,()=>{
        const series=modelo.series.split('-').map(Number);
        const u=[unidad,...catalogo.unidades.values()].find(u=>series.includes(u.serie) &&
          u.coches.some(p=>catalogo.coches.get(p.id).modelo===modelo.code));
        $('unidad').value=u.id;
        a3=false;
        completa=false;
        elegirUnidad(coche.modelo===modelo.code ? coche.numero : modelo.car_type+({M:1,N:2,R:5}[modelo.car_type]),vista);
      }));
    }
    if (n>=2 && n<=13) {
      enlace(modelos[Math.floor((n-2)/2)],n%2 ? 'planta_cubierta':'alzado_izquierdo','Abrir plano interactivo');
    } else {
      for (const modelo of modelos) {
        if ((n===14 && modelo.is_600) || (n===15 && !modelo.is_600)) continue;
        const vista=n===1 ? 'alzado_izquierdo' : n===17 ? 'vista_testero_seccion' : 'planta_bajo_bastidor';
        enlace(modelo,vista,modelo.car_type+' · UT '+modelo.series);
      }
    }
    titulos.forEach((t,i)=>$('lista').append(boton((i+1)+' · '+t,()=>pagina(i+1),n===i+1)));
    $('lista').scrollTop=(n-1)*47;
  }
  function pagina(n) { $('lamina').value=n; render(); }
  async function leerSVG(ruta) {
    const xml=await (await obtener(raiz+'SVG/'+ruta+'.svg')).text();
    const svg=new DOMParser().parseFromString(xml,'image/svg+xml').documentElement;
    if (svg.localName!=='svg' || svg.querySelector('script,foreignObject')) throw Error(ruta);
    return svg;
  }
  async function unidadPlana(actual) {
    const vista=$('vista').value, lateral=vista.startsWith('alzado'), derecha=vista==='alzado_derecho';
    const ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg');
    const largo=unidad.longitud;
    svg.setAttribute('viewBox',lateral ? '-1000 -4700 '+(largo+2000)+' 5000' : '-1000 -1900 '+(largo+2000)+' 3800');
    svg.setAttribute('aria-label','UT '+unidad.serie+' · '+nombres[vista]);
    const cache=new Map();
    const accesos=[];
    const dibujos=await Promise.all(unidad.coches.map(async (p,i)=>{
      const c=catalogo.coches.get(p.id), modelo=datos.cars[c.modelo];
      const opuesta=derecha ? 'alzado_izquierdo':'alzado_derecho';
      const local=lateral && p.sentido===-1 ? opuesta : vista;
      const ruta=acabado+'/'+modelo.folder+'/'+local;
      if(!cache.has(ruta)) cache.set(ruta,leerSVG(ruta));
      const original=await cache.get(ruta);
      const grupo=document.createElementNS(ns,'g');
      const inicio=p.origenX-(p.sentido<0?c.longitud:0);
      const x=lateral ? (derecha ? largo-inicio-c.longitud : inicio) : p.origenX;
      grupo.setAttribute('transform','translate('+x+' 0)'+(!lateral && p.sentido<0?' rotate(180)':''));
      for(const capa of original.querySelectorAll('g[id]')) {
        const copia=capa.cloneNode(true);
        copia.dataset.capa=copia.id;
        copia.removeAttribute('id');
        grupo.append(copia);
      }
      const hit=document.createElementNS(ns,'rect');
      hit.setAttribute('width',c.longitud);
      hit.setAttribute('y',lateral?-4500:-1500);
      hit.setAttribute('height',lateral?4500:3000);
      hit.dataset.component=c.id;
      hit.append(textoSVG(c.numero));
      grupo.append(hit);
      accesos[i]=()=>aislar(c.numero,local);
      grupo.onclick=()=>{if(!arrastre) accesos[i]();};
      return grupo;
    }));
    function textoSVG(nombre) {
      const t=document.createElementNS(ns,'title');
      t.textContent=nombre;
      return t;
    }
    if (actual!==turno) return;
    svg.append(...dibujos);
    controlesCapas(svg,()=>{});
    papel.append(svg);
    $('ficha').append(texto('small','UT '+unidad.serie+' · Unidad completa'),texto('h2',nombres[vista]),
      texto('p',formato(largo)+' mm · '+unidad.coches.length+' coches'));
    for (const [i,p] of unidad.coches.entries()) {
      const n=catalogo.coches.get(p.id).numero;
      $('lista').append(boton(n+' · Semiunidad '+p.semiunidad,accesos[i]));
    }
  }
  function aislar(numero,vista) {
    completa=false;
    elegirUnidad(numero,vista);
  }
  function elegir3D(id) {
    const m=catalogo.montajes.get(id);
    if (completa && id) {
      completa=false;
      elegirUnidad(catalogo.coches.get(m?.coche ?? id).numero);
      return;
    }
    seleccion=m?.id;
    escenaTren.enfocar(escenaTren.limites.has(seleccion)?seleccion:m?.padre);
    const panel=$('ficha');
    if (m) {
      ficha();
      if (m.objeto!=='tren-semipermanente' || m.lado!=='E1')
        panel.append(boton('Localizar en 2D',()=>abrirPlano(m)));
    } else {
      const titulo=completa ? 'Unidad completa' : 'Coche '+coche.numero;
      const longitud=completa ? unidad.longitud : coche.longitud;
      const semi=unidad.coches.find(p=>p.id===coche.id).semiunidad;
      panel.replaceChildren(texto('small','UT '+unidad.serie+(completa?' · '+unidad.coches.length+' coches':' · Semiunidad '+semi)),
        texto('h2',titulo),texto('p','Longitud · '+formato(longitud)+' mm'));
      if (completa) for(const s of unidad.semiunidades)
        panel.append(texto('p','Semiunidad '+s.numero+' · '+s.coches.join(' — ')));
    }
    for (const b of $('lista').children) b.setAttribute('aria-pressed',b.dataset.id===seleccion);
  }
  function abrirPlano(m) {
    tridimensional=false;
    if (completa) return elegirUnidad(coche.numero);
    if (m) {
      const vista={bajos:'planta_bajo_bastidor',cubierta:'planta_cubierta',
        caja:'alzado_'+m.lado,bogies:'alzado_izquierdo',
        uniones:m.objeto==='tren-semipermanente'?'vista_testero_seccion':'alzado_izquierdo'};
      $('vista').value=vista[m.zona];
      ocultas.clear();
      if (m.objeto==='tren-semipermanente' && m.lado==='E1') seleccion=null;
    }
    render();
  }
  async function verTren(actual) {
    $('camara').querySelector('[value="frente"]').textContent=completa?'Cabina M1':'Extremo E1';
    $('camara').querySelector('[value="final"]').textContent=completa?'Cabina M3':'Extremo E2';
    $('individual').setAttribute('aria-pressed',!completa);
    $('completa').setAttribute('aria-pressed',completa);
    $('lienzo').textContent='Cargando modelo…';
    try {
      const {abrirEscena}=await import('./escena.mjs');
      if (turno!==actual) return;
      escenaTren=abrirEscena({datos,catalogo,unidad,aislado:completa?null:coche.id,elegir:elegir3D});
      const ids=completa ? unidad.coches.map(p=>p.id) :
        [...escenaTren.limites.keys()].filter(id=>catalogo.montajes.has(id));
      for (const id of ids) {
        const m=catalogo.montajes.get(id);
        const titulo=m ? m.codigo+' · '+catalogo.objetos.get(m.objeto).nombre :
          catalogo.coches.get(id).numero+' · Semiunidad '+unidad.coches.find(p=>p.id===id).semiunidad;
        const b=boton(titulo,()=>elegir3D(id),false);
        b.dataset.id=id;
        $('lista').append(b);
      }
      elegir3D(completa ? null : seleccion);
    } catch (e) {
      if(turno!==actual) return;
      console.error(e);
      tridimensional=false;
      if (completa) elegirUnidad(coche.numero); else render();
      $('aviso').hidden=false;
      $('aviso').textContent='No se pudo abrir la vista 3D. Puedes seguir consultando los planos 2D.';
    }
  }
  function error() {
    $('aviso').hidden=false;
    $('aviso').textContent='No se pudo cargar el plano. Vuelve a elegir la vista o recarga la página.';
  }
  async function render() {
    const actual=++turno;
    document.body.classList.toggle('a3',a3);
    escenaTren?.cerrar();
    escenaTren=null;
    $('visor-plano').hidden=tridimensional;
    $('visor-tren').hidden=!tridimensional;
    $('alcance').hidden=a3;
    $('solo2d').setAttribute('aria-pressed',!completa);
    $('unidad2d').setAttribute('aria-pressed',completa);
    $('trenes').setAttribute('aria-pressed',tridimensional);
    $('dibujos').setAttribute('aria-pressed',!a3 && !tridimensional);
    for(const b of $('semis').querySelectorAll('button'))
      b.setAttribute('aria-pressed',!completa && b.textContent===coche.numero);
    $('dossier').setAttribute('aria-pressed',a3);
    $('tren').hidden=$('vistas').hidden=$('capas').hidden=a3;
    $('paginas').hidden=!a3;
    $('aviso').hidden=true;
    for (const e of [papel,$('ficha'),$('lista')]) e.replaceChildren();
    ampliar(1);
    if (tridimensional) return verTren(actual);
    if (a3) return mostrarLamina(Number($('lamina').value));
    $('color').setAttribute('aria-pressed',acabado==='livery_color');
    $('linea').setAttribute('aria-pressed',acabado==='cad_line');
    $('original').hidden=!a3 && completa;
    if(completa) {
      try { await unidadPlana(actual); } catch(e) { if(actual===turno) error(); }
      return;
    }
    const ruta=acabado+'/'+datos.cars[coche.modelo].folder+'/'+$('vista').value;
    $('original').href=raiz+'PNG_Blueprints_3D/'+ruta+'.png';
    $('original').textContent='PNG original ↗';
    try {
      const svg=await leerSVG(ruta);
      if (actual!==turno) return;
      preparar(svg);
      papel.append(svg);
    } catch (e) { if (actual===turno) { console.error(e); error(); } }
  }
  $('unidad').onchange=()=>elegirUnidad(coche.numero);
  $('vista').onchange=render;
  $('color').onclick=()=>{acabado='livery_color';render();};
  $('linea').onclick=()=>{acabado='cad_line';render();};
  $('dibujos').onclick=()=>{a3=false;abrirPlano(tridimensional ? catalogo.montajes.get(seleccion) : null);};
  $('dossier').onclick=()=>{tridimensional=false;a3=true;render();};
  $('trenes').onclick=()=>{tridimensional=true;a3=false;render();};
  $('solo2d').onclick=()=>aislar(coche.numero);
  $('unidad2d').onclick=()=>{completa=true;elegirUnidad(coche.numero);};
  $('individual').onclick=()=>aislar(coche.numero);
  $('completa').onclick=()=>{completa=true;seleccion=null;render();};
  $('encuadrar').onclick=()=>{if(escenaTren) elegir3D(null);};
  $('lamina').onchange=render;
  $('anterior').onclick=()=>pagina(Number($('lamina').value)-1);
  $('siguiente').onclick=()=>pagina(Number($('lamina').value)+1);
  $('controles').hidden=false;
  elegirUnidad('M1');
}
iniciar().catch(e=>{
  console.error(e);
  $('aviso').textContent='No se pudieron cargar las cotas y las fichas del catálogo.';
});
