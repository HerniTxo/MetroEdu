import {vistaFrontal} from '../models/termico.js';
import {destino} from './navegacion.mjs';
import {navegarPanel} from './panel-navegable.mjs';

const estados = new Map();
function encendido(id){
  if(estados.has(id)) return estados.get(id);
  try { return sessionStorage.getItem('termico:'+id)!=='apagado'; }
  catch { return true; }
}

const $ = id => document.getElementById(id);

function crear(tag, texto, clase){
  const nodo=document.createElement(tag);
  if(texto) nodo.textContent=texto;
  if(clase) nodo.className=clase;
  return nodo;
}

export function mostrarCuadroBT(catalogo, armario, unidad, vista, seleccion){
  const cuadro=catalogo.montajes.get(armario.cuadroBT);
  const dialogo=$('armario-bt');
  const dibujo=$('dibujo-bt');
  const rotulo=$('seleccion-bt'), enlace=$('enlace-bt');
  const ficha=$('ficha-termico-bt');
  const entradas=new Map();
  let seleccionado, parpadeo;
  const panel=crear('div',null,'panel-bt');
  dibujo.replaceChildren(panel);
  const navegador=navegarPanel(dibujo,panel,{ajustar:$('ajustar-bt')});
  $('nombre-armario-bt').textContent=cuadro.nombre ?? 'Cuadro de térmicos · UT '+armario.serie+' · '+catalogo.coches.get(armario.coche).numero;
  function seleccionar(id, desplazar=false){
    seleccionado=id;
    for(const [clave,{pieza}] of entradas){
      const activo=clave===id;
      pieza.dataset.seleccionado=activo;
    }
    const termico=catalogo.montajes.get(id);
    const subido=termico && encendido(id);
    rotulo.textContent=termico ? termico.codigo+' · '+termico.detalle+
      (termico.orden?' · Posición '+termico.orden:'')+
      (termico.cartel?' · Cartel «'+termico.cartel+'»':'')+(subido?' · Encendido':' · Apagado') : '';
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
    enlace.hidden=Boolean(termico);
    enlace.href=destino(cuadro.id,vista,unidad);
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
  function alternar(id){
    const subido=!encendido(id);
    estados.set(id,subido);
    try { sessionStorage.setItem('termico:'+id,subido?'encendido':'apagado'); }
    catch { /* El estado sigue disponible en memoria. */ }
    entradas.get(id).actualizar();
    seleccionar(id);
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
      function actualizar(){
        const subido=encendido(id);
        pieza.setAttribute('aria-pressed',subido);
        dibujo.innerHTML=vistaFrontal({polos,subido},true);
      }
      actualizar();
      pieza.append(crear('span',cartel,'cartel-bt'),crear('span',codigo,'placa-bt'),
        dibujo,crear('span',detalle.replace(/^ALIMENTACION /,'ALIMENTA-\nCION ')
          .replace(/^(LIMPIA-|LAVA-)/,'$1\n'),'placa-bt'));
      pieza.onclick=e=>{
        if(!navegador.permiteClic(e)) return;
        const sobreCuerpo=dibujo.contains(e.target) || e.detail===0;
        if(seleccionado===id && sobreCuerpo) alternar(id);
        else seleccionar(id,!sobreCuerpo);
      };
      fila.append(pieza);
      entradas.set(id,{pieza,actualizar});
    }
    panel.append(fila);
  });

  dialogo.onclose=()=>{
    navegador.cancelar();
    parpadeo?.cancel();
  };

  if(!dialogo.open) dialogo.showModal();
  navegador.encajar(false);
  dibujo.scrollTo(0,0);
  seleccionar(entradas.has(seleccion)?seleccion:null);
  dialogo.querySelector('form button').focus({preventScroll:true});
}
