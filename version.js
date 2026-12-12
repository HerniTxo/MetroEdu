const button = document.querySelector('#refresh');
const badge = document.querySelector('#version');
const published = location.hostname.endsWith('.github.io');
const page = new URL(location.href);
const loaded = page.searchParams.get('rev');
const formatter = new Intl.DateTimeFormat('es-ES', {
  dateStyle: 'short', timeStyle: 'medium', timeZone: 'Europe/Madrid',
});

function reload(revision, manual = true) {
  const url = new URL(location.href);
  if (revision) url.searchParams.set('rev', revision);
  if (manual) url.searchParams.set('actualizar', Date.now());
  else url.searchParams.delete('actualizar');
  location.replace(url);
}

async function latest() {
  const response = await fetch('./version.json?t=' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout(6000) });
  if (!response.ok) throw new Error('Versión no disponible');
  const { revision, built } = await response.json();
  if (!/^[a-f0-9]{40}$/.test(revision) || !Number.isFinite(Date.parse(built))) {
    throw new Error('Versión inválida');
  }
  return { revision, built };
}

async function check(manual = false) {
  if (!published) {
    badge.textContent = 'Versión local';
    if (manual) reload();
    return !manual;
  }
  button.disabled = true;
  try {
    const { revision, built } = await latest();
    if (manual || revision !== loaded) {
      reload(revision, manual);
      return false;
    }
    badge.textContent = 'v.' + revision.slice(0, 7) + ' · ' + formatter.format(new Date(built)) + ' Madrid';
    badge.dateTime = built;
  } catch {
    badge.textContent = (loaded ? 'v.' + loaded.slice(0, 7) + ' · ' : '') + 'Sin verificar';
    if (manual) reload(loaded);
  } finally {
    button.disabled = false;
  }
  return true;
}

export function initializeVersion() {
  button.addEventListener('click', () => check(true));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !button.disabled) check();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted && !button.disabled) check();
  });
  return check();
}
