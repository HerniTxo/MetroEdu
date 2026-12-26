import {esDemo} from './modo-demo.mjs';

// Los enlaces históricos de la galería conservan la pieza y el encuadre.
const ficha=!esDemo()&&(location.pathname.endsWith('/catalogo.html')||
  (location.hash&&!new URLSearchParams(location.search).has('elemento')));
const destino=new URL(ficha?'catalogo/':'planos.html',location.href);
destino.search=location.search;
destino.hash=ficha&&location.hash?location.hash+'/Prueba':location.hash;
if(!ficha&&!destino.searchParams.has('vista'))destino.searchParams.set('vista','3d');
location.replace(destino.href);
