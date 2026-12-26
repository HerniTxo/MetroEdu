import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as T from '../vendor/three/three.module.min.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

// Stubs mínimos de DOM/Canvas para instanciar los módulos 3D en Node sin navegador.
const noop = () => {};
const ctx2d = () => ({
  fillRect: noop,
  strokeRect: noop,
  clearRect: noop,
  beginPath: noop,
  closePath: noop,
  moveTo: noop,
  lineTo: noop,
  arc: noop,
  arcTo: noop,
  ellipse: noop,
  rect: noop,
  roundRect: noop,
  fill: noop,
  stroke: noop,
  fillText: noop,
  strokeText: noop,
  save: noop,
  restore: noop,
  translate: noop,
  rotate: noop,
  scale: noop,
  drawImage: noop,
  setLineDash: noop,
  setTransform: noop,
  createLinearGradient: () => ({ addColorStop: noop }),
  createRadialGradient: () => ({ addColorStop: noop }),
  measureText: t => ({ width: (String(t || '')).length * 8 }),
  quadraticCurveTo: noop,
  bezierCurveTo: noop,
  clip: noop
});

if (!globalThis.document) {
  globalThis.document = {
    createElement: tag => {
      if (tag === 'canvas') return { width: 256, height: 256, getContext: ctx2d };
      return { style: {}, setAttribute: noop, appendChild: noop };
    }
  };
}
if (!globalThis.Image) {
  globalThis.Image = class {
    constructor() {
      this.width = 256;
      this.height = 256;
      this._src = '';
    }
    set src(v) {
      this._src = v;
      if (typeof this.onload === 'function') queueMicrotask(() => this.onload());
    }
    get src() {
      return this._src;
    }
    decode() {
      return Promise.resolve();
    }
  };
}
if (!globalThis.Path2D) {
  globalThis.Path2D = class {
    moveTo() {}
    lineTo() {}
    arc() {}
    closePath() {}
    bezierCurveTo() {}
    quadraticCurveTo() {}
  };
}
if (!globalThis.URL.createObjectURL) {
  globalThis.URL.createObjectURL = () => '';
}
if (!globalThis.URL.revokeObjectURL) {
  globalThis.URL.revokeObjectURL = noop;
}

const PEQUENA = { meshes: 10, tris: 1000, mats: 6 };
const COMPLEJA = { meshes: 25, tris: 3500, mats: 10 };

const args = process.argv.slice(2);
const flags = new Set(args.filter(a => a.startsWith('--')));
const targetIds = new Set(args.filter(a => !a.startsWith('--')));
const isInfo = flags.has('--info');
const isStrict = flags.has('--strict');

const fichasPath = path.join(rootDir, 'models', 'elementos.json');
const fichas = JSON.parse(fs.readFileSync(fichasPath, 'utf8'));

const seleccion = targetIds.size
  ? fichas.filter(f => targetIds.has(f.id) || (f.modulo && targetIds.has(f.modulo.replace(/\.m?js$/, ''))))
  : fichas.filter(f => f.modulo && f.modulo !== 'pegatina.js');

if (targetIds.size && !seleccion.length) {
  console.error('No se encontraron fichas para:', [...targetIds].join(', '));
  process.exit(1);
}

const results = [];

for (const f of seleccion) {
  if (!f.modulo || f.modulo === 'pegatina.js') continue;
  const modPath = path.join(rootDir, 'models', f.modulo);
  const fileKb = fs.existsSync(modPath) ? +(fs.statSync(modPath).size / 1024).toFixed(1) : 0;
  try {
    const mod = await import(new URL(`../models/${f.modulo}`, import.meta.url).href);
    const fn = mod.modelo || mod.default;
    if (typeof fn !== 'function') {
      results.push({ id: f.id, mod: f.modulo, kb: fileKb, err: 'Sin export modelo()' });
      continue;
    }
    const raw = await fn(T, f);
    const obj = raw?.isObject3D ? raw : raw?.raiz?.isObject3D ? raw.raiz : null;
    if (!obj) {
      results.push({ id: f.id, mod: f.modulo, kb: fileKb, err: 'Retorno sin Object3D' });
      continue;
    }
    let meshes = 0;
    let instanced = 0;
    let tris = 0;
    const mats = new Set();
    const geos = new Set();
    const texs = new Set();
    obj.traverse(n => {
      if (n.isInstancedMesh) {
        instanced++;
        meshes++;
        const g = n.geometry;
        if (g) {
          geos.add(g);
          const t = g.index ? g.index.count / 3 : (g.attributes.position?.count || 0) / 3;
          tris += t * n.count;
        }
      } else if (n.isMesh) {
        meshes++;
        const g = n.geometry;
        if (g) {
          geos.add(g);
          const t = g.index ? g.index.count / 3 : (g.attributes.position?.count || 0) / 3;
          tris += t;
        }
      }
      if (n.material) {
        const ms = Array.isArray(n.material) ? n.material : [n.material];
        for (const m of ms) {
          mats.add(m);
          if (m.map) texs.add(m.map);
        }
      }
    });
    const over = [];
    if (meshes > COMPLEJA.meshes) over.push('mallas');
    if (tris > COMPLEJA.tris) over.push('tris');
    if (mats.size > COMPLEJA.mats) over.push('mats');
    const estado = over.length
      ? `EXCEDE (${over.join('+')})`
      : meshes <= PEQUENA.meshes && tris <= PEQUENA.tris && mats.size <= PEQUENA.mats
        ? 'OK pequeña'
        : 'OK compleja';
    results.push({
      id: f.id,
      mod: f.modulo,
      kb: fileKb,
      meshes,
      inst: instanced,
      tris: Math.round(tris),
      geos: geos.size,
      mats: mats.size,
      texs: texs.size,
      estado,
      excede: over.length > 0
    });
  } catch (e) {
    results.push({ id: f.id, mod: f.modulo, kb: fileKb, err: e.message.slice(0, 60) });
  }
}

results.sort((a, b) => (b.tris || 0) - (a.tris || 0));

const tabla = results.map(r => r.err
  ? { id: r.id, mod: r.mod, kb: r.kb, estado: `ERROR: ${r.err}` }
  : {
      id: r.id,
      mod: r.mod,
      kb: r.kb,
      mallas: r.meshes,
      inst: r.inst,
      tris: r.tris,
      geos: r.geos,
      mats: r.mats,
      texs: r.texs,
      estado: r.estado
    });

console.table(tabla);

const ok = results.filter(r => !r.err);
const errores = results.filter(r => r.err);
const excedidos = ok.filter(r => r.excede);
const med = arr => {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
};

console.log(
  `Resumen: ${ok.length} medidos, ${errores.length} con error de entorno, ` +
  `mediana ${med(ok.map(r => r.meshes))} mallas / ${med(ok.map(r => r.tris))} tris, ` +
  `${excedidos.length} sobre presupuesto complejo ` +
  `(≤${COMPLEJA.meshes} mallas, ≤${COMPLEJA.tris} tris, ≤${COMPLEJA.mats} mats).`
);

if (!isInfo && excedidos.length && (targetIds.size > 0 || isStrict)) {
  console.error('Modelos fuera de presupuesto:', excedidos.map(r => `${r.id} (${r.estado})`).join(', '));
  process.exit(1);
}
