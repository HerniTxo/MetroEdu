import {destino} from './navegacion.mjs';

const normalizar=texto=>texto.normalize('NFD').replace(/\p{Diacritic}/gu,'')
  .toLowerCase().replace(/[^a-z0-9]/g,'');

export function configurarBusquedaTermicos(catalogo,{campo,lista,cuenta}){
  const termicos=[...catalogo.montajes.values()].filter(m=>m.polos).map(m=>{
    const coche=catalogo.coches.get(m.coche);
    const ubicacion='UT '+m.serie+' · '+coche.numero+(m.orden?' · Posición '+m.orden:'');
    return {
      montaje:m, ubicacion, claves:[m.id,m.codigo].map(normalizar),
      texto:normalizar([m.id,m.codigo,m.detalle,ubicacion,...m.nombresAlternativos,
        ...m.funciones,...(m.observaciones ?? [])].join(' '))
    };
  });
  function buscar(){
    const consulta=normalizar(campo.value);
    lista.replaceChildren();
    cuenta.hidden=!consulta;
    lista.hidden=true;
    if(!consulta) return;
    const palabras=campo.value.split(/\s+/).map(normalizar).filter(Boolean);
    const coincidencias=termicos.filter(t=>t.texto.includes(consulta) || palabras.every(p=>t.texto.includes(p)));
    coincidencias.sort((a,b)=>Number(b.claves.includes(consulta))-Number(a.claves.includes(consulta)));
    cuenta.textContent=coincidencias.length===1?'1 térmico':coincidencias.length+' térmicos';
    lista.hidden=!coincidencias.length;
    for(const {montaje,ubicacion} of coincidencias){
      const item=document.createElement('li');
      const enlace=document.createElement('a');
      enlace.href=destino(montaje.id,'3d');
      enlace.textContent=montaje.codigo+' · '+montaje.detalle+' · '+ubicacion;
      item.append(enlace);
      lista.append(item);
    }
  }
  campo.addEventListener('input',buscar);
  if(location.hash==='#buscador-termicos') campo.focus({preventScroll:true});
}
