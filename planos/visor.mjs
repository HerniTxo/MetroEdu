import {leerContenido} from '../datos/contenidos.mjs';
import {memoria,regreso,situar} from '../navegacion.mjs';
import { compartir } from './navegacion.mjs';
import { crearCatalogo } from './catalogo.mjs';
import { configurarBusquedaTermicos } from './buscar-termicos.mjs';

const $ = id => document.getElementById(id);
const CAMARAS = new Set(['libre','izquierdo','derecho','arriba','abajo','frente','final']);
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
  let unidad, coche, seleccion, turno=0;
  let serie=500, coches500=5, techoVisible=true;
  const params=new URLSearchParams(location.search);
  const legado=params.get('vista')==='2d';
  const pedida=params.get('camara');
  const camaraInicial=['interior','pared-izquierdo','pared-derecho'].includes(pedida)||CAMARAS.has(pedida)?pedida:null;
  let completa=false, escenaTren, referencia;
  let cuadroPendiente;
  const armariosAbiertos=new Set();

  function resolverUnidad(){
    if(serie===550) return catalogo.unidades.get('ut550-4');
    if(serie===600) return catalogo.unidades.get('ut600-5');
    return catalogo.unidades.get('ut500-'+(completa?coches500:5));
  }
  function actualizarControles(){
    for(const b of $('series').querySelectorAll('button'))
      b.setAttribute('aria-pressed',Number(b.dataset.serie)===serie);
    $('individual').setAttribute('aria-pressed',!completa);
    $('completa').setAttribute('aria-pressed',completa);
    for(const b of $('composicion').querySelectorAll('button'))
      b.setAttribute('aria-pressed',Number(b.dataset.coches)===coches500);
    const verComposicion=completa && serie===500;
    $('semis').hidden=completa;
    $('envolvente').hidden=completa;
    $('composicion').hidden=!verComposicion;
    $('barra-secundaria').hidden=completa && !verComposicion;
  }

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
    serie=u.serie;
    if(u.serie===500 && preferida?.id==='ut500-4') coches500=4;
    else if(u.serie===500 && preferida?.id==='ut500-5') coches500=5;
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
    unidad = resolverUnidad();
    const posicion = unidad.coches.find(p=>catalogo.coches.get(p.id).numero===numero) || unidad.coches[0];
    coche = catalogo.coches.get(posicion.id);
    actualizarControles();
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
    if(!completa && m?.interior && seleccion!==anterior){
      aplicarTecho(false);
    }
    if (!m) actualizar(null);
    const destino=escenaTren.limites.has(seleccion)?seleccion:m?.padre;
    escenaTren.marcar(destino);
    $('aproximar').hidden=!destino;
    $('aproximar').onclick=()=>{
      const interior=!completa && m?.modelo3d && (!m.hoja || !techoVisible);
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
  function aplicarTecho(visible=techoVisible){
    techoVisible=visible;
    $('techo').setAttribute('aria-pressed',techoVisible);
    if(!escenaTren || completa) return;
    escenaTren.mostrar('techo',techoVisible);
    for(const b of $('lista').querySelectorAll('[data-id]')) b.hidden=!escenaTren.visible(b.dataset.id);
    if(seleccion && !escenaTren.visible(seleccion)) elegir3D(null);
  }
  function descubrir(m,quitarTecho=true){
    if(quitarTecho) aplicarTecho(false);
  }
  $('techo').onclick=()=>aplicarTecho(!techoVisible);
  $('ver-interior').onclick=()=>{
    if(!escenaTren || completa) return;
    aplicarTecho(false);
    escenaTren.interior();
  };
  async function verTren(actual,orientacion) {
    actualizarControles();
    $('lienzo').textContent='Cargando modelo…';
    try {
      const {abrirEscena}=await import('./escena.mjs'+consulta);
      if (turno!==actual) return;
      escenaTren=abrirEscena({datos,catalogo,unidad,aislado:completa?null:coche.id,elegir:elegir3D,acercar:()=>{
        if(completa){
          const elegido=catalogo.coches.get(seleccion);
          if(elegido) aislar(elegido.numero);
          return;
        }
        if(!$('aproximar').hidden) $('aproximar').click();
      }});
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
      if(!completa){
        techoVisible=true;
        const m=catalogo.montajes.get(seleccion);
        if(m?.interior) descubrir(m);
        else aplicarTecho(true);
      }
      if(orientacion?.startsWith('pared-')&&!completa){
        const opuesta=orientacion==='pared-izquierdo'?'derecho':'izquierdo';
        aplicarTecho(false);
        escenaTren.orientar(opuesta);
      }else if(orientacion==='interior'&&!completa){
        if(seleccion&&!cuadroPendiente)escenaTren.enfocar(seleccion,true);
        else $('ver-interior').click();
      }
      else if(orientacion && CAMARAS.has(orientacion)) escenaTren.orientar(orientacion);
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
  for(const b of $('series').querySelectorAll('button')){
    b.onclick=()=>{
      const nueva=Number(b.dataset.serie);
      if(nueva===serie) return;
      if(nueva===500) coches500=serie===550?4:5;
      serie=nueva;
      seleccion=null;
      elegirUnidad(coche?.numero??'M1');
    };
  }
  for(const b of $('composicion').querySelectorAll('button')){
    b.onclick=()=>{
      const cantidad=Number(b.dataset.coches);
      if(cantidad===coches500 && completa) return;
      coches500=cantidad;
      elegirUnidad(coche?.numero??'M1');
    };
  }
  $('individual').onclick=()=>{
    const elegido=completa ? catalogo.coches.get(seleccion) : null;
    aislar(elegido?.numero??coche.numero);
  };
  $('completa').onclick=()=>{
    completa=true;
    seleccion=null;
    elegirUnidad(coche.numero);
  };
  $('encuadrar').onclick=()=>{if(escenaTren) { elegir3D(null); escenaTren.enfocar(null); }};
  $('limpiar-lienzo').onclick=()=>{if(escenaTren) elegir3D(null);};
  $('controles').hidden=false;
  configurarBusquedaTermicos(catalogo,{campo:$('buscar-termicos'),lista:$('resultados-termicos'),cuenta:$('cuenta-termicos')});

  const anterior=regreso();
  memoria(()=>({
    unidad:unidad?.id,serie,coches500,coche:coche?.numero,completa,seleccion,consulta:$('buscar-termicos').value,
    lista:$('lista').scrollTop,camara:escenaTren?.guardarVista(),
    ocultas:techoVisible?[]:['techo']
  }));
  if(anterior?.coche&&catalogo.unidades.has(anterior.unidad)){
    serie=anterior.serie??catalogo.unidades.get(anterior.unidad).serie;
    coches500=anterior.coches500??(anterior.unidad==='ut500-4'?4:5);
    completa=anterior.completa;
    const verTecho=!anterior.ocultas?.includes('techo');
    $('buscar-termicos').value=anterior.consulta;
    $('buscar-termicos').dispatchEvent(new Event('input'));
    await elegirUnidad(anterior.coche,anterior.seleccion);
    if(escenaTren){
      if(!completa) aplicarTecho(verTecho);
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
    const u=[preferida,...catalogo.unidades.values()].find(u=>u?.coches.some(p=>p.id===id));
    serie=u.serie;
    if(u.serie===500 && preferida?.id==='ut500-4') coches500=4;
    else if(u.serie===500 && preferida?.id==='ut500-5') coches500=5;
    const carga=elegirUnidad(c.numero,null,camaraInicial);
    revelarVisor3D(carga);
  } else {
    if(preferida){
      serie=preferida.serie;
      if(preferida.serie===500) coches500=preferida.coches.length;
    }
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
