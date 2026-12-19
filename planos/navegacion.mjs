export function destino(id,vista='3d',unidad){
  const url=new URL('planos.html',location.href);
  url.searchParams.set('elemento',id);
  url.searchParams.set('vista',vista);
  if(unidad) url.searchParams.set('unidad',unidad);
  return url.href;
}
