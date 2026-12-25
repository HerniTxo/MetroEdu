const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { chromium } = require('playwright');

(async () => {
  const servidor = spawn('python', ['-u', '-m', 'http.server', '0', '--bind', '127.0.0.1']);
  servidor.stderr.resume();
  let navegador;
  try {
    const [salida] = await Promise.race([
      once(servidor.stdout, 'data'),
      once(servidor, 'exit').then(() => { throw Error('Servidor local no disponible'); })
    ]);
    const [, puerto] = String(salida).match(/port (\d+)/);
    navegador = await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--enable-unsafe-swiftshader']
    });
    const pagina = await navegador.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1.5 });
    await pagina.addInitScript(() => {
      // Leer los píxeles transparentes del lienzo después de que se haya pintado.
      const getContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(tipo, opciones) {
        return getContext.call(this, tipo, tipo === 'webgl2' ? {...opciones, preserveDrawingBuffer: true} : opciones);
      };
    });
    async function comprobar(contenedor, ficha) {
      const canvas = pagina.locator(contenedor + ' canvas');
      await canvas.waitFor();
      const datos = await canvas.evaluate(canvas => {
        const marco = canvas.parentElement.getBoundingClientRect();
        const rect = canvas.getBoundingClientRect();
        const gl = canvas.getContext('webgl2');
        const ancho = gl.drawingBufferWidth, alto = gl.drawingBufferHeight;
        const pixeles = new Uint8Array(ancho * alto * 4);
        gl.readPixels(0, 0, ancho, alto, gl.RGBA, gl.UNSIGNED_BYTE, pixeles);
        let izq = ancho, der = -1, abajo = alto, arriba = -1;
        for (let y = 0; y < alto; y++) {
          for (let x = 0; x < ancho; x++) {
            if (pixeles[(y * ancho + x) * 4 + 3] < 16) continue;
            izq = Math.min(izq, x);
            der = Math.max(der, x);
            abajo = Math.min(abajo, y);
            arriba = Math.max(arriba, y);
          }
        }
        return {
          bordes: ['top', 'left', 'bottom', 'right'].map(lado => Math.abs(marco[lado] - rect[lado])),
          ancho, alto, anchoEsperado: Math.floor(canvas.clientWidth * devicePixelRatio),
          altoEsperado: Math.floor(canvas.clientHeight * devicePixelRatio),
          margen: Math.min(izq, ancho - 1 - der, abajo, alto - 1 - arriba),
          ocupacion: Math.max((der - izq + 1) / ancho, (arriba - abajo + 1) / alto)
        };
      });
      assert.ok(datos.bordes.every(diferencia => diferencia < 1), ficha + ' debe llenar el visor');
      assert.deepEqual([datos.ancho, datos.alto], [datos.anchoEsperado, datos.altoEsperado], ficha);
      assert.ok(datos.margen >= 2 && datos.ocupacion > .73, ficha + ' debe verse entero y bien aprovechado: ' + JSON.stringify(datos));
    }

    const ids = ['telefono-cabina', 'linterna-cabina', 'pegatina-freno-estacionamiento-liberado', 'pegatina-seguridad-puerta', 'modo-socorro', 'modo-degradado', 'enchufe-con-tapa', 'botonera-puertas-pasajeros', 'selector-persiana', 'panel-iris-550', 'manipulador-ut500', 'linea-pilotos-pupitre'];
    const solo3D = ['pupitre-ut500', 'ikusi-ut500', 'tetra-ut500', 'iris-ut500'];
    for (const modo of ['Prueba', '3D']) {
      const contenedor = modo === 'Prueba' ? '#vista' : '#image';
      for (const id of modo === '3D' ? [...ids, ...solo3D] : ids) {
        await pagina.setViewportSize({width: 1280, height: 900});
        await pagina.goto('http://127.0.0.1:' + puerto + '/catalogo/?modo=' + modo + '&ficha=' + id + '#' + id + '/' + modo);
        await pagina.waitForURL(new RegExp('#' + id + '/' + modo + '(/(con-base|apilada))?$'));
        if (modo === 'Prueba') assert.equal(await pagina.locator('#rotulo').isVisible(), false, id);
        const composiciones = id === 'linterna-cabina'
          ? ['con-base', 'suelta']
          : id === 'linea-pilotos-pupitre'
            ? ['apilada', 'horizontal', 'izquierda']
            : [''];
        for (const composicion of composiciones) {
          if (composicion === 'suelta') {
            await pagina.getByRole('button', {name: 'Linterna suelta'}).click();
            await pagina.waitForURL(/\/suelta$/);
          } else if (composicion === 'horizontal') {
            await pagina.getByRole('button', {name: 'Línea completa'}).click();
            await pagina.waitForURL(/\/horizontal$/);
          } else if (composicion === 'izquierda') {
            await pagina.getByRole('button', {name: 'Bloque izquierdo'}).click();
            await pagina.waitForURL(/\/izquierda$/);
          }
          for (const [width, height] of [[1280, 900], [390, 844], [844, 390]]) {
            await pagina.setViewportSize({width, height});
            await pagina.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
            await comprobar(contenedor, [modo, id, composicion, width, height].join(' '));
            if (modo === 'Prueba' && id === 'selector-persiana') {
              const neutro = pagina.getByRole('button', {name:'0', exact:true});
              for (const nombre of ['Subir', 'Bajar']) {
                const boton = pagina.getByRole('button', {name:nombre, exact:true});
                await boton.focus();
                await pagina.keyboard.down('Space');
                assert.equal(await boton.getAttribute('aria-pressed'),'true');
                assert.equal(await neutro.getAttribute('aria-pressed'),'false');
                await pagina.waitForTimeout(330); // Medir con el selector girado hasta su tope.
                await comprobar(contenedor, id + ' en ' + nombre);
                await pagina.keyboard.up('Space');
                assert.equal(await neutro.getAttribute('aria-pressed'),'true');
                assert.equal(await boton.getAttribute('aria-pressed'),'false');
              }
            }
            if (modo === 'Prueba' && id === 'botonera-puertas-pasajeros') {
              const detalle = pagina.locator('#teclas-alternativas');
              await detalle.locator('summary').click();
              const teclas = await detalle.getByRole('button').all();
              assert.equal(teclas.length, 4);
              for (const tecla of teclas) {
                await tecla.focus();
                await pagina.keyboard.down('Space');
                assert.equal(await tecla.getAttribute('aria-pressed'), 'true');
                await pagina.keyboard.up('Space');
                assert.equal(await tecla.getAttribute('aria-pressed'), 'false');
              }
              await detalle.locator('summary').click();
            }
            if (modo === 'Prueba' && id === 'enchufe-con-tapa') {
              const tapa = pagina.locator('#tapa-abatible');
              await pagina.locator('#vista canvas').click();
              assert.equal(await tapa.getAttribute('aria-expanded'), 'true');
              await pagina.waitForTimeout(330); // Medir con la tapa al final de su recorrido.
              await comprobar(contenedor, id + ' con tapa levantada');
              await tapa.click();
              assert.equal(await tapa.getAttribute('aria-expanded'), 'false');
              await pagina.waitForTimeout(330);
            }
            if (modo === 'Prueba' && ['modo-socorro', 'modo-degradado'].includes(id)) {
              const tapa = pagina.locator('#tapa-abatible');
              const posiciones = pagina.locator('#posiciones-giro button');
              assert.equal(await posiciones.last().isDisabled(), true);
              await tapa.click();
              for (const posicion of (await posiciones.all()).slice(1)) {
                await posicion.click();
                assert.equal(await posicion.getAttribute('aria-pressed'), 'true');
                assert.equal(await tapa.isDisabled(), true);
                assert.equal(await tapa.getAttribute('aria-expanded'), 'true');
              }
              await comprobar(contenedor, id + ' con tapa levantada');
              await posiciones.first().click();
              await tapa.click();
              assert.equal(await tapa.getAttribute('aria-expanded'), 'false');
              assert.equal(await posiciones.last().isDisabled(), true);
            }
            if (modo === 'Prueba' && id === 'linea-pilotos-pupitre' && composicion === 'apilada' && width === 1280) {
              const pruebaLamparas = pagina.locator('#prueba-lamparas');
              const apagarTodos = pagina.locator('#apagar-linea-pilotos');
              const tapaManual = pagina.locator('#tapa-manual-linea');
              await pruebaLamparas.click();
              assert.equal(await pruebaLamparas.getAttribute('aria-pressed'), 'true');
              await apagarTodos.click();
              assert.equal(await pruebaLamparas.getAttribute('aria-pressed'), 'false');
              await tapaManual.click();
              assert.equal(await tapaManual.getAttribute('aria-expanded'), 'true');
              await pagina.waitForTimeout(330);
              const detalle = pagina.locator('#teclas-alternativas');
              await detalle.locator('summary').click();
              const btnAto = detalle.locator('button[data-id="ato"]');
              assert.equal(await btnAto.getAttribute('data-estado'), 'apagado');
              await btnAto.click();
              assert.equal(await btnAto.getAttribute('data-estado'), 'encendido');
              await btnAto.click();
              assert.equal(await btnAto.getAttribute('data-estado'), 'parpadeo');
              await btnAto.click();
              assert.equal(await btnAto.getAttribute('data-estado'), 'apagado');
              await detalle.locator('summary').click();
              await tapaManual.click();
              assert.equal(await tapaManual.getAttribute('aria-expanded'), 'false');
              await pagina.waitForTimeout(330);
            }
          }
        }
      }
    }
    for (const id of ['desbloqueo-puertas', 'desbloqueo-puertas-600']) {
      await pagina.setViewportSize({width: 1280, height: 900});
      await pagina.goto('http://127.0.0.1:' + puerto + '/catalogo/?modo=Prueba&ficha=' + id + '#' + id + '/Prueba');
      await pagina.waitForURL(new RegExp('#' + id + '/Prueba$'));
      await pagina.locator('#vista canvas').waitFor();
      assert.equal(await pagina.inputValue('#desbloqueo-coche'), 'X', id + ' debe iniciar en CX');
      assert.equal(await pagina.inputValue('#desbloqueo-puerta'), 'X', id + ' debe iniciar en PX');
    }
    console.log('Encuadre verificado en 3D y Prueba, con modelos y pegatinas en tres formatos de pantalla.');
  } finally {
    await navegador?.close();
    servidor.kill();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
