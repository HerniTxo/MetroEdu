// Los datos solo pueden referenciar constructores y visores locales registrados.
const permitidos = new Set([
  'botonera-ut500.js',
  'esfuercimetro.js',
  'inversor.js',
  'llave-cabina.js',
  'llave-de-paso.js',
  'maneta-puertas.js',
  'panel-neumatico.js',
  'palanca-acustica.js',
  'pantografo.js',
  'piloto.js',
  'presiones.js',
  'pulsador-redondo.js',
  'pulsador-torre.js',
  'pulsador.js',
  'selector-retrovisor.js',
  'selectores.js',
  'seta-emergencia.js',
  'termico.js',
  'velocimetro.js',
  'voltimetro.js',
  'zumbador.js',
]);

export function recursoModelo(nombre, version = '') {
  if (!permitidos.has(nombre)) throw Error('Modelo desconocido: ' + nombre);
  const url = new URL('../models/' + nombre, import.meta.url);
  url.search = version;
  return url.href;
}
