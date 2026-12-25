(() => {
  document.addEventListener('gesturestart', e => e.preventDefault(), { passive: false });
  document.addEventListener('gesturechange', e => e.preventDefault(), { passive: false });
  document.addEventListener('touchmove', e => {
    if (e.touches.length > 1) e.preventDefault();
  }, { passive: false });
  const root = document.documentElement;
  const key = 'metroedu.theme';
  function apply(dark) {
    root.dataset.theme = dark ? 'dark' : 'light';
    const control = document.getElementById('dark-mode');
    if (control) control.checked = dark;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = dark ? '#101620' : '#f3f6fa';
  }
  function restore() {
    try { apply(localStorage.getItem(key) === 'dark'); }
    catch { apply(root.dataset.theme === 'dark'); }
  }
  restore();
  window.addEventListener('pageshow', restore);
  window.addEventListener('storage', restore);
  document.addEventListener('DOMContentLoaded', () => {
    const control = document.getElementById('dark-mode');
    if (!control) return;
    control.checked = root.dataset.theme === 'dark';
    control.addEventListener('change', () => {
      apply(control.checked);
      try { localStorage.setItem(key, root.dataset.theme); }
      catch { /* La preferencia solo se aplica a esta página. */ }
    });
  });
})();
