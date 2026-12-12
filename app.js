import electricalPanel from './models/electrical-panel.js';
import bilbaoCab from './models/bilbao-cab.js';
import { trainCars } from './models/bilbao-metro.js';
import { mountViewer } from './viewer.js';

const models = [electricalPanel, ...trainCars, bilbaoCab];
const selectedId = new URLSearchParams(location.search).get('modelo');
const model = models.find(({ id }) => id === selectedId) ?? electricalPanel;
const selector = document.querySelector('#model-select');

for (const { id, title } of models) {
  selector.add(new Option(title, id, false, id === model.id));
}

selector.addEventListener('change', () => {
  const url = new URL(location.href);
  if (selector.value === electricalPanel.id) {
    url.searchParams.delete('modelo');
  } else {
    url.searchParams.set('modelo', selector.value);
  }
  location.assign(url);
});

if (model.id === 'UT-500-M' || model === bilbaoCab) {
  const link = document.querySelector('#related-view');
  const inside = model === bilbaoCab;
  link.href = '?modelo=' + (inside ? 'UT-500-M' : bilbaoCab.id);
  link.textContent = inside ? 'Ver exterior del coche motor' : 'Entrar en la cabina';
  link.hidden = false;
} else if (model.id === 'UT-500-I' || model.id === 'UT-600-I') {
  const link = document.querySelector('#related-view');
  link.href = './coche-3d.html';
  link.textContent = 'Explorar coche intermedio en 3D';
  link.hidden = false;
}

document.querySelector('#view-label').textContent = model.view ?? 'Vista frontal';
mountViewer(document, model);
