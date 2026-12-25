export const ESTADOS_PILOTO = ['apagado', 'encendido', 'parpadeo'];

export function normalizarEstadoLuz(p) {
  if (p && ESTADOS_PILOTO.includes(p.estadoLuz)) return p.estadoLuz;
  return p?.encendido ? 'encendido' : 'apagado';
}

function normalizarLineas(texto) {
  const origen = Array.isArray(texto)
    ? texto
    : typeof texto === 'string'
      ? texto.split('|')
      : [];
  return origen.map(s => String(s ?? '').trim()).filter(Boolean).slice(0, 3);
}

function trazadoRedondeado(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function dibujarCaraPiloto(ctx, x, y, w, h, {
  color = '#e6ac21',
  texto = [],
  encendido = false,
  fuente = 'sans-serif',
  peso = '700',
} = {}) {
  const rx = Math.max(1, Math.min(w, h) * 0.025);
  const pad = Math.max(1, Math.round(Math.min(w, h) * 0.055));
  const ix = x + pad;
  const iy = y + pad;
  const iw = Math.max(2, w - pad * 2);
  const ih = Math.max(2, h - pad * 2);

  ctx.save();
  ctx.clearRect(x, y, w, h);

  // Base exterior redondeada con degradado vertical de bisel.
  trazadoRedondeado(ctx, x, y, w, h, rx);
  ctx.fillStyle = color;
  ctx.fill();

  const borde = ctx.createLinearGradient(x, y, x, y + h);
  borde.addColorStop(0, 'rgba(255,255,255,0.52)');
  borde.addColorStop(0.06, 'rgba(0,0,0,0.32)');
  borde.addColorStop(0.48, 'rgba(0,0,0,0.06)');
  borde.addColorStop(0.94, 'rgba(0,0,0,0.40)');
  borde.addColorStop(1, 'rgba(255,255,255,0.26)');
  ctx.fillStyle = borde;
  ctx.fill();

  // Superficie interior de la lente.
  ctx.fillStyle = color;
  ctx.fillRect(ix, iy, iw, ih);

  const cx = ix + iw / 2;
  const cy = iy + ih / 2;
  const radioLuz = Math.max(iw, ih) * 0.68;
  const luz = ctx.createRadialGradient(cx, cy, 0, cx, cy, radioLuz);
  if (encendido) {
    luz.addColorStop(0, 'rgba(255,255,255,0.97)');
    luz.addColorStop(0.58, 'rgba(255,255,255,0.78)');
    luz.addColorStop(1, 'rgba(255,255,255,0.30)');
  } else {
    luz.addColorStop(0, 'rgba(8,10,14,0.46)');
    luz.addColorStop(0.62, 'rgba(8,10,14,0.54)');
    luz.addColorStop(1, 'rgba(8,10,14,0.62)');
  }
  ctx.fillStyle = luz;
  ctx.fillRect(ix, iy, iw, ih);

  ctx.strokeStyle = encendido ? 'rgba(255,255,255,0.98)' : 'rgba(20,16,12,0.52)';
  ctx.lineWidth = Math.max(1, Math.min(w, h) * (encendido ? 0.026 : 0.016));
  ctx.strokeRect(ix + ctx.lineWidth / 2, iy + ctx.lineWidth / 2, iw - ctx.lineWidth, ih - ctx.lineWidth);

  // Filete superior de reflejo.
  const bLine = Math.max(1, Math.min(w, h) * 0.01);
  ctx.strokeStyle = 'rgba(255,255,255,0.44)';
  ctx.lineWidth = bLine;
  ctx.beginPath();
  ctx.moveTo(x + pad * 0.4, y + h - pad * 0.4);
  ctx.lineTo(x + pad * 0.4, y + pad * 0.35);
  ctx.lineTo(x + w - pad * 0.4, y + pad * 0.35);
  ctx.moveTo(ix + pad * 0.35, iy + pad * 0.45);
  ctx.lineTo(ix + iw - pad * 0.35, iy + pad * 0.45);
  ctx.stroke();

  // Texto nítido autoajustado dentro del área interior sin deformar.
  const lineas = normalizarLineas(texto);
  if (lineas.length) {
    const maxAncho = iw * 0.88;
    const maxAlto = ih * 0.82;
    const baseRatio = lineas.length === 1 ? 0.34 : lineas.length === 2 ? 0.27 : 0.22;
    const interlineado = 1.15;
    let tam = Math.min(ih * baseRatio, maxAlto / (lineas.length * interlineado));
    ctx.font = `${peso} ${tam}px ${fuente}`;
    let anchoMax = 0;
    for (const linea of lineas) {
      anchoMax = Math.max(anchoMax, ctx.measureText(linea).width);
    }
    if (anchoMax > maxAncho && anchoMax > 0) {
      tam *= maxAncho / anchoMax;
    }
    tam = Math.max(6, Math.floor(tam * 10) / 10);
    ctx.font = `${peso} ${tam}px ${fuente}`;
    ctx.fillStyle = '#16120e';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const paso = tam * interlineado;
    const yCentro = iy + ih / 2;
    lineas.forEach((linea, i) => {
      const ly = yCentro + (i - (lineas.length - 1) / 2) * paso;
      ctx.fillText(linea, cx, ly);
    });
  }

  ctx.restore();
}

export function dibujarCaraZumbador(ctx, x, y, w, h, {ondas = false} = {}) {
  const rx = Math.max(1, Math.min(w, h) * 0.015);
  const grosorBorde = Math.max(1.5, Math.min(w, h) * 0.026);
  const cx = x + w / 2;
  const cy = y + h / 2;
  const rExt = Math.min(w, h) * 0.072;
  const rInt = Math.min(w, h) * 0.052;

  ctx.save();
  ctx.clearRect(x, y, w, h);

  trazadoRedondeado(ctx, x + grosorBorde / 2, y + grosorBorde / 2, w - grosorBorde, h - grosorBorde, rx);
  ctx.fillStyle = '#373a3d';
  ctx.fill();
  ctx.strokeStyle = '#62666b';
  ctx.lineWidth = grosorBorde;
  ctx.stroke();

  if (ondas) {
    ctx.strokeStyle = '#dcd9d0';
    ctx.lineWidth = Math.max(1.5, Math.min(w, h) * 0.038);
    ctx.lineCap = 'round';
    for (const signo of [-1, 1]) {
      for (const [dx, dy, qx] of [
        [0.233, 0.226, 0.325],
        [0.290, 0.294, 0.417],
      ]) {
        ctx.beginPath();
        ctx.moveTo(cx + signo * dx * w, cy - dy * h);
        ctx.quadraticCurveTo(cx + signo * qx * w, cy, cx + signo * dx * w, cy + dy * h);
        ctx.stroke();
      }
    }
  }

  ctx.beginPath();
  ctx.arc(cx, cy, rExt, 0, Math.PI * 2);
  ctx.fillStyle = '#101214';
  ctx.fill();
  ctx.strokeStyle = '#606368';
  ctx.lineWidth = Math.max(1, Math.min(w, h) * 0.014);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, rInt, 0, Math.PI * 2);
  ctx.fillStyle = '#08090a';
  ctx.fill();

  ctx.restore();
}

export function modelo(T, p) {
  const group = new T.Group();
  const estadoLuz = normalizarEstadoLuz(p);
  const encendidoInicial = estadoLuz !== 'apagado';
  group.name = p.id;
  group.userData = {...p, estadoLuz};

  function pieza(name, w, h, d, z, b, color) {
    const shape = new T.Shape();
    shape.moveTo(-w / 2, -h / 2);
    shape.lineTo(w / 2, -h / 2);
    shape.lineTo(w / 2, h / 2);
    shape.lineTo(-w / 2, h / 2);
    shape.closePath();
    const geo = new T.ExtrudeGeometry(shape, {depth: d, bevelSegments: 1, bevelSize: b, bevelThickness: b * 0.65});
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({color, roughness: 0.36}));
    m.name = name;
    m.position.z = z;
    group.add(m);
    return m;
  }

  pieza('Marco', 5.36, 3.56, 0.36, 0.21, 0.32, 0x24272e);
  pieza('Junta', 5.02, 3.3, 0.04, 0.77, 0.05, 0x090909);
  const tapa = pieza('Tapa', 4.8, 3.1, 0.48, 0.89, 0.075, p.color);
  tapa.material.emissive.set(p.color);

  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 414;
  const ctx = canvas.getContext('2d');
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;

  const face = new T.Mesh(new T.PlaneGeometry(4.8, 3.1), new T.MeshBasicMaterial({map}));
  face.position.z = 1.421;
  face.name = 'Rótulo';
  group.add(face);

  function aplicarLuz(encendido) {
    const on = Boolean(encendido);
    tapa.material.emissiveIntensity = on ? 0.55 : 0;
    dibujarCaraPiloto(ctx, 0, 0, canvas.width, canvas.height, {
      color: p.color,
      texto: p.texto,
      encendido: on,
      fuente: 'Georgia, serif',
      peso: '700',
    });
    map.needsUpdate = true;
  }

  function aplicarParpadeo(fase) {
    if (group.userData.estadoLuz === 'parpadeo') aplicarLuz(fase);
  }

  group.userData.aplicarLuz = aplicarLuz;
  group.userData.aplicarParpadeo = aplicarParpadeo;
  aplicarLuz(encendidoInicial);
  return group;
}
