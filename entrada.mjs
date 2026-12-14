// Conservar enlaces históricos a fichas y permitir enlaces directos al tren.
const ficha = location.hash && !new URLSearchParams(location.search).has('elemento');
const destino = new URL(ficha ? 'catalogo.html' : 'planos.html', location.href);
destino.hash = location.hash;
if (!ficha) {
  destino.search = location.search;
  if (!destino.searchParams.has('vista')) destino.searchParams.set('vista', '3d');
}
location.replace(destino.href);
