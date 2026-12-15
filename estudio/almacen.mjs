// Almacenamiento en navegador (IndexedDB) y enlace opcional con la carpeta local .metroedu-estudio.
const DB_NOMBRE = 'metroedu-estudio';
const STORE_NOTAS = 'notas';
const STORE_CONFIG = 'config';
const CLAVE_CARPETA = 'carpeta';
const CLAVE_ENCUADRES = 'estudioEncuadres';

function abrirDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NOMBRE, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NOTAS)) db.createObjectStore(STORE_NOTAS, { keyPath: 'id' });
      if (!db.objectStoreNames.contains(STORE_CONFIG)) db.createObjectStore(STORE_CONFIG);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function transaccion(store, mode, fn) {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, mode);
    const req = fn(tx.objectStore(store));
    tx.oncomplete = () => { db.close(); resolve(req?.result); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

export async function cargarNotasNavegador() {
  try { return (await transaccion(STORE_NOTAS, 'readonly', s => s.getAll())) || []; }
  catch { return []; }
}

export async function guardarNotaNavegador(note) {
  await transaccion(STORE_NOTAS, 'readwrite', s => s.put(note));
  return note;
}

export async function leerCarpetaGuardada() {
  try { return await transaccion(STORE_CONFIG, 'readonly', s => s.get(CLAVE_CARPETA)); }
  catch { return null; }
}

export async function guardarCarpeta(handle) {
  try { await transaccion(STORE_CONFIG, 'readwrite', s => s.put(handle, CLAVE_CARPETA)); }
  catch {}
}

export async function leerNotasCarpeta(handle) {
  const lista = [];
  for await (const [nombre, entrada] of handle.entries()) {
    if (entrada.kind !== 'file' || !nombre.endsWith('.json')) continue;
    try {
      const file = await entrada.getFile();
      const nota = JSON.parse(await file.text());
      if (nota?.id && nota?.texto) lista.push(nota);
    } catch {}
  }
  return lista;
}

export async function escribirNotaCarpeta(handle, note) {
  const file = await handle.getFileHandle(note.id + '.json', { create: true });
  const writable = await file.createWritable();
  await writable.write(JSON.stringify(note, null, 2));
  await writable.close();
}

export function cargarEncuadresLocales(base) {
  try {
    const extra = JSON.parse(localStorage.getItem(CLAVE_ENCUADRES) || '{}');
    const resultado = { ...base };
    for (const [k, v] of Object.entries(extra)) {
      if (v === null) delete resultado[k];
      else resultado[k] = v;
    }
    return resultado;
  } catch {
    return { ...base };
  }
}

export function guardarEncuadreLocal(base, clave, vista) {
  let extra = {};
  try { extra = JSON.parse(localStorage.getItem(CLAVE_ENCUADRES) || '{}'); } catch {}
  if (vista === null) extra[clave] = null;
  else extra[clave] = vista;
  localStorage.setItem(CLAVE_ENCUADRES, JSON.stringify(extra));
  return cargarEncuadresLocales(base);
}
