import {dibujarCaraPiloto, normalizarEstadoLuz} from './piloto.js';

export function crear(T) {
  const root = new T.Group(), key = new T.Group(), guard = new T.Group(), lid = new T.Group();
  root.add(key, guard);
  guard.add(lid);
  lid.position.set(0, 2.14, 1.63);
  const dark = new T.MeshStandardMaterial({color: 0x24262c, roughness: 0.36});
  const glass = new T.MeshPhongMaterial({color: 0xe1f4ff, transparent: true, opacity: 0.18, depthWrite: false, shininess: 85});
  const edge = glass.clone();
  edge.opacity = 0.46;

  function box(parent, w, h, d, x, y, z, mat) {
    const g = new T.BoxGeometry(w, h, d), m = new T.Mesh(g, mat);
    m.position.set(x, y, z);
    parent.add(m);
    if (mat.transparent) {
      m.add(new T.LineSegments(new T.EdgesGeometry(g), new T.LineBasicMaterial({color: 0xffffff, transparent: true, opacity: 0.64})));
    }
    return m;
  }

  box(root, 5.46, 3.6, 0.79, 0, 0, 0.395, dark);
  for (const i of [-1, 1]) {
    box(root, 0.21, 3.6, 0.49, i * 2.625, 0, 1.03, dark);
    box(root, 5.05, 0.14, 0.21, 0, i * 1.73, 0.89, dark);
    box(guard, 0.61, 0.65, 1.56, i * 2.51, 2, 0.8, dark);
    box(lid, 0.10, 3.7, 0.24, i * 2.79, -2.18, 0.11, edge);
  }
  const cap = box(key, 4.85, 3.15, 0.62, 0, 0, 1.12, new T.MeshStandardMaterial());

  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 414;
  const ctx = canvas.getContext('2d');
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;

  const face = new T.Mesh(new T.PlaneGeometry(4.8, 3.1), new T.MeshBasicMaterial({map}));
  face.position.z = 1.435;
  key.add(face);

  for (const [w, r, mat] of [[5.55, 0.14, dark], [4.32, 0.31, edge]]) {
    const pin = new T.Mesh(new T.CylinderGeometry(r, r, w, 32), mat);
    pin.rotation.z = Math.PI / 2;
    lid.add(pin);
  }
  box(lid, 5.68, 3.85, 0.115, 0, -2.10, 0.23, glass);
  box(lid, 5.66, 0.1, 0.38, 0, -0.39, 0.04, edge);
  // Retorno inferior transparente hacia la base del marco
  const flange = box(lid, 5.68, 0.112, 1.05, 0, -4.049, -0.235, glass);
  flange.rotation.x = -0.06;
  box(lid, 5.78, 0.13, 0.084, 0, -4.079, -0.76, edge);
  box(lid, 5.68, 0.087, 0.10, 0, -3.99, 0.23, edge);
  const dot = new T.Mesh(new T.CylinderGeometry(0.065, 0.065, 0.028, 24), edge);
  dot.rotation.x = Math.PI / 2;
  dot.position.set(0, -3.87, 0.29);
  lid.add(dot);

  let ultimo = {};
  function aplicarLuz(encendido, p = ultimo) {
    const on = Boolean(encendido);
    cap.material.color.set(p.color);
    cap.material.emissive.set(p.color);
    cap.material.emissiveIntensity = on ? 0.65 : 0;
    dibujarCaraPiloto(ctx, 0, 0, canvas.width, canvas.height, {
      color: p.color,
      texto: p.texto,
      encendido: on,
      fuente: 'Arial, sans-serif',
      peso: '600',
    });
    map.needsUpdate = true;
  }

  function pintar(p) {
    ultimo = p;
    const estadoLuz = normalizarEstadoLuz(p);
    aplicarLuz(estadoLuz !== 'apagado', p);
    return estadoLuz;
  }

  return {root, key, guard, lid, pintar, aplicarLuz};
}

export function modelo(T, ficha) {
  const m = crear(T);
  const estadoLuz = m.pintar(ficha);
  m.root.name = ficha.id;
  m.root.userData = {
    ...ficha,
    estadoLuz,
    aplicarLuz(encendido) {
      m.aplicarLuz(encendido, ficha);
    },
    aplicarParpadeo(fase) {
      if (m.root.userData.estadoLuz === 'parpadeo') m.aplicarLuz(fase, ficha);
    },
  };
  m.guard.visible = ficha.tapa !== 'sin';
  m.lid.name = 'metacrilato';
  m.lid.rotation.x = ficha.tapa === 'abierta' ? -1.89 : 0;
  m.key.name = 'accion';
  m.key.position.z = ficha.pulsado && ficha.tapa !== 'cerrada' ? -0.31 : 0;
  return m.root;
}
