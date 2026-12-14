export function destino(id,vista='3d',unidad){
  const url=new URL('planos.html',location.href);
  url.searchParams.set('elemento',id);
  url.searchParams.set('vista',vista);
  if(unidad) url.searchParams.set('unidad',unidad);
  return url.href;
}

function enlace(texto,href){
  const a=document.createElement('a');
  a.textContent=texto;
  a.href=href;
  return a;
}

export function compartir(m,vista,unidad){
  const grupo=document.createElement('div');
  grupo.id='compartir';
  const url=destino(m.id,vista,unidad);
  const copiar=document.createElement('button');
  copiar.textContent='Copiar enlace';
  copiar.onclick=async()=>{
    try {
      await navigator.clipboard.writeText(url);
      copiar.textContent='Enlace copiado';
    } catch {
      const campo=document.createElement('input');
      campo.value=url;
      campo.readOnly=true;
      campo.setAttribute('aria-label','Enlace al montaje');
      copiar.replaceWith(campo);
      campo.select();
    }
  };
  grupo.append(copiar,enlace('Enlace directo',url));
  return grupo;
}
