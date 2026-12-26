const HORAS_INSTALACION_MS = 48 * 3600_000;
const HORAS_COMPILACION_MS = 72 * 3600_000;
const CLAVE_INSTALACION = 'metroedu.demo.installTime';

export function esDemo() {
  return Boolean(globalThis.MetroEduDemo || globalThis.__METROEDU_DEMO__);
}

export function esApk() {
  return Boolean(esDemo() || globalThis.MetroEduApp || globalThis.__METROEDU_APK__);
}

function leerInstallTimeLocal(ahora) {
  try {
    const guardado = Number(localStorage.getItem(CLAVE_INSTALACION));
    if (Number.isFinite(guardado) && guardado > 0) return guardado;
    localStorage.setItem(CLAVE_INSTALACION, String(ahora));
  } catch {
    // Sin localStorage disponible se usa la hora actual en memoria.
  }
  return ahora;
}

export function infoDemo() {
  const nativo = globalThis.MetroEduDemo;
  if (nativo && typeof nativo.getRemainingMs === 'function') {
    const buildTime = Number(nativo.getBuildTime?.() ?? 0);
    const installTime = Number(nativo.getInstallTime?.() ?? 0);
    const expiresAt = Number(nativo.getExpiresAt?.() ?? 0);
    const remainingMs = Math.max(0, Number(nativo.getRemainingMs()));
    const expired = Boolean(nativo.isExpired?.() ?? remainingMs <= 0);
    return { demo: true, buildTime, installTime, expiresAt, remainingMs, expired };
  }
  const cfg = globalThis.__METROEDU_DEMO__;
  if (!cfg) {
    return { demo: false, buildTime: 0, installTime: 0, expiresAt: 0, remainingMs: Infinity, expired: false };
  }
  const ahora = Date.now();
  const buildTime = Number.isFinite(Number(cfg.buildTime)) ? Number(cfg.buildTime) : ahora;
  const installTime = Number.isFinite(Number(cfg.installTime)) ? Number(cfg.installTime) : leerInstallTimeLocal(ahora);
  const expiresAt = Math.min(installTime + HORAS_INSTALACION_MS, buildTime + HORAS_COMPILACION_MS);
  const remainingMs = Math.max(0, expiresAt - ahora);
  return { demo: true, buildTime, installTime, expiresAt, remainingMs, expired: remainingMs <= 0 };
}

export function formatearRestante(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return 'Caducada';
  if (ms < 60_000) return '< 1m';
  const totalMin = Math.floor(ms / 60_000);
  const horas = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  if (horas > 0) return `${horas}h ${String(mins).padStart(2, '0')}m`;
  return `${mins}m`;
}

export function bloquearSiCaducada() {
  if (!esDemo()) return false;
  const info = infoDemo();
  if (!info.expired) return false;
  if (!document.body) return true;
  document.documentElement.dataset.demoCaducada = '1';
  const pantalla = document.createElement('div');
  pantalla.className = 'demo-caducada';
  pantalla.setAttribute('role', 'alert');
  const tarjeta = document.createElement('div');
  tarjeta.className = 'demo-caducada-card';
  const titulo = document.createElement('h1');
  titulo.textContent = 'MetroEdu · Versión DEMO caducada';
  const texto = document.createElement('p');
  texto.textContent = 'El periodo de evaluación de esta versión DEMO ha finalizado. Solicita una nueva compilación para continuar.';
  tarjeta.append(titulo, texto);
  pantalla.append(tarjeta);
  document.body.replaceChildren(pantalla);
  return true;
}
