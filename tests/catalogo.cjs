const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--enable-unsafe-swiftshader']
  });
  try {
    const page = await browser.newPage({viewport: {width: 375, height: 812}});
    page.setDefaultTimeout(6000);
    await page.goto(process.env.CATALOGO_URL || 'http://127.0.0.1:3000/catalogo.html');
    await page.waitForSelector('#vista svg');
    const vista = page.locator('#vista');
    const gradiente = vista.locator('radialGradient');
    const apagado = await gradiente.innerHTML();
    await vista.click();
    assert.notEqual(await gradiente.innerHTML(), apagado);
    await vista.click();
    assert.equal(await gradiente.innerHTML(), apagado);
    for (const [id, texto] of [['a','COCHE'], ['b','SIN'], ['c','SERVICIO']]) {
      await page.fill('#' + id, texto);
    }
    const rotulo = page.locator('#vista text');
    assert.deepEqual(await rotulo.allTextContents(), ['COCHE','SIN','SERVICIO']);
    assert.match(await page.getAttribute('meta[name="viewport"]', 'content'), /user-scalable=no/);
    await page.waitForTimeout(350);
    const antes2D = await vista.screenshot();
    await page.evaluate(async () => {
      const v = document.querySelector('#vista');
      const r = v.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const enviar = (tipo, activos, cambiados = activos) => {
        const mk = ([id, cx, cy]) => new Touch({ identifier: id, target: v, clientX: cx, clientY: cy, pageX: cx, pageY: cy });
        const tAct = activos.map(mk), tCamb = cambiados.map(mk);
        v.dispatchEvent(new TouchEvent(tipo, { bubbles: true, cancelable: true, touches: tAct, targetTouches: tAct, changedTouches: tCamb }));
      };
      enviar('touchstart', [[1, x - 30, y]]);
      enviar('touchstart', [[1, x - 30, y], [2, x + 30, y]], [[2, x + 30, y]]);
      enviar('touchmove', [[1, x - 65, y], [2, x + 65, y]]);
      enviar('touchmove', [[1, x - 45, y + 15], [2, x + 85, y + 15]]);
      enviar('touchend', [], [[1, x - 45, y + 15], [2, x + 85, y + 15]]);
      await new Promise(res => requestAnimationFrame(res));
    });
    assert.ok(!(await vista.screenshot()).equals(antes2D), 'El pellizco con dos dedos debe ampliar y mover en 2D');
    await page.evaluate(async () => {
      const v = document.querySelector('#vista');
      const r = v.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const enviar = (tipo, activos, cambiados = activos) => {
        const mk = ([id, cx, cy]) => new Touch({ identifier: id, target: v, clientX: cx, clientY: cy, pageX: cx, pageY: cy });
        const tAct = activos.map(mk), tCamb = cambiados.map(mk);
        v.dispatchEvent(new TouchEvent(tipo, { bubbles: true, cancelable: true, touches: tAct, targetTouches: tAct, changedTouches: tCamb }));
      };
      enviar('touchstart', [[4, x, y]]);
      enviar('touchend', [], [[4, x, y]]);
      enviar('touchstart', [[5, x, y]]);
      enviar('touchend', [], [[5, x, y]]);
      await new Promise(res => requestAnimationFrame(res));
    });
    assert.ok((await vista.screenshot()).equals(antes2D), 'El doble toque en 2D ampliado debe restablecer el encuadre');
    await page.click('#giro');
    await page.waitForSelector('canvas');
    const oscuro = await vista.screenshot();
    await vista.click();
    await page.waitForFunction(() => document.querySelector('#vista').ariaLabel.includes('Encendido'));
    await page.waitForTimeout(300);
    assert.ok(!(await vista.screenshot()).equals(oscuro), 'Encender el piloto debe cambiar la vista 3D');
    const antesPellizco = await vista.screenshot();
    await page.evaluate(async () => {
      const c = document.querySelector('#vista canvas');
      const r = c.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const enviar = (tipo, activos, cambiados = activos) => {
        const mk = ([id, cx, cy]) => new Touch({ identifier: id, target: c, clientX: cx, clientY: cy, pageX: cx, pageY: cy });
        const tAct = activos.map(mk), tCamb = cambiados.map(mk);
        c.dispatchEvent(new TouchEvent(tipo, { bubbles: true, cancelable: true, touches: tAct, targetTouches: tAct, changedTouches: tCamb }));
      };
      enviar('touchstart', [[1, x - 30, y]]);
      enviar('touchstart', [[1, x - 30, y], [2, x + 30, y]], [[2, x + 30, y]]);
      enviar('touchmove', [[1, x - 65, y], [2, x + 65, y]]);
      enviar('touchmove', [[1, x - 35, y + 15], [2, x + 95, y + 15]]);
      await new Promise(res => requestAnimationFrame(res));
    });
    const trasPellizco = await vista.screenshot();
    assert.ok(!trasPellizco.equals(antesPellizco), 'El pellizco con dos dedos debe hacer zoom y desplazar en 3D');
    await page.evaluate(async () => {
      const c = document.querySelector('#vista canvas');
      const r = c.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const enviar = (tipo, activos, cambiados = activos) => {
        const mk = ([id, cx, cy]) => new Touch({ identifier: id, target: c, clientX: cx, clientY: cy, pageX: cx, pageY: cy });
        const tAct = activos.map(mk), tCamb = cambiados.map(mk);
        c.dispatchEvent(new TouchEvent(tipo, { bubbles: true, cancelable: true, touches: tAct, targetTouches: tAct, changedTouches: tCamb }));
      };
      enviar('touchend', [[2, x + 95, y + 15]], [[1, x - 35, y + 15]]);
      enviar('touchmove', [[2, x + 150, y + 15]]);
      await new Promise(res => requestAnimationFrame(res));
    });
    assert.ok((await vista.screenshot()).equals(trasPellizco), 'Soltar un dedo no debe girar el modelo');
    await page.evaluate(async () => {
      const c = document.querySelector('#vista canvas');
      const r = c.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const enviar = (tipo, activos, cambiados = activos) => {
        const mk = ([id, cx, cy]) => new Touch({ identifier: id, target: c, clientX: cx, clientY: cy, pageX: cx, pageY: cy });
        const tAct = activos.map(mk), tCamb = cambiados.map(mk);
        c.dispatchEvent(new TouchEvent(tipo, { bubbles: true, cancelable: true, touches: tAct, targetTouches: tAct, changedTouches: tCamb }));
      };
      enviar('touchend', [], [[2, x + 150, y + 15]]);
      enviar('touchstart', [[3, x, y]]);
      enviar('touchmove', [[3, x + 50, y]]);
      enviar('touchend', [], [[3, x + 50, y]]);
      await new Promise(res => requestAnimationFrame(res));
    });
    assert.ok(!(await vista.screenshot()).equals(trasPellizco), 'Un toque nuevo con un dedo debe girar el modelo');
    const antesGiro3D = await vista.screenshot();
    await page.evaluate(async () => {
      const c = document.querySelector('#vista canvas');
      const r = c.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const enviar = (tipo, activos, cambiados = activos) => {
        const mk = ([id, cx, cy]) => new Touch({ identifier: id, target: c, clientX: cx, clientY: cy, pageX: cx, pageY: cy });
        const tAct = activos.map(mk), tCamb = cambiados.map(mk);
        c.dispatchEvent(new TouchEvent(tipo, { bubbles: true, cancelable: true, touches: tAct, targetTouches: tAct, changedTouches: tCamb }));
      };
      const a = .55;
      enviar('touchstart', [[4, x - 50, y]]);
      enviar('touchstart', [[4, x - 50, y], [5, x + 50, y]], [[5, x + 50, y]]);
      enviar('touchmove', [[4, x - 50 * Math.cos(a), y - 50 * Math.sin(a)], [5, x + 50 * Math.cos(a), y + 50 * Math.sin(a)]]);
      enviar('touchend', [], [[4, x - 50 * Math.cos(a), y - 50 * Math.sin(a)], [5, x + 50 * Math.cos(a), y + 50 * Math.sin(a)]]);
      await new Promise(res => requestAnimationFrame(res));
    });
    assert.ok(!(await vista.screenshot()).equals(antesGiro3D), 'Girar dos dedos debe rotar la pieza en 3D');
    await page.click('#frente');
    assert.equal(await rotulo.count(), 3);
    assert.equal(await page.getByRole('button', {name: /restablecer/i}).count(), 0);
    await page.selectOption('#lista', 'seta-emergencia');
    await page.getByRole('button', {name: 'Pulsar', exact: true}).click();
    assert.equal(await vista.getAttribute('aria-pressed'), 'true');
    await page.getByRole('button', {name: 'Soltar', exact: true}).click();
    assert.equal(await vista.getAttribute('aria-pressed'), 'false');
    await page.selectOption('#lista', 'pulsador-cabina');
    await page.waitForSelector('#tecla:visible');
    assert.equal(await page.inputValue('#tapa'),'cerrada');
    await vista.click();
    assert.equal(await page.inputValue('#tapa'),'abierta');
    await vista.click();
    await page.click('#luz');
    assert.equal(await page.getAttribute('#vista','aria-pressed'),'true');
    assert(await page.isHidden('#mantener'));
    assert(await page.isHidden('#abajo'));
    await page.click('#giro');
    await page.waitForSelector('canvas');
    await page.getByRole('button', {name:'Tapa cerrada'}).click();
    assert.equal(await page.inputValue('#tapa'),'cerrada');
    await page.getByRole('button', {name:'Sin tapa'}).click();
    await page.fill('#a', 'PRUEBA');
    await page.click('#frente');
    assert.equal(await page.inputValue('#tapa'),'sin');
    assert.deepEqual(await rotulo.allTextContents(), ['PRUEBA']);
    await page.selectOption('#lista', 'pantografo');
    await page.waitForSelector('#estado-seta:visible');
    await vista.hover();
    await page.mouse.down();
    assert.equal(await vista.getAttribute('aria-pressed'), 'true');
    await page.mouse.up();
    assert.equal(await vista.getAttribute('aria-pressed'), 'false');
    assert.equal(await page.evaluate(() => getSelection().toString()), '');
    await page.selectOption('#lista', 'alojamiento-inversor');
    await page.click('#insertar');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForSelector('#vista svg[data-inversor="19"]');
    await page.click('[data-marcha="1"]');
    await page.waitForFunction(() => {
      const paso = Number(document.querySelector('[data-inversor]').dataset.inversor);
      return paso > 19 && paso < 29;
    });
    await page.waitForSelector('#vista svg[data-inversor="29"]');
    await page.click('#giro');
    await page.frameLocator('#vista iframe').locator('canvas').waitFor();
    await page.click('#frente');
    await page.waitForSelector('#vista svg[data-inversor="29"]');
    await page.selectOption('#lista', 'termico-modular');
    await page.click('#giro');
    await page.waitForSelector('canvas');
    await page.waitForTimeout(350);
    const termicoBase = await vista.screenshot();
    await page.evaluate(async () => {
      const c = document.querySelector('#vista canvas');
      const r = c.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const enviar = (tipo, activos, cambiados = activos) => {
        const mk = ([id, cx, cy]) => new Touch({ identifier: id, target: c, clientX: cx, clientY: cy, pageX: cx, pageY: cy });
        const tAct = activos.map(mk), tCamb = cambiados.map(mk);
        c.dispatchEvent(new TouchEvent(tipo, { bubbles: true, cancelable: true, touches: tAct, targetTouches: tAct, changedTouches: tCamb }));
      };
      enviar('touchstart', [[1, x - 30, y]]);
      enviar('touchstart', [[1, x - 30, y], [2, x + 30, y]], [[2, x + 30, y]]);
      enviar('touchmove', [[1, x - 70, y], [2, x + 70, y]]);
      enviar('touchend', [], [[1, x - 70, y], [2, x + 70, y]]);
      await new Promise(res => requestAnimationFrame(res));
    });
    assert.ok(!(await vista.screenshot()).equals(termicoBase));
    await page.evaluate(async () => {
      const c = document.querySelector('#vista canvas');
      const r = c.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const enviar = (tipo, activos, cambiados = activos) => {
        const mk = ([id, cx, cy]) => new Touch({ identifier: id, target: c, clientX: cx, clientY: cy, pageX: cx, pageY: cy });
        const tAct = activos.map(mk), tCamb = cambiados.map(mk);
        c.dispatchEvent(new TouchEvent(tipo, { bubbles: true, cancelable: true, touches: tAct, targetTouches: tAct, changedTouches: tCamb }));
      };
      enviar('touchstart', [[3, x, y]]);
      enviar('touchend', [], [[3, x, y]]);
      enviar('touchstart', [[4, x, y]]);
      enviar('touchend', [], [[4, x, y]]);
      await new Promise(res => requestAnimationFrame(res));
    });
    assert.ok((await vista.screenshot()).equals(termicoBase), 'El doble toque en 3D debe recentrar el zoom');
    const errores=[];
    page.on('pageerror',e=>errores.push(e.message));
    const abrir=async id=>{
      await page.selectOption('#lista',id);
      await page.waitForSelector('#vista canvas[data-instrumento="'+id+'"]');
      assert.equal(await vista.locator('svg').count(),0);
    };
    await abrir('velocimetro');
    const canvasInstrumento=await vista.locator('canvas').elementHandle();
    await page.fill('#actual','90');
    await page.fill('#objetivo','50');
    assert.equal(await page.innerText('#aviso'),'Sobrevelocidad');
    await page.fill('#actual','35');
    assert.equal(await page.innerText('#aviso'),'');
    const frontal=await vista.screenshot();
    await canvasInstrumento.press('ArrowRight');
    assert.ok(!frontal.equals(await vista.screenshot()));
    await page.click('#frontal-instrumento');
    assert.ok(frontal.equals(await vista.screenshot()));
    for(const [id,control,valor] of [['voltimetro','medida','0'],['esfuercimetro','medida','-100'],['presiones','tdp','1']]){
      await abrir(id);
      const antes=await vista.screenshot();
      await page.fill('#'+control,valor);
      await page.waitForTimeout(360);
      assert.ok(!antes.equals(await vista.screenshot()),id);
      assert.ok(await canvasInstrumento.evaluate(n=>n===document.querySelector('#vista canvas')));
    }
    await abrir('botonera-ut500');
    await page.click('#apagar-botonera');
    const tecla=page.locator('#teclas-alternativas [data-id=automatico]');
    const caja=await canvasInstrumento.boundingBox();
    await page.mouse.click(caja.x+caja.width*.132,caja.y+caja.height*.224);
    assert.equal(await tecla.getAttribute('aria-pressed'),'true');
    await page.click('#teclas-alternativas summary');
    await tecla.press('Enter');
    assert.equal(await tecla.getAttribute('aria-pressed'),'false');
    assert.deepEqual(errores,[]);
    const sinGL=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-webgl']});
    try{
      const legado=await sinGL.newPage();
      legado.setDefaultTimeout(6000);
      await legado.goto(new URL('#velocimetro',page.url()).href);
      await legado.waitForSelector('#vista svg');
      const vistaAntigua=legado.locator('#vista');
      await legado.waitForTimeout(350);
      const velBase = await vistaAntigua.screenshot();
      await legado.evaluate(async () => {
        const v = document.querySelector('#vista');
        const r = v.getBoundingClientRect();
        const x = r.left + r.width / 2, y = r.top + r.height / 2;
        const enviar = (tipo, activos, cambiados = activos) => {
          const mk = ([id, cx, cy]) => new Touch({ identifier: id, target: v, clientX: cx, clientY: cy, pageX: cx, pageY: cy });
          const tAct = activos.map(mk), tCamb = cambiados.map(mk);
          v.dispatchEvent(new TouchEvent(tipo, { bubbles: true, cancelable: true, touches: tAct, targetTouches: tAct, changedTouches: tCamb }));
        };
        enviar('touchstart', [[1, x, y]]);
        enviar('touchend', [], [[1, x, y]]);
        enviar('touchstart', [[2, x, y]]);
        enviar('touchend', [], [[2, x, y]]);
        await new Promise(res => requestAnimationFrame(res));
      });
      assert.ok(!(await vistaAntigua.screenshot()).equals(velBase), 'El doble toque en 2D sin acción debe ampliar a 2.5x');
    }finally{await sinGL.close()}
    // Cada ficha debe llegar a una escena 3D, incluso las que aún abren en SVG.
    await page.setViewportSize({width:1280,height:840});
    for(const f of require('../models/elementos.json')){
      await page.selectOption('#lista',f.id);
      if(f.presiones||f.medida||f.teclasActivas||f.actual!==undefined){
        await page.waitForSelector('#vista canvas[data-instrumento="'+f.id+'"]');
      }else{
        await page.waitForSelector('#giro:visible');
        await page.click('#giro');
        if(f.visor){
          await page.frameLocator('#vista iframe').locator('canvas').waitFor();
        }else await page.waitForSelector('#vista canvas');
      }
    }
    assert.deepEqual(errores,[]);
    await page.selectOption('#lista','piloto-rectangular');
    await page.waitForSelector('#vista svg');
    const fecha = page.locator('#fecha-version');
    await fecha.waitFor({state: 'visible'});
    assert.match(await fecha.innerText(), /^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/);
    await Promise.all([
      page.waitForURL(url => new URL(url).searchParams.has('v')),
      page.click('#recargar-web')
    ]);
    await page.waitForSelector('#vista svg');
  } finally {
    await browser.close();
  }
})();
