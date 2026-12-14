import {memoria,regreso,situar} from './navegacion.mjs';
import {crearIndice,buscar} from './datos/busqueda.mjs';

const $=id=>document.getElementById(id);
const form=$('filtros'),lista=$('resultados');
const campos=['q','serie','coche','tipo'];
const lote=20;
let indice,resultados,mostrados=0;
function nodo(tag,texto){
  const n=document.createElement(tag);
  n.textContent=texto;
  return n;
}
function enlace(fila,texto){
  const a=nodo('a',texto);
  a.href=fila.href;
  a.id='ir-'+fila.id;
  return a;
}
function mostrar(hasta,abiertos=[]){
  for(const item of resultados.slice(mostrados,hasta)){
    const card=nodo('article','');
    card.className='card';
    const varios=item.instalaciones.length>1;
    const contexto=varios?'':item.info;
    card.append(nodo('small',[item.tipo,contexto].filter(Boolean).join(' · ')));
    const titulo=nodo('h2','');
    titulo.append(varios?item.nombre:enlace(item,item.nombre));
    card.append(titulo);
    if(item.fragmento)card.append(nodo('p',item.fragmento));
    if(varios){
      const grupo=nodo('details','');
      grupo.id='grupo-'+item.grupo;
      grupo.append(nodo('summary',item.instalaciones.length+' ubicaciones'));
      function desplegar(){
        if(grupo.open&&grupo.childElementCount===1){
          for(const m of item.instalaciones)grupo.append(enlace(m,m.info));
        }
      }
      grupo.ontoggle=desplegar;
      grupo.open=abiertos.includes(grupo.id);
      desplegar();
      card.append(grupo);
    }
    lista.append(card);
    mostrados++;
  }
  $('mas').hidden=mostrados>=resultados.length;
}
function actualizar(estado){
  const filtros=Object.fromEntries(new FormData(form));
  const url=new URL(location.href);
  for(const [k,v] of Object.entries(filtros)){
    if(v)url.searchParams.set(k,v);
    else url.searchParams.delete(k);
  }
  history.replaceState(history.state,'',url);
  resultados=buscar(indice,filtros);
  mostrados=0;
  lista.replaceChildren();
  $('cuenta').textContent=resultados.length?resultados.length+(resultados.length===1?' resultado':' resultados'):
    'Sin resultados. Prueba otra referencia o quita algún filtro.';
  mostrar(estado?.mostrados||lote,estado?.abiertos);
  situar(estado);
}
try{
  indice=await crearIndice();
  const coches=[...new Set(indice.map(i=>i.coche).filter(Boolean))].sort();
  for(const coche of coches)$('coche').add(new Option(coche,coche));
  const params=new URLSearchParams(location.search);
  for(const campo of campos)if(params.has(campo))$(campo).value=params.get(campo);
  form.onsubmit=e=>e.preventDefault();
  form.oninput=()=>actualizar();
  form.onreset=()=>queueMicrotask(()=>{$('q').focus();actualizar();});
  $('mas').onclick=()=>mostrar(mostrados+lote);
  memoria(()=>({mostrados,abiertos:[...lista.querySelectorAll('details[open]')].map(e=>e.id)}));
  actualizar(regreso());
}catch(e){
  console.error(e);
  $('cuenta').textContent='No se pudo cargar el índice. Actualiza la página para volver a intentarlo.';
}
