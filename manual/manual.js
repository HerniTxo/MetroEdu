import {memoria,regreso,situar} from '../navegacion.mjs';
import {leerContenido} from '../datos/contenidos.mjs';
import {esDemo} from '../modo-demo.mjs';
const soloLectura=esDemo();
const find = id => document.getElementById(id);
import {destinos,referenciasDe} from './referencias.mjs';
const [{chapters,edition,index},referencias]=await Promise.all([
  leerContenido('manual',{cache:'no-cache'}),
  leerContenido('referencias',{cache:'no-cache'}).catch(()=>null)
]);
const query = find('query');
const series = find('series');
const results = find('results');
const reader = find('reader');
const dialog = document.querySelector('dialog');
const mobile = matchMedia('(max-width:850px)');
const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
const group = c => c.series === 'Anexos' ? c.series : 'UT ' + c.series;
let current;
let activeImage;
let words = [];

function node(tag, text = '') {
  const item = document.createElement(tag);
  item.textContent = text;
  return item;
}

function highlight(el, text) {
  const normalized = normalize(text);
  let start = 0;
  while (start < text.length) {
    const matches = words.map(word => ({word, at:normalized.indexOf(word,start)}))
      .filter(match => match.at >= 0).sort((a,b) => a.at-b.at);
    if (!matches.length) break;
    const {at,word} = matches[0];
    el.append(text.slice(start,at),node('mark',text.slice(at,at+word.length)));
    start = at+word.length;
  }
  el.append(text.slice(start));
}

const storage = soloLectura ? Promise.resolve(null) : new Promise((resolve,reject) => {
  const request = indexedDB.open('metroedu-manual',1);
  request.onupgradeneeded = () => request.result.createObjectStore('photos');
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
}).catch(() => null);

if (soloLectura) {
  find('file')?.closest('label')?.remove();
  find('undo')?.remove();
  dialog.querySelector('p')?.remove();
}

async function photo(image, replacement) {
  if (soloLectura) return;
  const db = await storage;
  if (!db) {
    find('file').disabled = true;
    dialog.querySelector('p').textContent = 'Almacenamiento local no disponible.';
    return;
  }
  const key = image.dataset.original;
  const transaction = db.transaction('photos',replacement === undefined ? 'readonly' : 'readwrite');
  const photos = transaction.objectStore('photos');
  if (replacement === null) photos.delete(key);
  else if (replacement) photos.put(replacement,key);
  const request = photos.get(key);
  transaction.onabort = () => alert('No se pudo guardar la foto en este navegador.');
  transaction.oncomplete = () => {
    if (!image.isConnected) return;
    if (image.src.startsWith('blob:')) URL.revokeObjectURL(image.src);
    image.src = request.result ? URL.createObjectURL(request.result) : key;
    if (activeImage === image) displayPhoto(image);
  };
}

function displayPhoto(image) {
  activeImage = image;
  find('large').src = image.src;
  find('large').classList.remove('enlarged');
  find('zoom').textContent = 'Ampliar';
  if (find('undo')) find('undo').hidden = !image.src.startsWith('blob:');
  if (!dialog.open) dialog.showModal();
}

find('close').onclick = () => dialog.close();
dialog.onclose = () => {activeImage = null};
find('zoom').onclick = event => {
  event.target.textContent = find('large').classList.toggle('enlarged') ? 'Ajustar' : 'Ampliar';
};
find('undo') && (find('undo').onclick = () => photo(activeImage,null));
find('file') && (find('file').onchange = async event => {
  const image = activeImage;
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  try {
    const bitmap = await createImageBitmap(file);
    bitmap.close();
    await photo(image,file);
  } catch {
    alert('Selecciona una imagen válida.');
  }
});

function addPhoto(file, label) {
  let gallery = reader.lastElementChild;
  if (!gallery.classList.contains('gallery')) {
    gallery = node('div');
    gallery.className = 'gallery';
    reader.append(gallery);
  }
  const image = new Image();
  image.loading = 'lazy';
  image.alt = label;
  image.dataset.original = edition + '/' + file;
  image.src = image.dataset.original;
  const button = node('button');
  button.append(image);
  button.onclick = () => displayPhoto(image);
  gallery.append(button);
  photo(image);
}

function addTable(rows) {
  const table = node('table');
  rows.forEach((cells,i) => {
    const row = table.insertRow();
    cells.forEach(value => {
      const cell = node(i ? 'td' : 'th');
      highlight(cell,value);
      row.append(cell);
    });
  });
  reader.append(table);
}

function show(chapter) {
  current = chapter;
  for (const image of reader.querySelectorAll('img')) {
    if (image.src.startsWith('blob:')) URL.revokeObjectURL(image.src);
  }
  reader.replaceChildren();
  if (!chapter) {
    reader.append(node('p','Sin coincidencias. Prueba otra referencia o cambia de serie.'));
    return;
  }
  const label = node('div',group(chapter));
  label.className = 'eyebrow';
  const title = node('h2');
  highlight(title,chapter.title);
  reader.append(label,title);
  let count = 0;
  for (const bloque of chapter.content) {
    const {kind,value}=bloque;
    if (kind === 'image') addPhoto(value, chapter.title+' · Imagen '+(++count));
    else if (kind === 'table') addTable(value);
    else {
      const number = value.match(/^\d+(?:\.\d+)+/)?.[0];
      const level = number ? Math.min(5, number.split('.').length + 1) : 3;
      const line = node(kind === 'heading' ? 'h' + level : 'p');
      if (value.trimEnd().endsWith(':')) line.dataset.label = '';
      line.className = kind;
      highlight(line,value);
      reader.append(line);
      const refs=referenciasDe(referencias,edition,chapter.id,bloque);
      if(refs.length){
        const grupo=node('div');
        grupo.className='referencias';
        for(const ref of refs)for(const {nombre,href} of destinos(ref)){
          const a=node('a',nombre);
          a.href=href;
          a.id='ref-'+chapter.id+'-'+ref.pagina+'-'+grupo.childElementCount+'-'+ref.texto;
          grupo.append(a);
        }
        reader.append(grupo);
      }
    }
  }
  if (index[chapter.series]) {
    const details = node('details');
    details.append(node('summary','Índice original y portada'));
    const cover = new Image();
    cover.src = edition + (chapter.series==='600'?'/34.webp':'/1.webp');
    cover.alt = 'Portada '+group(chapter);
    cover.loading = 'lazy';
    cover.style.width = '100%';
    details.append(cover);
    const lines = index[chapter.series];
    for (let i=0;i<lines.length;i++) {
      const name = lines[i];
      const number = /^\d+$/.test(lines[i+1]) ? lines[++i] : '';
      const offset = chapter.series==='600'?4:3;
      const destination = chapters.find(c => c.series===chapter.series &&
        c.content.some(block => block.source === Number(number)-offset && block.value.toString().startsWith(name.split(' ')[0])));
      const item = node(destination?'a':'p',name+(number?' · '+number:''));
      if (destination) item.href = '#'+destination.id;
      details.append(item);
    }
    reader.append(details);
  }
  for (const link of results.children) {
    if (link.hash === '#'+chapter.id) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
}

function toggle(open) {
  results.hidden = !open;
  find('toggle').setAttribute('aria-expanded',String(open));
  find('toggle').textContent = (open?'▾ ':'▸ ') + 'Índice · ' + results.childElementCount + ' apartados';
}
find('toggle').onclick = () => toggle(results.hidden);

function search(preferred) {
  words = normalize(query.value).trim().split(/\s+/).filter(Boolean);
  results.replaceChildren();
  const matches = chapters.filter(chapter => {
    if (series.value && chapter.series !== series.value) return false;
    const text = normalize([group(chapter),chapter.title,...chapter.content.filter(b=>b.kind!=='image')
      .map(b=>Array.isArray(b.value)?b.value.flat().join(' '):b.value)].join(' '));
    return words.every(word=>text.includes(word));
  });
  for (const chapter of matches) {
    const link = node('a');
    link.id='cap-'+chapter.id;
    link.href = '#'+chapter.id;
    link.append(node('small',group(chapter)),chapter.title);
    link.onclick = event => {
      if(event.metaKey||event.ctrlKey||event.shiftKey)return;
      event.preventDefault();
      history.pushState(null,'',link.hash);
      show(chapter);
      if (mobile.matches) toggle(false);
      const target = reader.querySelector('mark') || reader;
      target.scrollIntoView({block:target===reader?'start':'center'});
      guardar();
    };
    results.append(link);
  }
  toggle(true);
  show(matches.includes(preferred)?preferred:matches[0]);
}

function restore() {
  const id = location.hash.slice(1);
  const chapter = chapters.find(c => c.id===id) ||
    chapters.find(c=>c.content.some(b=>'p'+b.source===id));
  series.value = chapter?.series || '';
  query.value = '';
  search(chapter);
  if (chapter && mobile.matches) toggle(false);
}
query.oninput = series.onchange = () => search();
const guardar=memoria(()=>({id:current?.id,serie:series.value,texto:query.value,marcas:words,
  abierto:!results.hidden,indice:results.scrollTop}));
function recuperar(lectura){
  if(!lectura)return restore();
  series.value=lectura.serie;
  query.value=lectura.texto;
  search(chapters.find(c=>c.id===lectura.id));
  if(lectura.marcas?.length&&!lectura.texto){
    words=lectura.marcas;
    show(current);
  }
  toggle(lectura.abierto);
  results.scrollTop=lectura.indice;
  situar(lectura);
}
window.onpopstate=()=>recuperar(history.state?.regreso);
const anterior=regreso();
recuperar(anterior);
const resaltar=normalize(new URL(location.href).searchParams.get('resaltar')??'').trim();
if(!anterior&&resaltar&&current){
  words=[resaltar];
  show(current);
  reader.querySelector('mark')?.scrollIntoView({block:'center'});
}
