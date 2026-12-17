import * as T from '../vendor/three/three.module.min.js';
import {altoFila, conmutarTermico, distribuirPanel, estaSubido, montarPanelBT} from './panel-bt-3d.mjs';
import {abrirSesion} from '../motor/sesion.mjs';
import {iluminarPieza,liberarPieza,ajustarResolucion} from '../motor/grafica.mjs';
import {destino} from './navegacion.mjs';
import {navegarPanel} from './panel-navegable.mjs';

const $ = id => document.getElementById(id);

function crear(tag, texto, clase){
  const nodo=document.createElement(tag);
  if(texto) nodo.textContent=texto;
  if(clase) nodo.className=clase;
  return nodo;
}

function montarFrente(panel,distribucion){
  const sesion=abrirSesion(T);
  const {canvas,renderer}=sesion;
  const escena=new T.Scene();
  function liberar(){
    liberarPieza(escena);
    sesion.cerrarSesion();
  }
  try{
    iluminarPieza(T,escena);
    const {ancho,alto}=distribucion;
    const camara=new T.OrthographicCamera(0,ancho,alto,0,1,300);
    camara.position.z=150;
    const {grupo,actualizar}=montarPanelBT(T,distribucion,{detalle:true});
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
    return {liberar,dibujar};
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
  const entradas=new Map();
  let parpadeo, escena, elegido;
  const panel=crear('div',null,'panel-bt');
  panel.style.width=distribucion.ancho+'px';
  panel.style.height=distribucion.alto+'px';
  dibujo.replaceChildren(panel);
  const navegador=navegarPanel(dibujo,panel,{ajustar:$('ajustar-bt')});
  $('nombre-armario-bt').textContent=cuadro.nombre ?? 'Cuadro de térmicos · UT '+armario.serie+' · '+catalogo.coches.get(armario.coche).numero;
  function actualizarMando(){
    mando.hidden=!elegido;
    mando.textContent=elegido&&estaSubido(elegido)?'Bajar palanca':'Subir palanca';
  }
  mando.onclick=()=>{
    if(!elegido)return;
    conmutarTermico(elegido);
    actualizarMando();
    escena?.dibujar();
  };
  function seleccionar(id, desplazar=false){
    for(const [clave,{pieza}] of entradas){
      const activo=clave===id;
      pieza.dataset.seleccionado=activo;
      pieza.setAttribute('aria-current',String(activo));
    }
    const termico=catalogo.montajes.get(id);
    elegido=termico;
    actualizarMando();
    rotulo.textContent=termico ? [termico.codigo,termico.detalle].filter(Boolean).join(' · ')+
      (termico.orden?' · Posición '+termico.orden:'')+
      (termico.cartel?' · Cartel «'+termico.cartel+'»':'') : '';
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
      pieza.append(crear('span',termico.placaRoja,'cartel-bt'),crear('span',termico.placaSuperior,'placa-bt'),
        dibujo,crear('span',termico.placaInferior,'placa-bt'));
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

  dialogo.onclose=()=>{
    dialogo.onclose=null;
    navegador.cancelar();
    parpadeo?.cancel();
    mando.onclick=null;
    escena?.liberar();
    panel.remove();
    volver();
  };

  if(!dialogo.open) dialogo.showModal();
  try{escena=montarFrente(panel,distribucion);}
  catch(error){
    console.error(error);
    $('nombre-armario-bt').textContent+=' · Vista 3D no disponible';
  }
  navegador.encajar(false);
  dibujo.scrollTo(0,0);
  seleccionar(entradas.has(seleccion)?seleccion:null);
  dialogo.querySelector('form button').focus({preventScroll:true});
}
