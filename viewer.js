const MAX_ZOOM = 3;
const ZOOM_STEP = .25;
const DRAG_THRESHOLD = 6;

export function mountViewer(root, model) {
  const find = (selector) => root.querySelector(selector);
  const viewport = find('#viewport');
  const stage = find('#stage');
  const list = find('#components');
  const zoomIn = find('#zoom-in');
  const zoomOut = find('#zoom-out');
  const zoomReset = find('#zoom-reset');
  const zoomLevel = find('#zoom-level');

  find('#model-title').textContent = model.title;
  find('#model-summary').textContent = model.summary;
  find('.eyebrow').lastChild.textContent = ' ' + model.category.toLocaleUpperCase('es');
  find('#model-code').textContent = model.id;
  find('#component-count').textContent = model.components.length;
  document.title = model.title + ' · Aula Técnica';

  // Model SVG comes from authored, local modules.
  stage.innerHTML = model.svg;
  const svg = stage.querySelector('svg');
  const zones = new Map(Array.from(svg.querySelectorAll('[data-component]'),
    (zone) => [zone.dataset.component, zone]));
  const buttons = new Map();
  let selected;
  let scale = 1;
  let x = 0;
  let y = 0;
  let drag;
  let suppressClick = false;

  function updateView() {
    const { width, height } = svg.viewBox.baseVal;
    const fit = Math.min(stage.clientWidth / width, stage.clientHeight / height);
    const maxX = Math.max(0, (width * fit * scale - stage.clientWidth) / 2);
    const maxY = Math.max(0, (height * fit * scale - stage.clientHeight) / 2);
    x = Math.max(-maxX, Math.min(maxX, x));
    y = Math.max(-maxY, Math.min(maxY, y));
    svg.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    viewport.classList.toggle('zoomed', scale > 1);
    zoomLevel.value = Math.round(scale * 100) + '%';
    zoomIn.disabled = scale === MAX_ZOOM;
    zoomOut.disabled = scale === 1;
    zoomReset.disabled = scale === 1;
  }

  function zoomBy(amount) {
    const next = Math.max(1, Math.min(MAX_ZOOM, scale + amount));
    x *= next / scale;
    y *= next / scale;
    scale = next;
    updateView();
  }

  function reset() {
    scale = 1;
    x = 0;
    y = 0;
    updateView();
  }

  function revealZone(zone) {
    const bounds = viewport.getBoundingClientRect();
    const part = zone.getBoundingClientRect();
    const margin = 6;
    if (part.left < bounds.left + margin) x += bounds.left + margin - part.left;
    if (part.right > bounds.right - margin) x -= part.right - bounds.right + margin;
    if (part.top < bounds.top + margin) y += bounds.top + margin - part.top;
    if (part.bottom > bounds.bottom - margin) y -= part.bottom - bounds.bottom + margin;
    updateView();
  }

  function select(component, source) {
    if (selected) {
      buttons.get(selected).setAttribute('aria-pressed', 'false');
      zones.get(selected).setAttribute('aria-pressed', 'false');
    }
    selected = component.id;
    const button = buttons.get(selected);
    const zone = zones.get(selected);
    button.setAttribute('aria-pressed', 'true');
    zone.setAttribute('aria-pressed', 'true');
    find('#component-id').textContent = component.id;
    find('#component-type').textContent = component.type;
    find('#component-name').textContent = component.name;
    find('#component-description').textContent = component.description;

    if (source === 'list') revealZone(zone);
    if (source === 'drawing') {
      const row = button.getBoundingClientRect();
      const bounds = list.getBoundingClientRect();
      if (row.top < bounds.top) list.scrollTop += row.top - bounds.top;
      if (row.bottom > bounds.bottom) list.scrollTop += row.bottom - bounds.bottom;
    }
  }

  for (const component of model.components) {
    const { id, name } = component;
    const zone = zones.get(id);
    zone.classList.add('model-part');
    zone.setAttribute('tabindex', '0');
    zone.setAttribute('role', 'button');
    zone.setAttribute('aria-label', id + ' ' + name);
    zone.setAttribute('aria-pressed', 'false');
    zone.addEventListener('focus', () => revealZone(zone));
    zone.addEventListener('click', () => select(component, 'drawing'));
    zone.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        select(component, 'drawing');
      }
    });

    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'part-button';
    button.setAttribute('aria-pressed', 'false');
    const code = document.createElement('span');
    code.className = 'part-code';
    code.textContent = id;
    const label = document.createElement('span');
    label.textContent = name;
    const arrow = document.createElement('span');
    arrow.className = 'part-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '›';
    button.append(code, label, arrow);
    button.addEventListener('click', () => select(component, 'list'));
    item.append(button);
    list.append(item);
    buttons.set(id, button);
  }

  zoomIn.addEventListener('click', () => zoomBy(ZOOM_STEP));
  zoomOut.addEventListener('click', () => zoomBy(-ZOOM_STEP));
  zoomReset.addEventListener('click', reset);

  viewport.addEventListener('keydown', (event) => {
    const step = 38;
    switch (event.key) {
      case '+': case '=': zoomBy(ZOOM_STEP); break;
      case '-': case '−': zoomBy(-ZOOM_STEP); break;
      case '0': reset(); break;
      case 'ArrowLeft': x += step; break;
      case 'ArrowRight': x -= step; break;
      case 'ArrowUp': y += step; break;
      case 'ArrowDown': y -= step; break;
      default: return;
    }
    if (event.key.startsWith('Arrow') && scale === 1) return;
    event.preventDefault();
    updateView();
  });

  viewport.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    if (scale === 1) return;
    drag = { id: event.pointerId, startX: event.clientX, startY: event.clientY, x, y };
  });

  viewport.addEventListener('pointermove', (event) => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!suppressClick && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    if (!suppressClick) {
      suppressClick = true;
      viewport.setPointerCapture(event.pointerId);
      viewport.classList.add('dragging');
    }
    x = drag.x + dx;
    y = drag.y + dy;
    updateView();
  });

  function endDrag(event) {
    if (drag?.id !== event.pointerId) return;
    drag = undefined;
    viewport.classList.remove('dragging');
  }

  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);
  viewport.addEventListener('lostpointercapture', endDrag);
  viewport.addEventListener('pointerleave', (event) => {
    if (!viewport.hasPointerCapture(event.pointerId)) endDrag(event);
  });
  viewport.addEventListener('click', (event) => {
    if (suppressClick && event.detail > 0) event.stopPropagation();
  }, true);

  const resizeObserver = new ResizeObserver(updateView);
  resizeObserver.observe(stage);
  select(model.components[0]);
  updateView();
}
