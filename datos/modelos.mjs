// Los datos solo pueden referenciar constructores y visores locales registrados.
const permitidos = new Set([
  'bombin-llave-t.js',
  'botonera-ut500.js',
  'desbloqueo-puertas.js',
  'display.js',
  'esfuercimetro.js',
  'extintor.js',
  'indicadores-redondos.js',
  'inversor.js',
  'linterna-cabina.js',
  'llave-cabina.js',
  'llave-de-paso.js',
  'maneta-puertas.js',
  'manilla-puerta.js',
  'mini-palanca.js',
  'mini-pulsador.js',
  'modo-especial.js',
  'panel-cesis-iris.js',
  'panel-neumatico.js',
  'palanca-acustica.js',
  'pantografo.js',
  'pantografo-captacion.mjs',
  'pegatina.js',
  'piloto.js',
  'presiones.js',
  'pulsador-puerta-500.js',
  'pulsador-puerta.js',
  'pulsador-redondo.js',
  'pulsador-torre.js',
  'pulsador.js',
  'reset-bateria.js',
  'selector-configurable.js',
  'selector-retrovisor.js',
  'selectores.js',
  'seta-emergencia.js',
  'tapa-extintor.js',
  'telefono-cabina.js',
  'termico-baterias.js',
  'termico.js',
  'tirador-emergencia.js',
  'velocimetro.js',
  'voltimetro-bateria.js',
  'voltimetro.js',
  'zumbador.js',
]);

export function recursoModelo(nombre, version = '') {
  if (!permitidos.has(nombre)) throw Error('Modelo desconocido: ' + nombre);
  const url = new URL('../models/' + nombre, import.meta.url);
  url.search = version;
  return url.href;
}
