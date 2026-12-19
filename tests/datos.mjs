import assert from 'node:assert/strict';
import {leerContenido, proveedorEstatico} from '../datos/contenidos.mjs';
import {recursoModelo} from '../datos/modelos.mjs';

for (const ficha of await leerContenido('biblioteca')) {
  const ruta = recursoModelo(ficha.modulo ?? ficha.visor, '?v=20');
  assert.equal(new URL(ruta).search, '?v=20');
}
assert.throws(() => recursoModelo('../catalogo/prueba.mjs'), /desconocido/);
await leerContenido('interiores');
await leerContenido('encuadres');

const leer = proveedorEstatico(new URL('https://example.org/MetroEdu/'));
const original = globalThis.fetch;
try {
  globalThis.fetch = async (url, opciones) => {
    assert.equal(url.href, 'https://example.org/MetroEdu/planos/encuadres.json?v=20');
    assert.equal(opciones.cache, 'no-store');
    return Response.json({});
  };
  await leer('encuadres', {version:'?v=20', cache:'no-store'});
  globalThis.fetch = async () => Response.json({puerta:{zoom:0}});
  await assert.rejects(leer('encuadres'), /Formato/);
  await assert.rejects(leer('interiores'), /Formato/);
  globalThis.fetch = async () => new Response(null, {status:404});
  await assert.rejects(leer('manual'), /HTTP 404/);
  globalThis.fetch = async () => { throw new TypeError('Sin red'); };
  await assert.rejects(leer('trenes'), /Sin red/);
} finally {
  globalThis.fetch = original;
}
