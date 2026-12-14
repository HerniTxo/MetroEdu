import {leerContenido} from '../datos/contenidos.mjs';
import { movimiento } from './movimiento.mjs';
import { compartir } from './navegacion.mjs';
import { crearCatalogo } from './catalogo.mjs';
import { capas, proyectar } from './proyeccion.mjs';
import { marcarAlzado } from './marcas.mjs';
import { pintarPMR } from './senal-pmr.mjs';
import { configurarBusquedaTermicos } from './buscar-termicos.mjs';

const $ = id => document.getElementById(id);
const consulta = new URL(import.meta.url).search;
const raiz = './Planos_3D_coches/';
const pdf = raiz+'Planos_Tecnicos_Trenes_Metro_Bilbao_A3.pdf';
const nombres = {
  interior_planta_suelo:'Interior · Planta',
  interior_alzado_pared_izq:'Interior · Pared izquierda',
  interior_alzado_pared_der:'Interior · Pared derecha',
  interior_secciones_transversales:'Interior · Secciones',
  alzado_izquierdo:'Alzado izquierdo', alzado_derecho:'Alzado derecho',
  planta_cubierta:'Cubierta', planta_bajo_bastidor:'Bajo bastidor',
  vista_frontal_cabina:'Frontal de cabina', vista_testero_seccion:'Testero y sección'
};
const marco = $('marco'), papel = $('papel');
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

const animacion=movimiento();
let escala = 1, visible=1;
function ampliar(valor, cx=marco.clientWidth/2, cy=marco.clientHeight/2, animar=true) {
  const nueva = Math.max(1,Math.min(16,valor));
  const desde=visible, x=marco.scrollLeft+cx,y=marco.scrollTop+cy;
  function aplicar(k){
    visible=desde+(nueva-desde)*k;
    papel.style.width=papel.style.height=visible*100+'%';
    marco.scrollTo(x*visible/desde-cx,y*visible/desde-cy);
  }
  if (animar) animacion.iniciar(aplicar);
  else { animacion.cancelar(); aplicar(1); }
  escala = nueva;
  $('ajustar').dataset.zoom = Math.round(100*escala)+' %';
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
  if (arrastre) {
    animacion.cancelar();
    escala=visible;
    $('ajustar').dataset.zoom=Math.round(100*escala)+' %';
    $('menos').disabled=escala<=1;
    $('mas').disabled=escala>=16;
    marco.scrollTo(inicio.left+dx,inicio.top+dy);
  }
};
marco.onpointerup = marco.onpointercancel = ()=>{ inicio=null; };
let toque=null, multitoque=false, ultimoTapMarco=0, ultimoTapPosMarco=null;
function dobleToqueMarco(clientX, clientY) {
  if (escala>1.05) ampliar(1);
  else {
    const box=marco.getBoundingClientRect();
    ampliar(2.5,clientX-box.left,clientY-box.top);
  }
}
marco.ondblclick = e=>{
  if (arrastre || performance.now()-ultimoTapMarco<=400 || e.target.closest('[data-component]')) return;
  dobleToqueMarco(e.clientX,e.clientY);
};
function medidaToque(a,b) {
  const box=marco.getBoundingClientRect();
  return {
    mx:(a.clientX+b.clientX)/2-box.left,
    my:(a.clientY+b.clientY)/2-box.top,
    dist:Math.max(1,Math.hypot(b.clientX-a.clientX,b.clientY-a.clientY))
  };
}
marco.addEventListener('touchstart',e=>{
  arrastre=false;
  if(e.touches.length>=2){
    e.preventDefault();
    multitoque=true;
    arrastre=true;
    toque={tipo:2,...medidaToque(e.touches[0],e.touches[1])};
  }else if(e.touches.length===1 && !multitoque){
    const t=e.touches[0];
    toque={tipo:1,x:t.clientX,y:t.clientY,inicioX:t.clientX,inicioY:t.clientY};
  }
},{passive:false});
marco.addEventListener('touchmove',e=>{
  e.preventDefault();
  if(e.touches.length===2){
    arrastre=true;
    const m=medidaToque(e.touches[0],e.touches[1]);
    if(!toque || toque.tipo!==2){toque={tipo:2,...m};return;}
    ampliar(visible*(m.dist/toque.dist),toque.mx,toque.my,false);
    marco.scrollBy(toque.mx-m.mx,toque.my-m.my);
    toque={tipo:2,...m};
  }else if(e.touches.length===1 && !multitoque && toque?.tipo===1 && escala>1){
    const t=e.touches[0];
    if(!arrastre && Math.hypot(t.clientX-toque.inicioX,t.clientY-toque.inicioY)<5) return;
    arrastre=true;
    animacion.cancelar();
    escala=visible;
    marco.scrollBy(toque.x-t.clientX,toque.y-t.clientY);
    toque.x=t.clientX; toque.y=t.clientY;
  }
},{passive:false});
const finToque=e=>{
  if(e.type==='touchend' && e.touches.length===0 && !multitoque && toque?.tipo===1 && !arrastre && !e.target.closest('[data-component]')){
    const t=e.changedTouches[0], ahora=performance.now();
    if(ultimoTapPosMarco && ahora-ultimoTapMarco<320 && Math.hypot(t.clientX-ultimoTapPosMarco.x,t.clientY-ultimoTapPosMarco.y)<36){
      ultimoTapMarco=0; ultimoTapPosMarco=null;
      dobleToqueMarco(t.clientX,t.clientY);
    }else{
      ultimoTapMarco=ahora; ultimoTapPosMarco={x:t.clientX,y:t.clientY};
    }
  }
  if(e.touches.length===0){
    multitoque=false;
    toque=null;
    setTimeout(()=>{arrastre=false;},0);
  }else if(e.touches.length===2) toque={tipo:2,...medidaToque(e.touches[0],e.touches[1])};
  else toque=null;
};
marco.addEventListener('touchend',finToque,{passive:false});
marco.addEventListener('touchcancel',finToque,{passive:false});

async function iniciar() {
  const [datos,fichas] = await Promise.all([leerContenido('trenes'),leerContenido('biblioteca')]);
  const catalogo = crearCatalogo(datos,fichas);
  const modelos = Object.values(datos.cars);
  const titulos = ['Resumen y comparativa',...modelos.flatMap(m=>[
    m.car_type+' · UT '+m.series+' · Alzados',m.car_type+' · UT '+m.series+' · Plantas y secciones'
  ]),'Bajos y paneles · UT 500 y 550','Bajos y paneles · UT 600','Tres tipos de bogie','Enganches y sección maestra'];
  titulos.push('Interior · Resumen',...modelos.flatMap(m=>['Planta','Paredes y secciones'].map(t=>
    'Interior · '+m.car_type+' · UT '+m.series+' · '+t)),
    'Interior · Composiciones','Interior · Pupitres y armarios','Interior · Ventanas extremas');
  titulos.forEach((t,i)=>$('lamina').add(new Option((i+1)+' · '+t,i+1)));
  for (const u of catalogo.unidades.values())
    $('unidad').add(new Option(`UT ${u.serie} · ${u.coches.length} coches`,u.id));
  let unidad, coche, acabado='livery_color', seleccion, zonas=[], a3=false, turno=0;
  const ocultas = new Set();
  function acotarPlano(){
    const svg=papel.querySelector('svg');
    if(!svg) return;
    svg.querySelector('.acotacion')?.remove();
    if(!$('cotas').checked || tridimensional || a3 || !svg.isConnected) return;
    const capa=document.createElementNS(svg.namespaceURI,'g');
    capa.classList.add('acotacion');
    svg.append(capa);
    const unidadPx=1/svg.getScreenCTM().a;
    const vista=$('vista').value;
    const seccion=vista==='interior_secciones_transversales';
    const extremo=seccion || vista.startsWith('vista_'), planta=vista.includes('planta');
    const g=datos.shared_geometry;
    const m=catalogo.montajes.get(seleccion);
    const rect=svg.querySelector('.activo')?.getBBox();
    const ancho=extremo?g.car_width:completa?unidad.longitud:coche.longitud;
    const centro=seccion?-1900:extremo?0:ancho/2;
    function cota(x,y,l,vertical=false){
      if(!l) return;
      const grupo=document.createElementNS(svg.namespaceURI,'g');
      grupo.setAttribute('transform','translate('+x+' '+y+') rotate('+(vertical?-90:0)+')');
      const linea=document.createElementNS(svg.namespaceURI,'path');
      const t=5*unidadPx;
      linea.setAttribute('d','M'+(-l/2)+' 0h'+l+' M'+(-l/2)+' '+(-t)+'v'+2*t+' M'+(l/2)+' '+(-t)+'v'+2*t);
      const rotulo=document.createElementNS(svg.namespaceURI,'text');
      rotulo.setAttribute('y',-7*unidadPx);
      rotulo.setAttribute('font-size',13*unidadPx);
      rotulo.setAttribute('text-anchor','middle');
      rotulo.textContent=l.toLocaleString('es-ES')+' mm';
      grupo.append(linea,rotulo);
      capa.append(grupo);
    }
    if(!m || !rect){
      cota(centro,planta?-1520:-4110,ancho);
      if(!completa && !extremo && ancho/unidadPx>420)
        cota(-240,planta?0:-g.floor_height_z/2,planta?g.car_width:g.floor_height_z,true);
      return;
    }
    const medida=eje=>Array.isArray(eje)?eje[1]-eje[0]:null;
    const pos=m.posicion;
    const largo=medida(extremo?pos?.y:pos?.x);
    const alto=medida(planta?pos?.y:pos?.z);
    if(largo) cota(rect.x+rect.width/2,rect.y-8*unidadPx,largo);
    if(alto) cota(rect.x-10*unidadPx,rect.y+rect.height/2,alto,true);
    if(m.objeto==='tren-eje') cota(rect.x+rect.width/2,-g.wheel_diameter_new,g.wheel_diameter_new);
  }
  $('cotas').addEventListener('change',acotarPlano);
  new ResizeObserver(acotarPlano).observe(papel);
  let tridimensional=false, completa=false, escenaTren, referencia;
  let cuadroPendiente;
  const armariosAbiertos=new Set();

  async function verCuadroBT(armario, destino){
    const actual=turno, contexto=unidad.id, vista=tridimensional?'3d':'2d';
    const {mostrarCuadroBT}=await import('./cuadro-bt.mjs'+consulta);
    if(turno===actual){
      mostrarCuadroBT(catalogo,armario,contexto,vista,destino);
    }
  }

  function actualizar(m){
    for(const vista of ['2d','3d']){
      const parrafo=$('funcion'+vista);
      parrafo.textContent=m && vista===(tridimensional?'3d':'2d')?catalogo.objetos.get(m.objeto).funcion:'';
      parrafo.hidden=!parrafo.textContent;
    }
    $('seleccion2d').textContent=$('seleccion3d').textContent='';
    $('detalle').replaceChildren();
    $('detalle').hidden=!m;
    if(m) $('seleccion'+(tridimensional?'3d':'2d')).textContent=catalogo.objetos.get(m.objeto).nombre+' · '+m.codigo;
  }
  function localizar(m,modo3d=false,preferida=unidad){
    const c=catalogo.coches.get(m.coche);
    const u=[preferida,...catalogo.unidades.values()].find(u=>u?.coches.some(p=>p.id===c.id));
    $('unidad').value=u.id;
    a3=completa=false;
    tridimensional=modo3d;
    let ref=m;
    while(!ref.posicion && ref.padre && !ref.id.endsWith('-panel')) ref=catalogo.montajes.get(ref.padre);
    if(ref.posicion?.referencia) ref=catalogo.montajes.get(ref.posicion.referencia);
    if(!modo3d && ref.objeto==='tren-semipermanente' && ref.lado==='E1') ref=catalogo.montajes.get(c.id+'-fuelle-e1');
    if(modo3d && !ref.posicion && ref.padre) ref=catalogo.montajes.get(ref.padre);
    ocultas.clear();
    const carga=elegirUnidad(c.numero,vistaMontaje(ref),ref.id);
    if(ref!==m) {
      referencia={id:ref.id,original:m};
      $('aviso').hidden=false;
      $('aviso').textContent=catalogo.objetos.get(m.objeto).nombre+' · '+m.codigo+' · Sin proyección individual. Se muestra su referencia '+ref.codigo+'.';
    }
    if(modo3d) revelarVisor3D(carga);
    else $(ref===m?'tren':'aviso').scrollIntoView({behavior:'smooth'});
  }
  async function revelarVisor3D(carga){
    const actual=turno;
    await carga;
    if(actual===turno && escenaTren){
      $('lienzo').closest('.superficie-visor').scrollIntoView({block:'center',behavior:'smooth'});
    }
  }
  function elegirUnidad(numero, vistaSolicitada, destino=null,orientacion=null) {
    referencia=null;
    unidad = catalogo.unidades.get($('unidad').value);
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
    for (const {view} of [...datos.png_calibration[coche.modelo],...(completa?[]:coche.interior.vistas)]) {
      if (completa && view.startsWith('vista_')) continue;
      $('vista').add(new Option(nombres[view],view,false,view===vista));
    }
    seleccion=destino;
    return render(orientacion);
  }

  function ficha() {
    const panel = $('ficha');
    const semi = unidad.coches.find(p=>p.id===coche.id).semiunidad;
    panel.replaceChildren(texto('small',`UT ${coche.serie} · ${coche.numero} · Semiunidad ${semi}`));
    const m = catalogo.montajes.get(seleccion);
    if(referencia && referencia.id!==seleccion) referencia=null;
    const solicitado=referencia?.original ?? m;
    actualizar(solicitado,tridimensional);
    if(referencia) $('seleccion'+(tridimensional?'3d':'2d')).textContent+=' · Referencia visual '+m.codigo;
    if (!m) {
      $('seleccion2d').textContent='Coche '+coche.numero+' · UT '+coche.serie;
      panel.append(texto('h2',nombres[$('vista').value]));
      return;
    }
    panel.append(texto('h2',catalogo.objetos.get(solicitado.objeto).nombre),texto('small',solicitado.codigo));
    $('detalle').append(compartir(solicitado,tridimensional?'3d':'2d',unidad.id));
    if(m.armarioModular && tridimensional && !completa){
      const abierto=armariosAbiertos.has(m.id);
      const puerta=boton(abierto?'Cerrar armario':'Abrir armario',()=>{
        if(!abierto && !m.cuadroBT){
          escenaTren.recorrerArmario(m.id,()=>{
            armariosAbiertos.add(m.id);
            ficha();
            $('abrir-bt-3d').focus({preventScroll:true});
          });
          return;
        }
        if(abierto) escenaTren.cancelarRecorrido();
        if(abierto) armariosAbiertos.delete(m.id);
        else armariosAbiertos.add(m.id);
        escenaTren.abrirArmario(m.id,!abierto);
        if(!abierto){
          descubrir(m,false);
          escenaTren.enfocar(m.id,true);
        }
        ficha();
        $('abrir-bt-3d').focus({preventScroll:true});
      },abierto);
      puerta.id='abrir-bt-3d';
      panel.append(puerta);
    }
    if(m.cuadroBT){
      panel.append(boton('Ver interior del armario',()=>verCuadroBT(m)));
      if(!tridimensional && cuadroPendiente?.armario===m.id){
        const {destino}=cuadroPendiente;
        cuadroPendiente=null;
        verCuadroBT(m,destino);
      }
    }
    if (!tridimensional && !m.interior && m.posicion && !m.posicion.referencia) panel.append(boton('Ver pieza en 3D',async()=>{
      const dialogo=$('pieza');
      const escena=dialogo.querySelector('.escena');
      $('nombre-pieza').textContent=catalogo.objetos.get(m.objeto).nombre+' · '+m.codigo;
      escena.textContent='Cargando modelo…';
      $('rotar').hidden=true;
      dialogo.showModal();
      try {
        const { mostrarPieza }=await import('./preview.mjs'+consulta);
        if (!dialogo.open || escena.querySelector('canvas')) return;
        $('rotar').hidden=false;
        mostrarPieza(dialogo,datos,catalogo,m);
      } catch {
        $('rotar').hidden=true;
        escena.textContent='Vista 3D no disponible. El plano 2D sigue accesible.';
      }
    }));
    if (!tridimensional) panel.append(boton('Quitar selección',()=>seleccionar(null)));
  }

  function acercarPlano(nodo,aumentar=true){
    const elemento=nodo.getBoundingClientRect(), marcoRect=marco.getBoundingClientRect();
    const desde=visible;
    const final=aumentar?Math.max(escala,Math.min(16,.65*desde*Math.min(
      marco.clientWidth/Math.max(1,elemento.width),marco.clientHeight/Math.max(1,elemento.height)))):escala;
    const x=marco.scrollLeft,y=marco.scrollTop;
    const centroX=x+elemento.left-marcoRect.left+elemento.width/2;
    const centroY=y+elemento.top-marcoRect.top+elemento.height/2;
    escala=final;
    $('ajustar').dataset.zoom=Math.round(final*100)+' %';
    $('menos').disabled=final===1;
    $('mas').disabled=final===16;
    animacion.iniciar(k=>{
      visible=desde+(final-desde)*k;
      papel.style.width=papel.style.height=visible*100+'%';
      marco.scrollTo(x+k*(centroX*final/desde-marco.clientWidth/2-x),
        y+k*(centroY*final/desde-marco.clientHeight/2-y));
    },450);
  }

  function seleccionar(id, enfocar=false) {
    seleccion=id;
    $('limpiar-marco').hidden=!id;
    for (const z of zonas) {
      const activa = z.item.id===id;
      z.node.classList.toggle('activo',activa);
      z.boton.setAttribute('aria-pressed',activa);
      if (activa && enfocar && visible>1) acercarPlano(z.node,false);
    }
    const zona=zonas.find(z=>z.item.id===id);
    $('aproximar-plano').hidden=!zona;
    $('aproximar-plano').onclick=zona?()=>acercarPlano(zona.node):null;
    ficha();
    acotarPlano();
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
    if(vista.startsWith('interior_alzado_pared_')){
      // Los SVG de origen siguen el sentido exterior de cada costado.
      for(const capa of svg.querySelectorAll(':scope > g[id]')){
        capa.setAttribute('transform',`translate(${coche.longitud} 0) scale(-1 1)`);
      }
      for(const {node} of zonas){
        const x=Number(node.getAttribute('x')), ancho=Number(node.getAttribute('width'));
        node.setAttribute('x',coche.longitud-x-ancho);
      }
    }
    marcarAlzado(svg,vista,unidad,coche,true);
    controlesCapas(svg,listar);
    for (const z of zonas) {
      const m=z.item;
      z.node.onclick=()=>{ if (!arrastre) seleccionar(m.id); };
      z.node.ondblclick=()=>{if(!arrastre) acercarPlano(z.node);};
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
    const interior=n>17, paginaPdf=interior?n-17:n;
    img.src='planos/laminas/'+(interior?'interior-'+paginaPdf:n)+'.webp';
    papel.append(img);
    $('original').href=(interior?correcciones+'Planos_Interiores_Trenes_Metro_Bilbao_A3.pdf':pdf)+'#page='+paginaPdf;
    $('original').textContent='PDF original ↗';
    $('anterior').disabled=n===1;
    $('siguiente').disabled=n===titulos.length;
    $('ficha').replaceChildren(texto('small',`A3 · ${interior?'Interior':'Exterior'} · ${paginaPdf} de ${interior?16:17}`),texto('h2',img.alt));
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
    if(interior){
      if(paginaPdf>=2 && paginaPdf<=13){
        const modelo=modelos[Math.floor((paginaPdf-2)/2)];
        for(const v of paginaPdf%2?['interior_alzado_pared_izq','interior_alzado_pared_der','interior_secciones_transversales']:['interior_planta_suelo'])
          enlace(modelo,v,nombres[v]);
      }else for(const modelo of modelos) enlace(modelo,paginaPdf===16?'alzado_izquierdo':'interior_planta_suelo',modelo.car_type+' · UT '+modelo.series);
    }else if (n>=2 && n<=13) {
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
  const correcciones='./Planos_Interiores_3D/';
  async function fuenteSVG(base,ruta) {
    const xml=await (await obtener(base+(ruta.includes('/interior_')?'SVG_Interior/':'SVG/')+ruta+'.svg')).text();
    const svg=new DOMParser().parseFromString(xml,'image/svg+xml').documentElement;
    if (svg.localName!=='svg' || svg.querySelector('script,foreignObject')) throw Error(ruta);
    return svg;
  }
  async function leerSVG(ruta,c=coche) {
    if(ruta.includes('/interior_')){
      const svg=await fuenteSVG(correcciones,ruta);
      if(c.interior.zonaPMR){
        if(ruta.endsWith('/interior_planta_suelo')) pintarPMR(svg,c.interior.zonaPMR);
        svg.querySelector('#wall_door_equipment rect[x="4755"][width="90"][height="120"]')?.remove();
      }
      if(ruta.endsWith('/interior_planta_suelo') && c.letra==='M'){
        const cabina=svg.querySelector('#cabinets_cab');
        cabina?.querySelectorAll('path[d^="M 1870,1300 A"],path[d^="M 2520,-350 A"],polygon[points^="1276,566"],polygon[points^="1835,204"],line[x1="1120"][y1="1300"],line[x1="2520"][y1="-350"]').forEach(n=>n.remove());
        cabina?.querySelectorAll('rect[transform^="rotate(-78"]').forEach(n=>n.removeAttribute('transform'));
      }
      return svg;
    }
    const lateral=ruta.includes('/alzado_');
    const [svg,nuevo]=await Promise.all([fuenteSVG(raiz,ruta),lateral?fuenteSVG(correcciones,ruta):null]);
    if(c.letra==='M'){
      const capa=svg.querySelector('#bogies_couplers');
      const geometria=ruta.endsWith('alzado_izquierdo')?['-260,-840,260,120','-590,-895,330,230']:
        ruta.endsWith('alzado_derecho')?[c.longitud+',-840,260,120',(c.longitud+260)+',-895,330,230']:
        ruta.endsWith('vista_frontal_cabina')?['-220,-895,440,230']:['-590,-210,590,420'];
      for(const rect of capa?.querySelectorAll('rect')??[]){
        if(geometria.includes(['x','y','width','height'].map(k=>rect.getAttribute(k)).join(','))) rect.remove();
      }
    }
    if(!lateral) return svg;
    // Los alzados nuevos simplifican los bogies y omiten los bajos.
    const selector='#windows_doors rect[height="1080"]';
    const cristales=nuevo.querySelectorAll(selector);
    if(!cristales.length) throw Error(ruta);
    svg.querySelectorAll(selector).forEach(n=>n.remove());
    svg.querySelector('#windows_doors').append(...cristales);
    const lado=ruta.endsWith('_derecho')?'derecho':'izquierdo';
    const eje=x=>lado==='derecho'?c.longitud-x:x;
    for(const id of c.zonas.paredes){
      const m=catalogo.montajes.get(id);
      if(!m.hoja || m.lado!==lado) continue;
      const boton=svg.querySelector('#details circle[cx="'+eje(m.simboloAlzado.x)+'"][cy="-'+m.exterior.z+'"]');
      boton.setAttribute('cx',eje(m.posicion.x));
      if(ruta.startsWith('livery_color')) boton.setAttribute('fill','#16c963');
    }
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
      if(!cache.has(ruta)) cache.set(ruta,leerSVG(ruta,c));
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
      if(lateral) marcarAlzado(grupo,local,unidad,c,false);
      accesos[i]=()=>aislar(c.numero,local);
      let clicPendiente;
      grupo.onclick=e=>{
        if(arrastre || e.detail>1) return;
        clicPendiente=setTimeout(()=>{if(actual===turno) accesos[i]();},300);
      };
      grupo.ondblclick=()=>{
        clearTimeout(clicPendiente);
        if(arrastre) return;
        svg.querySelector('[data-component].activo')?.classList.remove('activo');
        hit.classList.add('activo');
        $('limpiar-marco').hidden=false;
        $('aproximar-plano').hidden=false;
        $('aproximar-plano').onclick=()=>acercarPlano(hit);
        acercarPlano(hit);
      };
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
    acotarPlano();
    $('ficha').append(texto('small','UT '+unidad.serie+' · Unidad completa'),texto('h2',nombres[vista]),
      texto('p',unidad.coches.length+' coches'));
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
    const anterior=seleccion;
    const m=catalogo.montajes.get(id);
    const elegido=completa && id ? catalogo.coches.get(m?.coche ?? id) : null;
    seleccion=elegido?.id ?? m?.id;
    $('limpiar-lienzo').hidden=!seleccion;
    if(!seleccion && armariosAbiertos.delete(anterior)) escenaTren.abrirArmario(anterior,false);
    if(!completa && m?.interior && seleccion!==anterior && !$('envolvente').hidden){
      const techo=$('envolvente').querySelector('[data-parte="techo"]');
      techo.checked=false;
      techo.onchange();
    }
    if (!m) actualizar(null);
    const destino=escenaTren.limites.has(seleccion)?seleccion:m?.padre;
    escenaTren.marcar(destino);
    $('aproximar').hidden=!destino;
    $('aproximar').onclick=()=>{
      const interior=!completa && m?.modelo3d && (!m.hoja || !$('envolvente').querySelector('[data-parte="techo"]').checked);
      if(interior) descubrir(m,false);
      escenaTren.enfocar(destino,interior);
    };
    const panel=$('ficha');
    if(elegido){
      actualizar(null);
      $('seleccion3d').textContent='Coche '+elegido.numero+' · UT '+unidad.serie;
      panel.replaceChildren(texto('h2','Coche '+elegido.numero),boton('Aislar coche',()=>aislar(elegido.numero)));
    } else if (m) {
      ficha();
      if (m.objeto!=='tren-semipermanente' || m.lado!=='E1')
        panel.append(boton('Localizar en 2D',()=>abrirPlano(m)));
    } else {
      const titulo=completa ? 'Unidad completa' : 'Coche '+coche.numero;
      $('seleccion3d').textContent=titulo+' · UT '+unidad.serie;
      const semi=unidad.coches.find(p=>p.id===coche.id).semiunidad;
      panel.replaceChildren(texto('small','UT '+unidad.serie+(completa?' · '+unidad.coches.length+' coches':' · Semiunidad '+semi)),
        texto('h2',titulo));
      if (completa) for(const s of unidad.semiunidades)
        panel.append(texto('p','Semiunidad '+s.numero+' · '+s.coches.join(' — ')));
    }
    for (const b of $('lista').children) b.setAttribute('aria-pressed',b.dataset.id===seleccion);
  }
  function vistaMontaje(m) {
    if(m.interior) return m.zona==='paredes'?'interior_alzado_pared_'+(m.lado==='izquierdo'?'izq':'der'):'interior_planta_suelo';
    return {bajos:'planta_bajo_bastidor',cubierta:'planta_cubierta',
      caja:'alzado_'+m.lado,bogies:'alzado_izquierdo',
      uniones:m.objeto==='tren-semipermanente'?'vista_testero_seccion':'alzado_izquierdo'}[m.zona];
  }
  function abrirPlano(m) {
    tridimensional=false;
    if (completa) return elegirUnidad(coche.numero);
    if (m) {
      $('vista').value=vistaMontaje(m);
      ocultas.clear();
      if (m.objeto==='tren-semipermanente' && m.lado==='E1') seleccion=null;
    }
    render();
  }
  function descubrir(m,quitarTecho=true){
    const opuesta=m.lado==='izquierdo'?'derecho':'izquierdo';
    const techo=$('envolvente').querySelector('[data-parte="techo"]');
    if(quitarTecho) techo.checked=false;
    if(m.zona==='paredes') $('envolvente').querySelector('[data-parte="'+opuesta+'"]').checked=false;
    techo.onchange();
  }
  function configurarEnvolvente(){
    const checks=[...$('envolvente').querySelectorAll('input')];
    const abrir=$('abrir-coche');
    function aplicar(){
      for(const check of checks) escenaTren.mostrar(check.dataset.parte,check.checked);
      for(const b of $('lista').querySelectorAll('[data-id]')) b.hidden=!escenaTren.visible(b.dataset.id);
      if(!escenaTren.visible(seleccion)) elegir3D(null);
      abrir.textContent=checks.every(c=>c.checked)?'Abrir coche':'Cerrar coche';
    }
    for(const check of checks){
      check.checked=true;
      check.onchange=aplicar;
    }
    abrir.onclick=()=>{
      const cerrar=checks.some(c=>!c.checked);
      for(const check of checks) check.checked=cerrar;
      aplicar();
    };
    $('ver-interior').onclick=()=>{
      checks.find(c=>c.dataset.parte==='techo').checked=false;
      aplicar();
      escenaTren.interior();
    };
    $('ver-cabina').hidden=coche.letra!=='M';
    $('ver-cabina').onclick=()=>{
      elegir3D(null);
      checks.find(c=>c.dataset.parte==='techo').checked=false;
      aplicar();
      escenaTren.cabina();
    };
    aplicar();
    const m=catalogo.montajes.get(seleccion);
    if(m?.interior) descubrir(m);
    $('envolvente').hidden=false;
  }
  async function verTren(actual,orientacion) {
    $('envolvente').hidden=true;
    $('camara').querySelector('[value="frente"]').textContent=completa?'Cabina M1':'Extremo E1';
    $('camara').querySelector('[value="final"]').textContent=completa?'Cabina M3':'Extremo E2';
    $('individual').setAttribute('aria-pressed',!completa);
    $('completa').setAttribute('aria-pressed',completa);
    $('lienzo').textContent='Cargando modelo…';
    try {
      const {abrirEscena}=await import('./escena.mjs'+consulta);
      if (turno!==actual) return;
      escenaTren=abrirEscena({datos,catalogo,unidad,aislado:completa?null:coche.id,elegir:elegir3D,acercar:()=>{if(!$('aproximar').hidden) $('aproximar').click();}});
      const ids=completa ? unidad.coches.map(p=>p.id) :
        [...escenaTren.limites.keys()].filter(id=>catalogo.montajes.has(id));
      for (const id of ids) {
        const m=catalogo.montajes.get(id);
        const titulo=m ? (m.padre && m.interior?catalogo.montajes.get(m.padre).codigo+' · ':'')+m.codigo+' · '+catalogo.objetos.get(m.objeto).nombre :
          catalogo.coches.get(id).numero+' · Semiunidad '+unidad.coches.find(p=>p.id===id).semiunidad;
        const b=boton(titulo,()=>elegir3D(id),false);
        b.dataset.id=id;
        $('lista').append(b);
      }
      elegir3D(completa ? null : seleccion);
      if(orientacion) escenaTren.orientar(orientacion);
      if(!completa) configurarEnvolvente();
      if(cuadroPendiente && cuadroPendiente.armario===seleccion){
        const {destino}=cuadroPendiente;
        const armario=catalogo.montajes.get(seleccion);
        cuadroPendiente=null;
        escenaTren.recorrerArmario(armario.id,()=>{
          if(turno!==actual) return;
          armariosAbiertos.add(armario.id);
          ficha();
          verCuadroBT(armario,destino);
        });
      }
    } catch (e) {
      if(turno!==actual) return;
      console.error(e);
      tridimensional=false;
      const m=catalogo.montajes.get(seleccion);
      if(m) localizar(m); else if (completa) elegirUnidad(coche.numero); else render();
      $('aviso').hidden=false;
      $('aviso').textContent='No se pudo abrir la vista 3D. Puedes seguir consultando los planos 2D.';
    }
  }
  function error() {
    $('aviso').hidden=false;
    $('aviso').textContent='No se pudo cargar el plano. Vuelve a elegir la vista o recarga la página.';
  }
  async function render(orientacion) {
    actualizar(null);
    const actual=++turno;
    document.body.classList.toggle('a3',a3);
    escenaTren?.cerrar();
    escenaTren=null;
    armariosAbiertos.clear();
    $('visor-plano').hidden=tridimensional;
    $('visor-tren').hidden=!tridimensional;
    $('alcance').hidden=a3;
    $('solo2d').setAttribute('aria-pressed',!completa);
    $('unidad2d').setAttribute('aria-pressed',completa);
    $('aproximar-plano').hidden=true;
    $('aproximar').hidden=true;
    $('limpiar-marco').hidden=$('limpiar-lienzo').hidden=true;
    zonas=[];
    for(const b of $('semis').querySelectorAll('button'))
      b.setAttribute('aria-pressed',!completa && b.textContent===coche.numero);
    $('dossier').setAttribute('aria-pressed',a3);
    $('tren').hidden=$('vistas').hidden=$('capas').hidden=a3;
    $('paginas').hidden=!a3;
    $('aviso').hidden=true;
    for (const e of [papel,$('ficha'),$('lista')]) e.replaceChildren();
    animacion.cancelar();
    visible=escala=1;
    papel.style.width=papel.style.height='100%';
    marco.scrollTo(0,0);
    $('ajustar').dataset.zoom='100 %';
    $('menos').disabled=true;
    $('mas').disabled=false;
    if (tridimensional) return verTren(actual,typeof orientacion==='string'?orientacion:null);
    if (a3) return mostrarLamina(Number($('lamina').value));
    $('color').setAttribute('aria-pressed',acabado==='livery_color');
    $('linea').setAttribute('aria-pressed',acabado==='cad_line');
    $('original').hidden=!a3 && completa;
    if(completa) {
      try { await unidadPlana(actual); } catch(e) { if(actual===turno) error(); }
      return;
    }
    const interior=$('vista').value.startsWith('interior_');
    const ruta=(interior && acabado==='livery_color'?'color_funcional':acabado)+'/'+
      (interior?coche.interior.carpeta:datos.cars[coche.modelo].folder)+'/'+$('vista').value;
    $('original').href=interior?correcciones+'PNG_Interiores_3D/'+ruta+'.png':(ruta.includes('/alzado_')?correcciones:raiz)+'PNG_Blueprints_3D/'+ruta+'.png';
    $('original').textContent='PNG original ↗';
    try {
      const svg=await leerSVG(ruta);
      if (actual!==turno) return;
      preparar(svg);
      papel.append(svg);
      acotarPlano();
    } catch (e) { if (actual===turno) { console.error(e); error(); } }
  }
  $('unidad').onchange=()=>elegirUnidad(coche.numero);
  $('vista').onchange=render;
  $('color').onclick=()=>{acabado='livery_color';render();};
  $('linea').onclick=()=>{acabado='cad_line';render();};
  $('dibujos').onclick=()=>{a3=false;abrirPlano(tridimensional ? catalogo.montajes.get(seleccion) : null);};
  $('dossier').onclick=()=>{tridimensional=false;a3=!a3;render();};
  $('trenes').onclick=()=>{
    const m=catalogo.montajes.get(seleccion);
    if(m?.interior && !m.modelo3d) seleccion=null;
    tridimensional=true;a3=false;render();
  };
  $('solo2d').onclick=()=>aislar(coche.numero);
  $('unidad2d').onclick=()=>{completa=true;elegirUnidad(coche.numero);};
  $('individual').onclick=()=>aislar(coche.numero);
  $('completa').onclick=()=>{completa=true;seleccion=null;render();};
  $('encuadrar').onclick=()=>{if(escenaTren) { elegir3D(null); escenaTren.enfocar(null); }};
  $('limpiar-lienzo').onclick=()=>{if(escenaTren) elegir3D(null);};
  $('limpiar-marco').onclick=()=>{
    papel.querySelector('[data-component].activo')?.classList.remove('activo');
    seleccionar(null);
  };
  $('lamina').onchange=render;
  $('anterior').onclick=()=>pagina(Number($('lamina').value)-1);
  $('siguiente').onclick=()=>pagina(Number($('lamina').value)+1);
  $('controles').hidden=false;
  configurarBusquedaTermicos(catalogo,{campo:$('buscar-termicos'),lista:$('resultados-termicos'),cuenta:$('cuenta-termicos')});
  const params=new URLSearchParams(location.search);
  const id=params.get('elemento'),modo=params.get('vista')==='3d';
  const preferida=catalogo.unidades.get(params.get('unidad'));
  if(catalogo.montajes.has(id)){
    let montaje=catalogo.montajes.get(id);
    if(montaje.objeto==='tren-eje') montaje=catalogo.montajes.get(montaje.padre);
    const cuadro=montaje.filas?montaje:catalogo.montajes.get(montaje.padre);
    if(cuadro?.filas){
      montaje=catalogo.montajes.get(cuadro.padre);
      cuadroPendiente={armario:montaje.id,destino:id};
    }
    localizar(montaje,Boolean(cuadro?.filas && !catalogo.montajes.get(id).filas) ||
      (modo && (!montaje.interior || montaje.modelo3d)),preferida);
  }
  else if(catalogo.coches.has(id)){
    const c=catalogo.coches.get(id);
    $('unidad').value=[preferida,...catalogo.unidades.values()].find(u=>u?.coches.some(p=>p.id===id)).id;
    tridimensional=modo;
    const carga=elegirUnidad(c.numero);
    if(modo) revelarVisor3D(carga);
  } else {
    tridimensional=modo && !id;
    elegirUnidad('M1');
    if(id){
      $('aviso').textContent='No se encontró el elemento «'+id+'».';
      $('aviso').hidden=false;
    }
  }
}
iniciar().catch(e=>{
  console.error(e);
  $('aviso').textContent='No se pudieron cargar las cotas y las fichas del catálogo.';
});
