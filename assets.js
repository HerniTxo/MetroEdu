// Install the import map before the browser resolves any module dependencies.
(() => {
  const entry = document.currentScript.dataset.entry;
  const url = new URL(location.href);
  const revision = url.searchParams.get('rev');
  const refresh = url.searchParams.get('actualizar');
  const token = [revision, refresh].filter(Boolean).join('-');
  const versioned = path => token ? path + '?v=' + encodeURIComponent(token) : path;
  const imports = {};
  for (const path of [
    './viewer.js', './models/electrical-panel.js', './models/bilbao-metro.js',
    './models/bilbao-cab.js', './models/coche-intermedio-3d.js', './vendor/three/three.module.min.js',
  ]) {
    imports[path] = versioned(path);
  }
  const map = document.createElement('script');
  map.type = 'importmap';
  map.textContent = JSON.stringify({ imports });
  document.head.append(map);

  function stylesheet(path) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = versioned(path);
    document.head.append(link);
  }
  stylesheet('./styles.css');
  if (entry === 'coche-3d') stylesheet('./coche-3d.css');
  const published = location.hostname.endsWith('.github.io');
  if (!published) {
    const script = document.createElement('script');
    script.type = 'module';
    script.src = versioned('./' + entry + '.js');
    document.head.append(script);
  }
  document.addEventListener('DOMContentLoaded', async () => {
    const { initializeVersion } = await import(versioned('./version.js'));
    if (await initializeVersion(published) && published) await import(versioned('./' + entry + '.js'));
  });
})();
