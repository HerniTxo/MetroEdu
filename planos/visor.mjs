import {leerContenido} from '../datos/contenidos.mjs';
import {memoria,regreso,situar} from '../navegacion.mjs';
import { compartir } from './navegacion.mjs';
import { crearCatalogo } from './catalogo.mjs';
import { configurarBusquedaTermicos } from './buscar-termicos.mjs';

const $ = id => document.getElementById(id);
const consulta = new URL(import.meta.url).search;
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

async function iniciar() {
  const [datos,fichas] = await Promise.all([leerContenido('trenes'),leerContenido('biblioteca')]);
  const catalogo = crearCatalogo(datos,fichas);
  for (const u of catalogo.unidades.values())
    $('unidad').add(new Option(`UT ${u.serie} · ${u.coches.length} coches`,u.id));
  let unidad, coche, seleccion, turno=0;
  const params=new URLSearchParams(location.search);
  const legado=params.get('vista')==='2d';
  const pedida=params.get('camara');
  const camaraInicial=['interior','pared-izquierdo','pared-derecho'].includes(pedida)||[...$('camara').options].some(o=>o.value===pedida)?pedida:null;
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
    completa=false;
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
  async function render(orientacion) {
    actualizar(null);
    const actual=++turno;
    escenaTren?.cerrar();
    escenaTren=null;
    armariosAbiertos.clear();
    $('visor-tren').hidden=false;
    $('aproximar').hidden=true;
    $('limpiar-lienzo').hidden=true;
    for(const b of $('semis').querySelectorAll('button'))
      b.setAttribute('aria-pressed',!completa && b.textContent===coche.numero);
    $('aviso').hidden=true;
    for(const e of [$('ficha'),$('lista')])e.replaceChildren();
    return verTren(actual,orientacion);
  }
  $('unidad').onchange=()=>elegirUnidad(coche.numero);
  $('individual').onclick=()=>aislar(coche.numero);
  $('completa').onclick=()=>{completa=true;seleccion=null;render();};
  $('encuadrar').onclick=()=>{if(escenaTren) { elegir3D(null); escenaTren.enfocar(null); }};
  $('limpiar-lienzo').onclick=()=>{if(escenaTren) elegir3D(null);};
  $('controles').hidden=false;
  configurarBusquedaTermicos(catalogo,{campo:$('buscar-termicos'),lista:$('resultados-termicos'),cuenta:$('cuenta-termicos')});

  const anterior=regreso();
  memoria(()=>({
    unidad:unidad?.id,coche:coche?.numero,completa,seleccion,consulta:$('buscar-termicos').value,
    lista:$('lista').scrollTop,camara:escenaTren?.guardarVista(),
    ocultas:[...$('envolvente').querySelectorAll('input:not(:checked)')].map(e=>e.dataset.parte)
  }));
  if(anterior?.coche&&catalogo.unidades.has(anterior.unidad)){
    $('unidad').value=anterior.unidad;
    completa=anterior.completa;
    $('buscar-termicos').value=anterior.consulta;
    $('buscar-termicos').dispatchEvent(new Event('input'));
    await elegirUnidad(anterior.coche,anterior.seleccion);
    if(escenaTren){
      if(!completa){
        for(const e of $('envolvente').querySelectorAll('input'))e.checked=!anterior.ocultas.includes(e.dataset.parte);
        $('envolvente').querySelector('input').onchange();
      }
      if(anterior.camara)escenaTren.restaurarVista(anterior.camara);
    }
    $('lista').scrollTop=anterior.lista;
    situar(anterior);
    return;
  }
  // Enlaces anteriores a la corrección de los rótulos de N2 y N4.
  const id=params.get('elemento')?.replace(/^(ut600-n[24]-arm-bt-n-cuadro-termicos-)74q02-(17|18)$/,
    (_,base,pos)=>base+(pos==='17'?'74q01':'74q02'));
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
