import * as THREE from './vendor/three/three.module.min.js';
import { makeIntermediateCar } from './models/coche-intermedio-3d.js';

const canvas = document.querySelector('#train-canvas');
const viewport = document.querySelector('#train-viewport');
const focusButton = document.querySelector('#focus-panel');
const resetButton = document.querySelector('#train-reset');
const inButton = document.querySelector('#train-in');
const outButton = document.querySelector('#train-out');
const valveList = document.querySelector('#valves');
const model = makeIntermediateCar();

function makeValveButton(index) {
  const item = document.createElement('li');
  const button = document.createElement('button');
  const label = document.createElement('span');
  const state = document.createElement('span');
  button.type = 'button';
  button.className = 'view-button valve-button';
  label.textContent = 'Válvula ' + (index + 1);
  button.setAttribute('aria-label', label.textContent);
  button.setAttribute('aria-pressed', 'false');
  state.textContent = 'Cerrada';
  button.append(label, state);
  button.addEventListener('click', () => {
    const isOpen = button.getAttribute('aria-pressed') === 'false';
    model.setValve(index, isOpen);
    button.setAttribute('aria-pressed', String(isOpen));
    state.textContent = isOpen ? 'Abierta' : 'Cerrada';
    draw();
  });
  item.append(button);
  valveList.append(item);
  return button;
}

const valveButtons = model.handles.map((_, index) => makeValveButton(index));

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
} catch {
  const status = document.querySelector('#graphics-status');
  status.textContent = 'La vista 3D necesita WebGL. Puedes probar las válvulas desde la lista.';
  status.hidden = false;
  canvas.tabIndex = -1;
  for (const button of [focusButton, resetButton, inButton, outButton]) button.disabled = true;
}

const scene = new THREE.Scene();
scene.add(model.car, new THREE.HemisphereLight(0xe4f0ff, 0x66728c, 2.4));
const key = new THREE.DirectionalLight(0xfff0e2, 2.1);
key.position.set(6, 8, 8);
scene.add(key);
const grid = new THREE.GridHelper(40, 40, 0x567088, 0x2d4559);
grid.position.y = -.025;
scene.add(grid);

const camera = new THREE.PerspectiveCamera(42, 1, .05, 120);
const target = new THREE.Vector3();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let view;
let animation = 0;
let drag;

function fittedDistance(width, minimum) {
  const halfField = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  return Math.max(minimum, width / (2 * halfField * camera.aspect));
}

function overview() {
  return { yaw: .45, pitch: .20, distance: fittedDistance(21, 17), y: 1.65, z: 0 };
}

function panelView() {
  return { yaw: 0, pitch: .04, distance: fittedDistance(4.35, 3.8), y: .68, z: 1.52 };
}

function draw() {
  if (!renderer) return;
  target.set(0, view.y, view.z);
  const radius = view.distance * Math.cos(view.pitch);
  camera.position.set(
    radius * Math.sin(view.yaw),
    view.y + view.distance * Math.sin(view.pitch),
    view.z + radius * Math.cos(view.yaw),
  );
  camera.lookAt(target);
  renderer.render(scene, camera);
}

function stopAnimation() {
  cancelAnimationFrame(animation);
  animation = 0;
}

function moveTo(destination, duration = 850, onFinish) {
  stopAnimation();
  if (duration === 0) {
    view = destination;
    draw();
    onFinish?.();
    return;
  }
  const start = { ...view };
  let time;
  const turn = Math.atan2(Math.sin(destination.yaw - start.yaw), Math.cos(destination.yaw - start.yaw));
  function step(now) {
    time ??= now;
    const progress = Math.min((now - time) / duration, 1);
    const mix = progress * progress * (3 - 2 * progress);
    for (const field of ['pitch', 'distance', 'y', 'z']) {
      view[field] = THREE.MathUtils.lerp(start[field], destination[field], mix);
    }
    view.yaw = start.yaw + turn * mix;
    if (progress === 1) view = destination;
    draw();
    if (progress < 1) {
      animation = requestAnimationFrame(step);
    } else {
      animation = 0;
      onFinish?.();
    }
  }
  animation = requestAnimationFrame(step);
}

function focusPanel() {
  viewport.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  const panel = panelView();
  const facingAway = Math.cos(view.yaw) < .5;
  const alreadyClose = view.distance < panel.distance * 1.65;
  const approach = () => moveTo(panelView(), reducedMotion.matches ? 300 : 850);

  // Leave room for the approach and clear the ends of the car when rotating.
  if (alreadyClose || facingAway) {
    const wide = overview();
    moveTo({ ...wide, yaw: 0 }, reducedMotion.matches ? 0 : 550, approach);
  } else {
    approach();
  }
}

function orbit(yaw, pitch) {
  stopAnimation();
  view.yaw += yaw;
  view.pitch = THREE.MathUtils.clamp(view.pitch + pitch, -.10, 1.35);
  draw();
}

function zoom(multiplier) {
  stopAnimation();
  const minDistance = view.z > 1 ? 2 : 5;
  view.distance = THREE.MathUtils.clamp(view.distance * multiplier, minDistance, 100);
  draw();
}

function handleTap(event) {
  const rect = canvas.getBoundingClientRect();
  pointer.set(2 * (event.clientX - rect.left) / rect.width - 1, 1 - 2 * (event.clientY - rect.top) / rect.height);
  raycaster.setFromCamera(pointer, camera);
  const [hit] = raycaster.intersectObject(model.car, true);
  if (hit && Number.isInteger(hit.object.userData.valveIndex)) {
    valveButtons[hit.object.userData.valveIndex].click();
  }
}

if (renderer) {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  function resize() {
    const { clientWidth: width, clientHeight: height } = viewport;
    const previousAspect = camera.aspect;
    camera.aspect = width / Math.max(height, 1);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    if (!view) view = overview();
    else if (camera.aspect < previousAspect) view.distance *= previousAspect / camera.aspect;
    draw();
  }
  resize();
  new ResizeObserver(resize).observe(viewport);
  focusButton.addEventListener('click', focusPanel);
  resetButton.addEventListener('click', () => moveTo(overview(), reducedMotion.matches ? 0 : 850));
  inButton.addEventListener('click', () => zoom(.83));
  outButton.addEventListener('click', () => zoom(1.2));
  canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    zoom(event.deltaY > 0 ? 1.12 : .89);
  }, { passive: false });
  canvas.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { x: event.clientX, y: event.clientY, moved: false };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!drag || !event.isPrimary) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    drag = { x: event.clientX, y: event.clientY, moved: true };
    orbit(-dx / 155, dy / 175);
  });
  canvas.addEventListener('pointerup', (event) => {
    if (!event.isPrimary) return;
    if (drag && !drag.moved) handleTap(event);
    drag = undefined;
  });
  canvas.addEventListener('lostpointercapture', () => { drag = undefined; });
  const keys = {
    ArrowLeft: () => orbit(-.12, 0),
    ArrowRight: () => orbit(.12, 0),
    ArrowUp: () => orbit(0, .10),
    ArrowDown: () => orbit(0, -.10),
    '+': () => zoom(.83),
    '-': () => zoom(1.2),
  };
  canvas.addEventListener('keydown', (event) => {
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    keys[event.key]();
  });
}
