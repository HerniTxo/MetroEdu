import {leerContenido} from '../datos/contenidos.mjs';
import { movimiento } from './movimiento.mjs';
import { compartir } from './navegacion.mjs';
import { crearCatalogo } from './catalogo.mjs';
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
  let unidad, coche, seleccion, a3=false, turno=0;
  const params=new URLSearchParams(location.search);
  const legado=params.get('vista')==='2d';
  const pedida=params.get('camara');
  const camaraInicial=[...$('camara').options].some(o=>o.value===pedida)?pedida:null;
  let completa=false, escenaTren, referencia;
  let cuadroPendiente;
  const armariosAbiertos=new Set();

  async function verCuadroBT(armario, destino){
    const actual=turno, contexto=unidad.id, vista='3d';
    const {mostrarCuadroBT}=await import('./cuadro-bt.mjs'+consulta);
    if(turno===actual){
      const tren=escenaTren;
      if($('armario-bt').open)return;
      tren?.suspender();
      const volver=()=>{if(tren&&tren===escenaTren)tren.reanudar();};
      try{mostrarCuadroBT(catalogo,armario,contexto,vista,destino,volver);}
      catch(e){volver();throw e;}
    }
  }

  function actualizar(m){
    const parrafo=$('funcion3d');
    parrafo.textContent=m?catalogo.objetos.get(m.objeto).funcion:'';
    parrafo.hidden=!parrafo.textContent;
    $('seleccion3d').textContent='';
    $('detalle').replaceChildren();
    $('detalle').hidden=!m;
    if(m) $('seleccion3d').textContent=catalogo.objetos.get(m.objeto).nombre+' · '+m.codigo;
  }
  function localizar(m,preferida,orientacion){
    const c=catalogo.coches.get(m.coche);
    const u=[preferida,...catalogo.unidades.values()].find(u=>u?.coches.some(p=>p.id===c.id));
    $('unidad').value=u.id;
    a3=completa=false;
    let ref=m.objeto==='tren-eje'?catalogo.montajes.get(m.padre):m;
    while(!ref.posicion && ref.padre && !ref.id.endsWith('-panel')) ref=catalogo.montajes.get(ref.padre);
    if(ref.posicion?.referencia) ref=catalogo.montajes.get(ref.posicion.referencia);
    if(!ref.posicion && ref.padre) ref=catalogo.montajes.get(ref.padre);
    if(legado&&!orientacion&&!cuadroPendiente){
      orientacion=ref.interior?'interior':({cubierta:'arriba',bajos:'abajo',bogies:'izquierdo'})[ref.zona]
        ?? (ref.lado==='E1'?'frente':ref.lado==='E2'?'final':ref.lado);
    }
    const carga=elegirUnidad(c.numero,ref.id,orientacion);
    if(ref!==m) {
      referencia={id:ref.id,original:m};
      $('aviso').hidden=false;
      $('aviso').textContent=catalogo.objetos.get(m.objeto).nombre+' · '+m.codigo+' · Sin proyección individual. Se muestra su referencia '+ref.codigo+'.';
    }
    revelarVisor3D(carga);
  }
  async function revelarVisor3D(carga){
    const actual=turno;
    await carga;
    if(actual===turno && escenaTren){
      $('lienzo').closest('.superficie-visor').scrollIntoView({block:'center',behavior:'smooth'});
    }
  }
  function elegirUnidad(numero,destino=null,orientacion=null) {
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
      },!completa && n===coche.numero));
      grupo.append(texto('span','Semiunidad '+semi.numero),fila);
      $('semis').append(grupo);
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
    actualizar(solicitado);
    if(referencia) $('seleccion3d').textContent+=' · Referencia visual '+m.codigo;
    if(!m)return;
    panel.append(texto('h2',catalogo.objetos.get(solicitado.objeto).nombre),texto('small',solicitado.codigo));
    $('detalle').append(compartir(solicitado,'3d',unidad.id));
    if(escenaTren && m.armarioModular && !completa){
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
    }
    if (escenaTren && !m.interior && m.posicion && !m.posicion.referencia && m.objeto!=='tren-scharfenberg') panel.append(boton('Aislar pieza',async()=>{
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
        const tren=escenaTren;
        tren?.suspender();
        const volver=()=>{
          if(tren&&tren===escenaTren)tren.reanudar();
        };
        try{mostrarPieza(dialogo,datos,catalogo,m,volver)}
        catch(error){volver();throw error}
      } catch {
        $('rotar').hidden=true;
        escena.textContent='Vista 3D no disponible. Cierra para volver al visor.';
      }
    }));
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
        const camaras={planta_cubierta:'arriba',planta_bajo_bastidor:'abajo',alzado_izquierdo:'izquierdo',
          interior_alzado_pared_izq:'pared-izquierdo',interior_alzado_pared_der:'pared-derecho',
          alzado_derecho:'derecho',vista_testero_seccion:'final',vista_frontal_cabina:'frente'};
        const numero=coche.modelo===modelo.code ? coche.numero : modelo.car_type+({M:1,N:2,R:5}[modelo.car_type]);
        elegirUnidad(numero,null,camaras[vista]??'interior');
      }));
    }
    if(interior){
      if(paginaPdf>=2 && paginaPdf<=13){
        const modelo=modelos[Math.floor((paginaPdf-2)/2)];
        for(const v of paginaPdf%2?['interior_alzado_pared_izq','interior_alzado_pared_der','interior_secciones_transversales']:['interior_planta_suelo'])
          enlace(modelo,v,nombres[v]);
      }else for(const modelo of modelos) enlace(modelo,paginaPdf===16?'alzado_izquierdo':'interior_planta_suelo',modelo.car_type+' · UT '+modelo.series);
    }else if (n>=2 && n<=13) {
      enlace(modelos[Math.floor((n-2)/2)],n%2 ? 'planta_cubierta':'alzado_izquierdo','Abrir tren en 3D');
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
  function aislar(numero) {
    completa=false;
    elegirUnidad(numero);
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
      if(!completa) configurarEnvolvente();
      if(orientacion?.startsWith('pared-')&&!completa){
        const opuesta=orientacion==='pared-izquierdo'?'derecho':'izquierdo';
        descubrir({zona:'paredes',lado:orientacion.slice(6)});
        escenaTren.orientar(opuesta);
      }else if(orientacion==='interior'&&!completa){
        if(seleccion&&!cuadroPendiente)escenaTren.enfocar(seleccion,true);
        else $('ver-interior').click();
      }
      else if(orientacion && [...$('camara').options].some(o=>o.value===orientacion)) escenaTren.orientar(orientacion);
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
      escenaTren?.cerrar();
      escenaTren=null;
      $('lienzo').textContent='Vista 3D no disponible.';
      $('aviso').hidden=false;
      $('aviso').textContent='No se pudo abrir la vista 3D. Comprueba WebGL y vuelve a intentarlo.';
      if(seleccion)ficha();
      if(cuadroPendiente){
        const {destino,armario}=cuadroPendiente;
        cuadroPendiente=null;
        verCuadroBT(catalogo.montajes.get(armario),destino);
      }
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
    $('visor-plano').hidden=!a3;
    $('visor-tren').hidden=a3;
    $('aproximar').hidden=true;
    $('limpiar-lienzo').hidden=true;
    for(const b of $('semis').querySelectorAll('button'))
      b.setAttribute('aria-pressed',!completa && b.textContent===coche.numero);
    $('dossier').setAttribute('aria-pressed',a3);
    $('tren').hidden=a3;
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
    if(a3)return mostrarLamina(Number($('lamina').value));
    return verTren(actual,orientacion);
  }
  $('unidad').onchange=()=>elegirUnidad(coche.numero);
  $('dossier').onclick=()=>{a3=!a3;render();};
  $('trenes').onclick=()=>{a3=false;render();};
  $('individual').onclick=()=>aislar(coche.numero);
  $('completa').onclick=()=>{completa=true;seleccion=null;render();};
  $('encuadrar').onclick=()=>{if(escenaTren) { elegir3D(null); escenaTren.enfocar(null); }};
  $('limpiar-lienzo').onclick=()=>{if(escenaTren) elegir3D(null);};
  $('lamina').onchange=render;
  $('anterior').onclick=()=>pagina(Number($('lamina').value)-1);
  $('siguiente').onclick=()=>pagina(Number($('lamina').value)+1);
  $('controles').hidden=false;
  configurarBusquedaTermicos(catalogo,{campo:$('buscar-termicos'),lista:$('resultados-termicos'),cuenta:$('cuenta-termicos')});

  const id=params.get('elemento');
  const preferida=catalogo.unidades.get(params.get('unidad'));
  if(catalogo.montajes.has(id)){
    let montaje=catalogo.montajes.get(id);
    const cuadro=montaje.filas?montaje:catalogo.montajes.get(montaje.padre);
    if(cuadro?.filas){
      montaje=catalogo.montajes.get(cuadro.padre);
      cuadroPendiente={armario:montaje.id,destino:id};
    }
    localizar(montaje,preferida,camaraInicial);
  }
  else if(catalogo.coches.has(id)){
    const c=catalogo.coches.get(id);
    $('unidad').value=[preferida,...catalogo.unidades.values()].find(u=>u?.coches.some(p=>p.id===id)).id;
    const carga=elegirUnidad(c.numero,null,camaraInicial);
    revelarVisor3D(carga);
  } else {
    if(preferida)$('unidad').value=preferida.id;
    completa=params.get('alcance')==='unidad';
    elegirUnidad('M1',null,camaraInicial);
    if(id){
      $('aviso').textContent='No se encontró el elemento «'+id+'».';
      $('aviso').hidden=false;
    }
  }
}
iniciar().catch(e=>{
  console.error(e);
  $('aviso').textContent='No se pudieron cargar los datos del tren y las fichas del catálogo.';
});
