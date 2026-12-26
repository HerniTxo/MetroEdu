import {leerContenido} from '../datos/contenidos.mjs';
import {memoria,regreso,situar} from '../navegacion.mjs';
import { crearCatalogo } from './catalogo.mjs';
import {destinoPanelNeumatico,esPanelNeumatico,panelDelBloque} from './panel-neumatico.mjs';
import {esDemo} from '../modo-demo.mjs';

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
  let animacionPuerta=null, puertaDestacada=null;
  const armariosAbiertos=new Set();
  function cancelarAnimacionPuerta(){
    if(animacionPuerta){
      clearTimeout(animacionPuerta);
      animacionPuerta=null;
    }
  }

  function resolverUnidad(){
    if(serie===550) return catalogo.unidades.get('ut550-4');
    if(serie===600) return catalogo.unidades.get('ut600-5');
    return catalogo.unidades.get('ut500-'+coches500);
  }
  function actualizarControles(){
    $('vista-actual').textContent='UT '+serie+' · '+(completa
      ? 'Unidad de '+unidad.coches.length+' coches' : 'Coche '+coche.numero);
    for(const b of $('series').querySelectorAll('button')){
      b.setAttribute('aria-pressed',Number(b.dataset.serie)===serie);
    }
    $('individual').setAttribute('aria-pressed',!completa);
    $('completa').setAttribute('aria-pressed',completa);
    for(const b of $('composicion').querySelectorAll('button')){
      b.setAttribute('aria-pressed',Number(b.dataset.coches)===coches500);
    }
    $('semis').hidden=completa;
    $('composicion').hidden=serie!==500;
    $('semis').replaceChildren(...unidad.semiunidades.map(({numero,coches})=>{
      const grupo=document.createElement('div'), fila=document.createElement('div');
      const nombre='Semiunidad '+numero;
      grupo.className='semiunidades-coche';
      grupo.setAttribute('role','group');
      grupo.setAttribute('aria-label',nombre);
      fila.className='grupo';
      for(const n of coches) fila.append(boton(n,()=>{
        if(coche.numero===n) return;
        cancelarAnimacionPuerta();
        elegirUnidad(n,null,null,true);
        $('semis').querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
      },coche.numero===n));
      grupo.append(texto('span',nombre),fila);
      return grupo;
    }));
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

  function abrirYEncuadrar(armario,alAbrir){
    escenaTren.recorrerArmario(armario.id,()=>{
      armariosAbiertos.add(armario.id);
      ficha();
      alAbrir?.();
    });
  }

  function conPanelVisible(panel,accion){
    const armario=catalogo.montajes.get(panel.padre);
    if(armariosAbiertos.has(armario.id))accion(armario);
    else abrirYEncuadrar(armario,()=>accion(armario));
  }

  function activarSeleccion(){
    if(completa){
      const elegido=catalogo.coches.get(seleccion);
      if(elegido) aislar(elegido.numero);
      return;
    }
    const m=catalogo.montajes.get(seleccion);
    if(esPanelNeumatico(m)&&escenaTren?.panelEncuadrado(m.id))return verPanelNeumatico(m);
    if(m?.armarioModular)return m.cuadroBT?abrirYEncuadrar(m):escenaTren?.enfocar(m.id,true);
    if(m?.filas)return verCuadroBT(catalogo.montajes.get(m.padre));
    if(!$('aproximar').hidden) $('aproximar').click();
  }
  async function verPanelNeumatico(panel){
    if(esDemo()){
      const actual=turno;
      const {mostrarPanelNeumatico}=await import('./panel-neumatico-modal.mjs'+consulta);
      if(turno===actual){
        const tren=escenaTren;
        if($('dialog-panel-neumatico').open)return;
        tren?.suspender();
        const volver=()=>{if(tren&&tren===escenaTren)tren.reanudar();};
        try{mostrarPanelNeumatico(catalogo,panel,volver);}
        catch(e){volver();throw e;}
      }
      return;
    }
    location.assign(destinoPanelNeumatico(panel.id,unidad.id));
  }

  function actualizar(m){
    const parrafo=$('funcion3d');
    parrafo.textContent=m?catalogo.objetos.get(m.objeto).funcion:'';
    parrafo.hidden=!parrafo.textContent;
    $('seleccion3d').textContent='';
    $('detalle').replaceChildren();
    $('detalle').hidden=!m;
    if(m){
      const nombre=m.parteCubierta?m.nombre:catalogo.objetos.get(m.objeto).nombre;
      $('seleccion3d').textContent=m.parteCubierta?nombre:nombre+' · '+m.codigo;
    }
  }
  function localizar(m,preferida,orientacion){
    const c=catalogo.coches.get(m.coche);
    const u=[preferida,...catalogo.unidades.values()].find(u=>u?.coches.some(p=>p.id===c.id));
    serie=u.serie;
    if(u.serie===500 && preferida?.id==='ut500-4') coches500=4;
    else if(u.serie===500 && preferida?.id==='ut500-5') coches500=5;
    if(params.get('animar')==='puerta' && Boolean(m.pulsador)){
      cancelarAnimacionPuerta();
      completa=true;
      const carga=elegirUnidad(c.numero,null,null);
      const actual=turno;
      revelarVisor3D(carga);
      Promise.resolve(carga).then(()=>{
        if(turno!==actual || !escenaTren || !completa) return;
        puertaDestacada=m.id;
        escenaTren.destacar(m.id);
        $('seleccion3d').textContent='Puerta '+m.codigo+' · Coche '+c.numero+' · UT '+unidad.serie;
        animacionPuerta=setTimeout(()=>{
          animacionPuerta=null;
          if(turno!==actual || !escenaTren || !completa) return;
          completa=false;
          elegirUnidad(c.numero,m.id,null,true);
          escenaTren.destacar(m.id);
        },900);
      });
      return;
    }
    completa=false;
    let ref=m;
    if(!ref.parteCubierta){
      while(!ref.posicion && ref.padre && !ref.id.endsWith('-panel')) ref=catalogo.montajes.get(ref.padre);
      if(ref.posicion?.referencia) ref=catalogo.montajes.get(ref.posicion.referencia);
      if(!ref.posicion && ref.padre) ref=catalogo.montajes.get(ref.padre);
    }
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
  function elegirUnidad(numero,destino=null,orientacion=null,deslizar=false) {
    const anterior=coche, unidadAnterior=unidad, montaje=catalogo.montajes.get(seleccion);
    referencia=null;
    unidad = resolverUnidad();
    const posicion = unidad.coches.find(p=>catalogo.coches.get(p.id).numero===numero) || unidad.coches[0];
    coche = catalogo.coches.get(posicion.id);
    const cambiaModo=escenaTren && escenaTren.esUnidad!==completa;
    const cambiaDotacionN2=!completa && !cambiaModo && anterior?.id===coche.id && unidadAnterior!==unidad && coche.numero==='N2';
    if(deslizar && escenaTren && !cambiaModo && !completa && anterior?.id===coche.id && unidadAnterior!==unidad && !cambiaDotacionN2){
      actualizarControles();
      return;
    }
    if(deslizar && escenaTren && (cambiaModo || cambiaDotacionN2 || (completa?unidadAnterior!==unidad:anterior.id!==coche.id))){
      if(completa && !cambiaModo){
        destino=unidad.coches.some(({id})=>id===seleccion)?seleccion:null;
      }else if(!cambiaModo){
        const posible=montaje && catalogo.montajes.get(coche.id+montaje.id.slice(anterior.id.length));
        if(posible && (posible.objeto===montaje.objeto || (posible.pulsador && montaje.pulsador))) destino=posible.id;
      }
      const armarioEstabaAbierto=Boolean(seleccion && armariosAbiertos.has(seleccion));
      const mantenerArmario=armarioEstabaAbierto && Boolean(destino && catalogo.montajes.get(destino)?.armarioModular);
      escenaTren.cambiarComposicion(unidad,completa?null:coche.id,destino);
      ++turno;
      armariosAbiertos.clear();
      if(mantenerArmario){
        armariosAbiertos.add(destino);
        escenaTren.abrirArmario(destino,true);
      }
      actualizarControles();
      poblarLista();
      aplicarTecho();
      elegir3D(destino);
      if(cambiaModo || (!completa && !destino)) escenaTren.encuadrarCambio();
      return;
    }
    seleccion=destino;
    return render(orientacion);
  }

  function puertaSeleccionada(m){
    if(!m)return null;
    if(m.pulsador)return m.id;
    if(m.hoja)return m.puerta;
    if(!completa&&(m.codigo==='paso'||m.codigo==='cabina'))return m.id;
    return null;
  }
  function ocultarAcciones(){
    for(const id of ['voltear-coche','cambiar-lado','accion-puerta','accion-capota','abrir-bt-3d','accion-pantografo','accion-panel','accion-aislar-coche','ver-catalogo']){
      const el=$(id);
      el.hidden=true;
      if(el.tagName==='BUTTON') el.onclick=null;
    }
    $('accion-capota').setAttribute('aria-pressed',false);
    $('abrir-bt-3d').setAttribute('aria-pressed',false);
    $('accion-pantografo').setAttribute('aria-pressed',false);
  }
  function actualizarAcciones(m, elegido){
    ocultarAcciones();
    if(elegido){
      const aislarBtn=$('accion-aislar-coche');
      aislarBtn.hidden=false;
      aislarBtn.onclick=()=>aislar(elegido.numero);
      return;
    }
    if(!completa && escenaTren){
      const puertaActiva=puertaSeleccionada(m);
      if(puertaActiva){
        const voltear=$('cambiar-lado');
        voltear.hidden=false;
        voltear.onclick=()=>escenaTren.voltearPuerta(puertaActiva);
      }else{
        const voltearCoche=$('voltear-coche');
        voltearCoche.hidden=false;
        voltearCoche.onclick=()=>escenaTren.voltearCoche();
      }
    }
    if(!m)return;
    const solicitado=referencia?.original ?? m;
    const obj=catalogo.objetos.get(solicitado.objeto);
    if(!esDemo()&&obj?.fuente==='models/elementos.json'){
      const enlace=$('ver-catalogo');
      enlace.href='catalogo/#'+encodeURIComponent(solicitado.objeto)+(obj.soloVista3D?'/3D':'/Prueba');
      enlace.hidden=false;
    }
    if(!escenaTren)return;
    if(m.parteCubierta==='pantografo'){
      const panto=$('accion-pantografo');
      const aplicarEstado=elevado=>{
        const etiqueta=elevado?'Plegar pantógrafo':'Elevar pantógrafo';
        panto.setAttribute('aria-pressed',elevado);
        panto.setAttribute('aria-label',etiqueta);
        panto.title=etiqueta;
      };
      aplicarEstado(escenaTren.pantografoElevado(m.id));
      panto.hidden=false;
      panto.onclick=()=>aplicarEstado(escenaTren.alternarPantografo(m.id));
    }
    const puertaActiva=puertaSeleccionada(m);
    if(puertaActiva){
      const puerta=$('accion-puerta');
      const aplicarEstado=abierta=>{
        const etiqueta=abierta?'Cerrar puerta':'Abrir puerta';
        puerta.setAttribute('aria-pressed',abierta);
        puerta.setAttribute('aria-label',etiqueta);
        puerta.title=etiqueta;
      };
      aplicarEstado(escenaTren.puertaAbierta(puertaActiva));
      puerta.hidden=false;
      puerta.onclick=()=>aplicarEstado(escenaTren.alternarPuerta(puertaActiva));
    }
    const puertaViajeros=m.pulsador?m.id:m.hoja?m.puerta:null;
    if(!completa&&puertaViajeros&&escenaTren.puertaDesdeInterior(puertaViajeros)){
      const capota=$('accion-capota');
      const aplicarEstado=abierta=>{
        const etiqueta=abierta?'Cerrar capota':'Abrir capota';
        capota.setAttribute('aria-pressed',abierta);
        capota.setAttribute('aria-label',etiqueta);
        capota.title=etiqueta;
      };
      aplicarEstado(escenaTren.capotaAbierta(puertaViajeros));
      capota.hidden=false;
      capota.onclick=()=>aplicarEstado(escenaTren.alternarCapota(puertaViajeros));
    }
    if(m.armarioModular && !completa){
      const abierto=armariosAbiertos.has(m.id);
      const armario=$('abrir-bt-3d');
      const etiqueta=abierto?'Cerrar armario':'Abrir armario';
      armario.setAttribute('aria-pressed',abierto);
      armario.setAttribute('aria-label',etiqueta);
      armario.title=etiqueta;
      armario.hidden=false;
      armario.onclick=()=>{
        const abrir=!abierto;
        if(abrir) armariosAbiertos.add(m.id);
        else armariosAbiertos.delete(m.id);
        escenaTren.abrirArmario(m.id,abrir);
        ficha();
        armario.focus({preventScroll:true});
      };
    }
    const armarioBT=m.cuadroBT?m:m.filas?catalogo.montajes.get(m.padre):null;
    const neumatico=panelDelBloque(m,catalogo);
    if(armarioBT || neumatico){
      const btnPanel=$('accion-panel');
      btnPanel.hidden=false;
      btnPanel.onclick=()=>armarioBT?verCuadroBT(armarioBT):verPanelNeumatico(neumatico);
    }
  }
  function ficha() {
    const m = catalogo.montajes.get(seleccion);
    if(referencia && referencia.id!==seleccion) referencia=null;
    const solicitado=referencia?.original ?? m;
    actualizar(solicitado);
    if(referencia) $('seleccion3d').textContent+=' · Referencia visual '+m.codigo;
    if(!m){
      actualizarAcciones(null,null);
      return;
    }
    actualizarAcciones(m,null);
  }

  function aislar(numero) {
    completa=false;
    elegirUnidad(numero,null,null,true);
  }
  function elegir3D(id) {
    const m=catalogo.montajes.get(id);
    const elegido=completa && id && !m?.parteCubierta ? catalogo.coches.get(m?.coche ?? id) : null;
    seleccion=elegido?.id ?? m?.id;
    $('limpiar-lienzo').hidden=!seleccion;
    for(const id of armariosAbiertos){
      if(seleccion===id || m?.padre===id)continue;
      armariosAbiertos.delete(id);
      escenaTren.abrirArmario(id,false);
    }
    if(!completa && m?.interior && techoVisible){
      aplicarTecho(false);
    }
    if (!m) actualizar(null);
    const destino=escenaTren.limites.has(seleccion)?seleccion:m?.padre;
    if(puertaDestacada && id!==puertaDestacada){
      puertaDestacada=null;
      escenaTren.destacar(null);
    }
    escenaTren.marcar(destino);
    $('aproximar').hidden=!destino;
    $('aproximar').onclick=()=>{
      if(m?.filas)return conPanelVisible(m,()=>escenaTren.enfocar(m.id,true));
      const interior=!completa && m?.modelo3d && (!m.hoja || !techoVisible);
      escenaTren.enfocar(destino,interior);
    };
    if(elegido){
      actualizar(null);
      $('seleccion3d').textContent='Coche '+elegido.numero+' · UT '+unidad.serie;
      actualizarAcciones(null,elegido);
    } else if (m) {
      ficha();
    } else {
      actualizarAcciones(null,null);
      const titulo=completa ? 'Unidad completa' : 'Coche '+coche.numero;
      $('seleccion3d').textContent=titulo+' · UT '+unidad.serie;
    }
    for (const b of $('lista').children) b.setAttribute('aria-pressed',b.dataset.id===seleccion);
  }
  function actualizarResumenLista(){
    const visibles=$('lista').querySelectorAll('[data-id]:not([hidden])').length;
    $('resumen-lista').textContent=(completa?'Coches de la unidad':'Elementos del coche')+' ('+visibles+')';
  }
  function aplicarTecho(visible=techoVisible){
    techoVisible=visible;
    $('techo').setAttribute('aria-pressed',techoVisible);
    $('techo').title=techoVisible?'Quitar techo':'Poner techo';
    if(!escenaTren) return;
    escenaTren.mostrar('techo',techoVisible);
    for(const b of $('lista').querySelectorAll('[data-id]')) b.hidden=!escenaTren.visible(b.dataset.id);
    actualizarResumenLista();
    if(seleccion && !escenaTren.visible(seleccion)) elegir3D(null);
  }
  $('techo').onclick=()=>aplicarTecho(!techoVisible);
  function poblarLista(){
    const ids=completa ? unidad.coches.map(p=>p.id) :
      [...escenaTren.limites.keys()].filter(id=>catalogo.montajes.has(id));
    $('lista').replaceChildren(...ids.map(id=>{
      const m=catalogo.montajes.get(id);
      const titulo=m?.parteCubierta?m.nombre:
        m ? (m.padre && m.interior?catalogo.montajes.get(m.padre).codigo+' · ':'')+m.codigo+' · '+catalogo.objetos.get(m.objeto).nombre :
        catalogo.coches.get(id).numero+' · Semiunidad '+unidad.coches.find(p=>p.id===id).semiunidad;
      const b=boton(titulo,()=>elegir3D(id),false);
      if(m?.armarioModular||m?.filas||panelDelBloque(m,catalogo))b.ondblclick=activarSeleccion;
      b.dataset.id=id;
      return b;
    }));
    actualizarResumenLista();
  }
  async function verTren(actual,orientacion) {
    actualizarControles();
    $('lienzo').textContent='Cargando modelo…';
    try {
      const {abrirEscena}=await import('./escena.mjs'+consulta);
      if (turno!==actual) return;
      escenaTren=abrirEscena({datos,catalogo,unidad,aislado:completa?null:coche.id,elegir:elegir3D,acercar:activarSeleccion,alCambiarLado:()=>{if(seleccion)ficha();}});
      poblarLista();
      aplicarTecho(catalogo.montajes.get(seleccion)?.zona==='cubierta' || techoVisible);
      elegir3D(completa ? null : seleccion);
      if(orientacion?.startsWith('pared-')&&!completa){
        const opuesta=orientacion==='pared-izquierdo'?'derecho':'izquierdo';
        aplicarTecho(false);
        escenaTren.orientar(opuesta);
      }else if(orientacion==='interior'&&!completa){
        aplicarTecho(false);
        if(seleccion&&!cuadroPendiente)escenaTren.enfocar(seleccion,true);
      }
      else if(orientacion && CAMARAS.has(orientacion)) escenaTren.orientar(orientacion);
      else if(params.get('encuadre')==='panel'&&esPanelNeumatico(catalogo.montajes.get(seleccion)))escenaTren.enfocar(seleccion);
      if(cuadroPendiente && cuadroPendiente.armario===seleccion){
        const {destino}=cuadroPendiente;
        const armario=catalogo.montajes.get(seleccion);
        cuadroPendiente=null;
        abrirYEncuadrar(armario,()=>verCuadroBT(armario,destino));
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
  window.addEventListener('pageshow',evento=>{if(evento.persisted)escenaTren?.actualizarPaneles();});
  async function render(orientacion) {
    actualizar(null);
    const actual=++turno;
    escenaTren?.cerrar();
    escenaTren=null;
    armariosAbiertos.clear();
    $('visor-tren').hidden=false;
    $('aproximar').hidden=true;
    ocultarAcciones();
    $('limpiar-lienzo').hidden=true;
    $('aviso').hidden=true;
    $('lista').replaceChildren();
    return verTren(actual,orientacion);
  }
  for(const b of $('series').querySelectorAll('button')){
    b.onclick=()=>{
      const nueva=Number(b.dataset.serie);
      if(nueva===serie) return;
      cancelarAnimacionPuerta();
      if(nueva===500) coches500=serie===550?4:5;
      serie=nueva;
      elegirUnidad(coche?.numero??'M1',null,null,true);
    };
  }
  for(const b of $('composicion').querySelectorAll('button')){
    b.onclick=()=>{
      const cantidad=Number(b.dataset.coches);
      if(cantidad===coches500) return;
      cancelarAnimacionPuerta();
      coches500=cantidad;
      elegirUnidad(coche?.numero??'M1',null,null,true);
    };
  }
  $('individual').onclick=()=>{
    if(!completa) return;
    cancelarAnimacionPuerta();
    const elegido=catalogo.coches.get(seleccion);
    aislar(elegido?.numero??coche.numero);
  };
  $('completa').onclick=()=>{
    if(completa) return;
    cancelarAnimacionPuerta();
    completa=true;
    seleccion=null;
    elegirUnidad(coche.numero,null,null,true);
  };
  $('encuadrar').onclick=()=>{if(escenaTren) escenaTren.enfocar(null);};
  $('limpiar-lienzo').onclick=()=>{cancelarAnimacionPuerta();if(escenaTren) elegir3D(null);};
  if(params.get('desde')==='averias'){
    const volver=$('volver-origen');
    volver.textContent='‹ Averías';
    volver.hidden=false;
    volver.onclick=()=>{
      if(history.length>1) history.back();
      else location.assign('averias.html');
    };
  }
  $('controles').hidden=false;

  const anterior=regreso();
  memoria(()=>({
    unidad:unidad?.id,serie,coches500,coche:coche?.numero,completa,seleccion,
    lista:$('lista').scrollTop,listaAbierta:$('panel-lista').open,camara:escenaTren?.guardarVista(),
    ocultas:techoVisible?[]:['techo']
  }));
  if(anterior?.coche&&catalogo.unidades.has(anterior.unidad)){
    serie=anterior.serie??catalogo.unidades.get(anterior.unidad).serie;
    coches500=anterior.coches500??(anterior.unidad==='ut500-4'?4:5);
    completa=anterior.completa;
    const verTecho=!anterior.ocultas?.includes('techo');
    await elegirUnidad(anterior.coche,anterior.seleccion);
    if(escenaTren){
      aplicarTecho(verTecho);
      if(anterior.camara)escenaTren.restaurarVista(anterior.camara);
    }
    $('panel-lista').open=Boolean(anterior.listaAbierta);
    $('lista').scrollTop=anterior.lista;
    situar(anterior);
    return;
  }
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
