const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const errors = [];
const readJson = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const kinds = new Set(['heading', 'image', 'step', 'table', 'text', 'warning']);

function checkIds(items, label) {
  const ids = new Set();
  for (const { id } of items) {
    if (typeof id !== 'string' || !/^[\w-]+$/.test(id)) {
      errors.push(`${label}: identificador inválido ${id}`);
    } else if (ids.has(id)) {
      errors.push(`${label}: identificador duplicado ${id}`);
    }
    ids.add(id);
  }
}

function checkFile(folder, name, label) {
  if (typeof name !== 'string' || !name || /[\\/:]/.test(name) ||
      !fs.readdirSync(path.join(root, folder), { withFileTypes: true })
        .some(entry => entry.isFile() && entry.name === name)) {
    errors.push(`${label}: no existe ${folder}/${name} (comprueba mayúsculas y extensión)`);
  }
}

const guide = readJson('manual/guia.json');
const elements = readJson('models/elementos.json');
const imageFolder = `manual/${guide.edition}`;
checkIds(guide.chapters, 'Guía');
checkIds(elements, 'Catálogo');

for (const chapter of guide.chapters) {
  for (const [index, block] of chapter.content.entries()) {
    const label = `Guía ${chapter.id}, bloque ${index + 1}`;
    if (!kinds.has(block.kind)) errors.push(`${label}: tipo desconocido ${block.kind}`);
    if (!Number.isInteger(block.source) || block.source < 1) {
      errors.push(`${label}: página de origen inválida`);
    }
    if (block.kind === 'image') checkFile(imageFolder, block.value, label);
  }
}
for (const series of Object.keys(guide.index)) {
  checkFile(imageFolder, series === '600' ? '34.webp' : '1.webp', `Portada ${series}`);
}

for (const element of elements) {
  const label = `Catálogo ${element.id}`;
  const series = element.series;
  if (!Array.isArray(series) || !series.length || new Set(series).size !== series.length ||
      series.some(value => !Number.isInteger(value) || value <= 0)) {
    errors.push(`${label}: indica una o más series numéricas sin duplicados`);
  }
  if (element.visor) checkFile('models', element.visor, label);
  else checkFile('models', element.modulo, label);
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Contenido válido: ${guide.chapters.length} capítulos y ${elements.length} fichas.`);
}
