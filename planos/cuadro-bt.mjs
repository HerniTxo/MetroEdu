import * as T from '../vendor/three/three.module.min.js';
import {modelo} from '../models/termico.js';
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

// Una unidad de escena por píxel lógico. Las placas HTML gobiernan la distribución.
function montarFrente(panel){
  const sesion=abrirSesion(T);
  const {canvas,renderer}=sesion;
  const escena=new T.Scene(), tipos=new Map();
  function liberar(){
    liberarPieza(escena);
    sesion.cerrarSesion();
  }
  try{
    iluminarPieza(T,escena);
    const ancho=panel.offsetWidth, alto=panel.offsetHeight;
    const camara=new T.OrthographicCamera(0,ancho,alto,0,1,300);
    camara.position.z=150;
    for(const hueco of panel.querySelectorAll('.cuerpo-bt')){
      const polos=Number(hueco.dataset.polos);
      if(!tipos.has(polos)){
        tipos.set(polos,modelo(T,{polos,subido:true,superior:'',inferior:''}));
      }
      const pieza=tipos.get(polos).clone();
      pieza.scale.setScalar(28);
      pieza.position.set(hueco.offsetLeft+hueco.offsetWidth/2,alto-hueco.offsetTop-hueco.offsetHeight/2,0);
      escena.add(pieza);
    }
    canvas.tabIndex=-1;
    canvas.setAttribute('aria-label','Cuadro de térmicos en 3D · frontal fijo');
    panel.append(canvas);
    ajustarResolucion(renderer,ancho,alto);
    renderer.render(escena,camara);
    return liberar;
  }catch(error){
    liberar();
    throw error;
  }
}

export function mostrarCuadroBT(catalogo, armario, unidad, vista, seleccion, volver){
  const cuadro=catalogo.montajes.get(armario.cuadroBT);
  const dialogo=$('armario-bt');
  const dibujo=$('dibujo-bt');
  const rotulo=$('seleccion-bt'), enlace=$('enlace-bt');
  const ficha=$('ficha-termico-bt');
  const entradas=new Map();
  let parpadeo;
  const panel=crear('div',null,'panel-bt');
  dibujo.replaceChildren(panel);
  const navegador=navegarPanel(dibujo,panel,{ajustar:$('ajustar-bt')});
  $('nombre-armario-bt').textContent=cuadro.nombre ?? 'Cuadro de térmicos · UT '+armario.serie+' · '+catalogo.coches.get(armario.coche).numero;
  function seleccionar(id, desplazar=false){
    for(const [clave,{pieza}] of entradas){
      const activo=clave===id;
      pieza.dataset.seleccionado=activo;
      pieza.setAttribute('aria-current',String(activo));
    }
    const termico=catalogo.montajes.get(id);
    rotulo.textContent=termico ? termico.codigo+' · '+termico.detalle+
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
  cuadro.filas.forEach((ids,i)=>{
    const fila=crear('div',null,'fila-bt');
    fila.setAttribute('role','group');
    fila.setAttribute('aria-label','Fila '+(i+1));
    for(const id of ids){
      const {codigo,detalle,polos,cartel}=catalogo.montajes.get(id);
      const nombre=codigo+' · '+detalle;
      const pieza=crear('button',null,'termico-bt');
      pieza.type='button';
      pieza.style.setProperty('--polos',polos);
      pieza.setAttribute('aria-label',nombre+(cartel?' · '+cartel:''));
      const dibujo=crear('span',null,'cuerpo-bt');
      dibujo.setAttribute('aria-hidden','true');
      dibujo.dataset.polos=polos;
      pieza.append(crear('span',cartel,'cartel-bt'),crear('span',codigo,'placa-bt'),
        dibujo,crear('span',detalle.replace(/^ALIMENTACION /,'ALIMENTA-\nCION ')
          .replace(/^(LIMPIA-|LAVA-)/,'$1\n'),'placa-bt'));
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

  let liberar;
  dialogo.onclose=()=>{
    dialogo.onclose=null;
    navegador.cancelar();
    parpadeo?.cancel();
    liberar?.();
    panel.remove();
    volver();
  };

  if(!dialogo.open) dialogo.showModal();
  try{liberar=montarFrente(panel);}
  catch(error){
    console.error(error);
    $('nombre-armario-bt').textContent+=' · Vista 3D no disponible';
  }
  navegador.encajar(false);
  dibujo.scrollTo(0,0);
  seleccionar(entradas.has(seleccion)?seleccion:null);
  dialogo.querySelector('form button').focus({preventScroll:true});
}
