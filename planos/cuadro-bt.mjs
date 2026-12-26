import * as T from '../vendor/three/three.module.min.js';
import {altoFila, conmutarTermico, crearEtiquetaBT, distribuirPanel, estaSubido, montarPanelBT} from './panel-bt-3d.mjs';
import {abrirSesion} from '../motor/sesion.mjs';
import {iluminarPieza,liberarPieza,ajustarResolucion} from '../motor/grafica.mjs';
import {destino} from './navegacion.mjs';
import {navegarPanel} from './panel-navegable.mjs';
import {estadoAccesoriosBT,montarAccesoriosBT} from './accesorios-bt.mjs';
import {movimiento} from './movimiento.mjs';
import {esDemo} from '../modo-demo.mjs';

const $ = id => document.getElementById(id);

function crear(tag, texto, clase){
  const nodo=document.createElement(tag);
  if(texto) nodo.textContent=texto;
  if(clase) nodo.className=clase;
  return nodo;
}

function montarFrente(panel,distribucion,estado){
  const {ancho,alto}=distribucion;
  const dpr=Math.min(2,devicePixelRatio||1,Math.sqrt(2_400_000/Math.max(1,ancho*alto)));
  const sesion=abrirSesion(T,dpr);
  const {canvas,renderer}=sesion;
  const escena=new T.Scene();
  const animacion=movimiento();
  let cerrada=false;
  let transicionAccesorios;
  let liberarPanel;
  function liberar(){
    cerrada=true;
    animacion.cancelar();
    liberarPanel?.();
    liberarPieza(escena);
    sesion.cerrarSesion();
  }
  try{
    iluminarPieza(T,escena);
    const camara=new T.OrthographicCamera(0,ancho,alto,0,1,600);
    camara.position.z=300;
    const {grupo,actualizar,liberar:liberarBT}=montarPanelBT(T,distribucion,{detalle:true});
    liberarPanel=liberarBT;
    escena.add(grupo);
    canvas.tabIndex=-1;
    canvas.setAttribute('aria-label','Cuadro de térmicos en 3D · frontal fijo');
    panel.append(canvas);
    ajustarResolucion(renderer,ancho,alto);
    function dibujar(){
      actualizar();
      renderer.render(escena,camara);
    }
    dibujar();
    if(distribucion.accesorios){
      montarAccesoriosBT(T,distribucion).then(({grupo:inferior,errores,transicion})=>{
        if(cerrada)liberarPieza(inferior);
        else{
          escena.add(inferior);
          transicionAccesorios=transicion;
          transicionAccesorios(estado)(1);
          panel.classList.toggle('accesorios-bt-3d',errores.length===0);
          dibujar();
          for(const error of errores)console.error(error);
        }
      }).catch(error=>console.error(error));
    }
    function actualizarAccesorios(){
      if(!transicionAccesorios)return;
      const aplicar=transicionAccesorios(estado);
      animacion.iniciar(t=>{
        aplicar(t);
        dibujar();
      });
    }
    return {liberar,dibujar,actualizarAccesorios};
  }catch(error){
    liberar();
    throw error;
  }
}

export function mostrarCuadroBT(catalogo, armario, unidad, vista, seleccion, volver){
  const cuadro=catalogo.montajes.get(armario.cuadroBT);
  const distribucion=distribuirPanel(cuadro,catalogo);
  const dialogo=$('armario-bt');
  const dibujo=$('dibujo-bt');
  const rotulo=$('seleccion-bt'), enlace=$('enlace-bt');
  const ficha=$('ficha-termico-bt');
  const mando=$('mando-termico-bt');
  const controlTension=$('control-tension-bt'), tension=$('tension-bt'), lectura=$('lectura-tension-bt');
  const estado=distribucion.accesorios?estadoAccesoriosBT(cuadro):null;
  const entradas=new Map();
  let parpadeo, escena, elegido, equipo;
  const panel=crear('div',null,'panel-bt');
  panel.style.width=distribucion.ancho+'px';
  panel.style.height=distribucion.alto+'px';
  dibujo.replaceChildren(panel);
  const navegador=navegarPanel(dibujo,panel,{ajustar:$('ajustar-bt')});
  $('nombre-armario-bt').textContent=cuadro.nombre ?? 'Cuadro de térmicos · UT '+armario.serie+' · '+catalogo.coches.get(armario.coche).numero;
  function actualizarMando(){
    const control=equipo?.control;
    controlTension.hidden=control!=='tension';
    mando.hidden=!elegido&&(!control||control==='tension');
    if(elegido)mando.textContent=estaSubido(elegido)?'Bajar palanca':'Subir palanca';
    if(!equipo)return;
    rotulo.textContent=equipo.id+' · '+equipo.nombre;
    if(control==='modo'){
      rotulo.textContent+=estado.modo?' · Especial (1)':' · Normal (0)';
      mando.textContent=estado.modo?'Cambiar a Normal':'Cambiar a Especial';
    }else if(control==='tapaAbierta'){
      rotulo.textContent+=estado.tapaAbierta?' · Tapa abierta':' · Tapa cerrada';
      mando.textContent=estado.tapaAbierta?'Cerrar tapa':'Abrir tapa';
    }else{
      tension.value=estado.tension;
      lectura.value=estado.tension.toLocaleString('es-ES')+' V';
    }
  }
  mando.onclick=()=>{
    if(elegido){
      conmutarTermico(elegido);
      escena?.dibujar();
    }else if(equipo?.control==='modo'){
      estado.modo=1-estado.modo;
      escena?.actualizarAccesorios();
    }else if(equipo?.control==='tapaAbierta'){
      estado.tapaAbierta=!estado.tapaAbierta;
      escena?.actualizarAccesorios();
    }
    actualizarMando();
  };
  tension.oninput=()=>{
    if(equipo?.control!=='tension')return;
    estado.tension=tension.valueAsNumber;
    actualizarMando();
    escena?.actualizarAccesorios();
  };
  function seleccionar(id, desplazar=false){
    for(const [clave,{pieza}] of entradas){
      const activo=clave===id;
      pieza.dataset.seleccionado=activo;
      pieza.setAttribute('aria-current',String(activo));
    }
    const termico=catalogo.montajes.get(id);
    elegido=termico;
    equipo=entradas.get(id)?.accesorio;
    rotulo.textContent=termico ? [termico.codigo,termico.detalle].filter(Boolean).join(' · ')+
      (termico.orden?' · Posición '+termico.orden:'')+
      (termico.cartel?' · Cartel «'+termico.cartel+'»':'') : '';
    actualizarMando();
    ficha.replaceChildren();
    if(termico?.nombresAlternativos.length)
      ficha.append(crear('strong',termico.nombresAlternativos.join(' · ')));
    for(const texto of [...(termico?.funciones ?? []),...(termico?.observaciones ?? [])])
      ficha.append(crear('p',texto));
    if(cuadro.grupoIndicacion?.includes(id)){
      const nota=crear('p','La anotación agrupa estos tres térmicos y señala que se suelen accionar juntos.');
      const grupo=crear('ul');
      for(const relacionado of cuadro.grupoIndicacion){
        const {codigo,detalle}=catalogo.montajes.get(relacionado);
        const item=crear('li');
        if(relacionado===id) item.textContent=codigo+' · '+detalle;
        else{
          const link=crear('a',codigo+' · '+detalle);
          link.href=destino(relacionado,vista,unidad);
          link.onclick=e=>{
            if(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button!==0) return;
            e.preventDefault();
            seleccionar(relacionado,true);
            entradas.get(relacionado).pieza.focus({preventScroll:true});
          };
          item.append(link);
        }
        grupo.append(item);
      }
      ficha.append(nota,grupo);
    }
    ficha.hidden=!ficha.childElementCount;
    enlace.textContent=termico?'Enlace al térmico':'Enlace al cuadro';
    enlace.href=destino(termico?.id??cuadro.id,vista,unidad);
    enlace.hidden=esDemo();
    if(desplazar){
      const {pieza}=entradas.get(id);
      navegador.centrar(pieza);
      parpadeo?.cancel();
      parpadeo=pieza.animate([
        {boxShadow:'inset 0 0 0 0 transparent'},
        {boxShadow:'inset 0 0 0 4px #00ffee'},
        {boxShadow:'inset 0 0 0 0 transparent'}
      ],{duration:480,iterations:3});
    }
  }
  distribucion.filas.forEach((huecos,i)=>{
    const fila=crear('div',null,'fila-bt');
    fila.style.height=altoFila+'px';
    if(huecos.length){
      fila.setAttribute('role','group');
      fila.setAttribute('aria-label','Fila '+(i+1));
    }
    for(const {termico,ancho} of huecos){
      const {id,codigo,detalle,polos,cartel}=termico;
      const nombre=[codigo,detalle].filter(Boolean).join(' · ');
      const pieza=crear('button',null,'termico-bt');
      pieza.type='button';
      pieza.style.width=ancho+'px';
      pieza.style.setProperty('--polos',polos);
      pieza.setAttribute('aria-label',nombre+(cartel?' · '+cartel:''));
      const dibujo=crear('span',null,'cuerpo-bt');
      dibujo.setAttribute('aria-hidden','true');
      pieza.append(crearEtiquetaBT(termico.placaRoja,'cartel-bt',ancho),crearEtiquetaBT(termico.placaSuperior,'placa-bt',ancho),
        dibujo,crearEtiquetaBT(termico.placaInferior,'placa-bt',ancho));
      pieza.onclick=e=>{
        if(!navegador.permiteClic(e)) return;
        const sobreCuerpo=dibujo.contains(e.target) || e.detail===0;
        seleccionar(id,!sobreCuerpo);
      };
      fila.append(pieza);
      entradas.set(id,{pieza});
    }
    panel.append(fila);
  });
  if(distribucion.accesorios){
    const base=crear('div',null,'accesorios-bt');
    base.style.height=distribucion.accesorios.alto+'px';
    base.setAttribute('role','group');
    base.setAttribute('aria-label','Equipos debajo de los térmicos');
    for(const accesorio of distribucion.accesorios.piezas){
      const {id,nombre,lineas,x,y,placaY,ancho,alto,placaAlto}=accesorio;
      const placa=crear('span',lineas.join('\n'),'placa-accesorio-bt');
      placa.setAttribute('aria-hidden','true');
      Object.assign(placa.style,{left:x-ancho/2+'px',bottom:placaY-placaAlto/2+'px',
        width:ancho+'px',height:placaAlto+'px'});
      const pieza=crear('button',null,'equipo-bt');
      const inferior=y-alto/2;
      pieza.type='button';
      pieza.setAttribute('aria-label',id+' · '+nombre);
      Object.assign(pieza.style,{left:x-ancho/2+'px',bottom:inferior+'px',
        width:ancho+'px',height:placaY+placaAlto/2-inferior+'px'});
      pieza.onclick=e=>{if(navegador.permiteClic(e))seleccionar(id);};
      base.append(placa,pieza);
      entradas.set(id,{pieza,accesorio});
    }
    panel.append(base);
  }

  dialogo.onclose=()=>{
    dialogo.onclose=null;
    navegador.cancelar();
    parpadeo?.cancel();
    mando.onclick=null;
    tension.oninput=null;
    escena?.liberar();
    panel.remove();
    volver();
  };

  if(!dialogo.open) dialogo.showModal();
  try{escena=montarFrente(panel,distribucion,estado);}
  catch(error){
    console.error(error);
    $('nombre-armario-bt').textContent+=' · Vista 3D no disponible';
  }
  navegador.encajar(false);
  dibujo.scrollTo(0,0);
  seleccionar(entradas.has(seleccion)?seleccion:null);
  dialogo.querySelector('form button').focus({preventScroll:true});
}
