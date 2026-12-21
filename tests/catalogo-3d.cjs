const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {spawn} = require('node:child_process');
const {once} = require('node:events');

(async () => {
  const {referencias} = await import('../catalogo/referencias.mjs');
  const indice = referencias(new Map([['1.1', {name: 'Panel', userData: {componente: 'panel'}}],
    ['1.2', {name: 'Tapa', userData: {componente: 'tapa'}}]]), '3D');
  const v = {};
  const nota = {parte: '1.1', rutaParte: 'tapa', filtros: {hidden: ['panel'], ghost: ['tapa'], solo: 'tapa'}};
  assert.deepEqual(indice.restaurar(nota, v), {seleccion: '1.2', falta: false});
  assert.deepEqual(v, {hidden: ['1.1'], ghost: ['1.2'], solo: '1.2'});
  assert.equal(indice.restaurar({...nota, rutaParte: 'anterior'}, v).falta, true);
  assert.deepEqual(v, {hidden: [], ghost: [], solo: ''});
  assert.equal(indice.restaurar({parte: '1.2', componente: 'Tapa · 1.2'}, v).seleccion, '1.2');
  assert.equal(indice.restaurar({parte: '1.2', componente: 'Panel · 1.2'}, v).falta, true);
  const lote = (ids, partes) => ({name: 'lote', userData: {ids, componentes: partes}});
  const coche = referencias(new Map([['1.4', lote(['p2', 'p1'], ['hoja', 'hoja'])]]), 'Coche');
  const impacto = {montaje: 'p1', rutaParte: 'hoja'};
  assert.equal(coche.restaurar({parte: '1.2', impacto}, {}).seleccion, '1.4');
  assert.equal(coche.restaurar({parte: '1.4', impacto: {...impacto, rutaParte: 'antigua'}}, {}).falta, true);
  const loteAnonimo = ids => ({...lote(ids, ['hoja', 'hoja']), name: '', isInstancedMesh: true, count: 2,
    type: 'Mesh', material: {}, position: {toArray: () => []}, quaternion: {toArray: () => []}, scale: {toArray: () => []}});
  const indiceLote = ids => referencias(new Map([['1.4', loteAnonimo(ids)]]), 'Coche');
  const inicial = indiceLote(['p1', 'p2']);
  const nuevo = indiceLote(['p2', 'p1']);
  assert.equal(inicial.ruta('1.4'), nuevo.ruta('1.4'));
  const filtros = {solo: 'Mesh,2,,p1,p2', hidden: [], ghost: []};
  const estadoAnterior = {};
  assert.equal(inicial.restaurar({filtros}, estadoAnterior).falta, false);
  assert.equal(estadoAnterior.solo, '1.4');

  const server = spawn('python', ['-B', '-c', `
import importlib.util
from functools import partial
spec=importlib.util.spec_from_file_location('dev_server','tools/dev-server.py')
s=importlib.util.module_from_spec(spec)
spec.loader.exec_module(s)
with s.DevServer(('127.0.0.1',0),partial(s.DevHandler,directory=s.ROOT)) as http:
    print('127.0.0.1:'+str(http.server_port),flush=True)
    http.serve_forever()
`]);
  server.stderr.resume();
  let browser;
  try {
    const [host] = await Promise.race([once(server.stdout, 'data'), once(server, 'exit').then(() => { throw Error('Servidor no disponible'); })]);
    const origin = 'http://' + host.toString().trim();
    const base = origin + '/catalogo/';
    browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH, args: ['--enable-unsafe-swiftshader']});
    const errors = [];

    const p = await browser.newPage();
    p.setDefaultTimeout(6000);
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(base);
    await p.waitForSelector('#image canvas');
    assert.equal(await p.locator('#editMode,#review,#pending,#notes,#backlog').count(), 0);
    await p.click('#views button:text("Prueba")');
    await p.waitForSelector('#vista canvas');
    assert.equal(await p.locator('iframe').count(), 0);
    await p.click('#queue');
    await p.waitForURL(origin + '/revisiones.html');
    await p.waitForSelector('#lista-revisiones li');
    assert.deepEqual(await p.locator('#lista-revisiones li').evaluateAll(filas=>filas.map(fila=>fila.id)), [
      'ut500-m-fila-3', 'ut550-m-alumbrado-exterior', 'ut600-m-sin-rotulo', 'ut600-n-06q03', 'R18',
      'animacion-aproximar-tren', 'buscador-volver-posicion-manual'
    ]);

    for (const id of ['velocimetro', 'presiones', 'esfuercimetro', 'voltimetro', 'botonera-ut500', 'inversor-individual', 'alojamiento-inversor']) {
      await p.goto(base + '#' + id + '/3D');
      await p.reload();
      await p.waitForSelector('#image canvas');
      assert.equal(await p.locator('#views button:text("2D")').count(), 0);
      assert.ok(await p.locator('#part option').count() > 3);
    }

    await p.setViewportSize({width: 375, height: 812});
    await p.goto(base + '#revisiones');
    await p.waitForURL(origin + '/revisiones.html');
    await p.waitForSelector('#lista-revisiones li');

    await p.goto(base + '#ut500-m1-tertulia-1-izq-banco-e1/3D');
    await p.reload();
    await p.waitForURL(/banco-.*\/3D$/);
    await p.fill('#upholsteryColor', '#b91c1c');
    await p.click('#views button:text("Coche")');
    await p.waitForURL(/banco-.*\/Coche$/);
    assert.equal(await p.inputValue('#upholsteryColor'), '#b91c1c');
    assert.match(await p.innerText('#selectedName'), /Asiento doble/);
    await p.click('#clearPart');
    assert.ok(await p.isHidden('#openPart'));
    await p.click('#locate');
    assert.ok(await p.isVisible('#openPart'));
    await p.click('#inside');
    assert.equal(await p.getAttribute('[data-layer=techo]', 'aria-pressed'), 'false');
    assert.match(await p.textContent('#cost'), /triángulos/);
    const banco = await p.evaluate(async () => {
      const v = await import('/catalogo/visor.mjs');
      for (let y = 44; y < 56; y++) for (let x = 28; x < 70; x++) {
        const id = v.pick(x / 100, y / 100).montaje;
        if (id?.includes('banco')) return {id, x, y};
      }
    });
    assert.ok(banco);
    const stage = await p.locator('#stage').boundingBox();
    await p.mouse.click(stage.x + stage.width * banco.x / 100, stage.y + stage.height * banco.y / 100);
    assert.ok(p.url().endsWith('/Coche'));
    assert.match(await p.innerText('#selectedName'), /Asiento doble/);
    await p.click('#openPart');
    await p.waitForURL(u => u.hash === '#' + banco.id + '/3D');
    await p.click('#views button:text("Volver al coche")');
    assert.equal(await p.getAttribute('[data-layer=techo]', 'aria-pressed'), 'false');
    assert.match(await p.innerText('#selectedName'), /Asiento doble/);
    await p.mouse.dblclick(stage.x + stage.width * banco.x / 100, stage.y + stage.height * banco.y / 100);
    await p.waitForURL(u => u.hash === '#' + banco.id + '/3D');
    await p.click('#views button:text("Volver al coche")');
    await p.click('#reset');
    assert.equal(await p.getAttribute('[data-layer=techo]', 'aria-pressed'), 'true');
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

    const touch = await browser.newPage({hasTouch: true, viewport: {width: 375, height: 812}});
    await touch.goto(base + '#' + banco.id + '/Coche');
    await touch.tap('#inside');
    const punto = await touch.evaluate(async () => {
      const v = await import('/catalogo/visor.mjs');
      const r = document.getElementById('stage').getBoundingClientRect();
      for (let y = 44; y < 56; y++) for (let x = 28; x < 70; x++) {
        const px = Math.round(r.x + r.width * x / 100), py = Math.round(r.y + r.height * y / 100);
        const id = v.pick((px - r.x) / r.width, (py - r.y) / r.height).montaje;
        if (id?.includes('banco')) return {id, px, py};
      }
    });
    assert.ok(punto);
    await touch.touchscreen.tap(punto.px, punto.py);
    assert.ok(touch.url().endsWith('/Coche'));
    await touch.touchscreen.tap(punto.px, punto.py);
    await touch.waitForURL(u => u.hash === '#' + punto.id + '/3D', {timeout: 5000});
    await touch.close();

    const faltan = await p.evaluate(async () => {
      const T = await import('/vendor/three/three.module.min.js');
      const {leerContenido} = await import('/datos/contenidos.mjs');
      const {crearCatalogo} = await import('/planos/catalogo.mjs');
      const {coleccion} = await import('/datos/coleccion.mjs');
      const {montarTren} = await import('/planos/trenes.mjs');
      const d = await leerContenido('trenes'), cat = crearCatalogo(d, await leerContenido('biblioteca'));
      const montajes = coleccion(cat, d).flatMap(f => f.montajes);
      const sinLimites = [];
      for (const id of cat.coches.keys()) {
        const unidad = [...cat.unidades.values()].find(u => u.coches.some(c => c.id === id));
        const tren = montarTren(T, d, cat, unidad, id);
        for (const m of montajes.filter(m => m.coche === id)) {
          if (!tren.limites.has(m.id) || tren.limites.get(m.id).isEmpty()) sinLimites.push(m.id);
        }
        tren.liberar();
      }
      return sinLimites;
    });
    assert.deepEqual(faltan, []);

    await p.goto(base + '#ut500-n2-bf-n/3D');
    await p.reload();
    const encuadre = () => p.evaluate(async () => {
      const {view} = await import('/catalogo/visor.mjs');
      return [view.yaw, view.pitch];
    });
    await p.waitForSelector('#views button:text-is("Panel Neumático")');
    await p.waitForSelector('#image canvas');
    assert.match(await p.locator('#installation option:checked').innerText(), /Con bomba/);
    assert.equal(await p.inputValue('#motorVariant'), 'con');
    await p.selectOption('#motorVariant', 'sin');
    await p.waitForURL(/ut500-.*-bf-[mr]\/3D$/);
    assert.equal(await p.inputValue('#motorVariant'), 'sin');
    await p.selectOption('#motorVariant', 'con');
    await p.waitForURL(/ut500-n2-bf-n\/3D$/);
    const bloque = await encuadre();
    assert.ok(bloque[1] < 0);
    await p.click('#views button:text-is("Panel Neumático")');
    await p.waitForURL(/bf-n-panel\/3D$/);
    const panel = await encuadre();
    assert.deepEqual(panel, bloque);
    await p.click('#views button:text-is("Bloque neumático")');
    await p.waitForURL(/bf-n\/3D$/);

    await p.close();
    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    server.kill();
  }
})();
