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
    const base=process.env.CATALOGO_URL || 'http://127.0.0.1:3000/catalogo.html';
    await page.goto(base+'#piloto-rectangular');
    const elegir=async id=>{
      if(await page.isVisible('#browse'))await page.click('#browse');
      await page.fill('#search',id);
      await page.click('#items button');
      await page.waitForSelector('#vista canvas[data-modelo="'+id+'"]');
    };
    await page.waitForSelector('#vista canvas');
    const vista = page.locator('#vista');
    const compartido=await vista.locator('canvas').elementHandle();
    await vista.click();
    assert.equal(await vista.getAttribute('aria-pressed'),'true');
    await vista.click();
    assert.equal(await vista.getAttribute('aria-pressed'),'false');
    for (const [id, texto] of [['a','COCHE'], ['b','SIN'], ['c','SERVICIO']]) {
      await page.fill('#' + id, texto);
    }
    assert.match(await vista.getAttribute('aria-label'),/COCHE SIN SERVICIO/);
    await page.waitForTimeout(350);
    await page.click('#frente');
    const frente=await vista.screenshot();
    await page.click('#giro');
    assert.ok(!frente.equals(await vista.screenshot()));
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
    assert.match(await vista.getAttribute('aria-label'),/COCHE SIN SERVICIO/);
    assert.equal(await page.getByRole('button', {name: /restablecer/i}).count(), 0);
    await elegir('seta-emergencia');
    await page.getByRole('button', {name: 'Pulsar', exact: true}).click();
    assert.equal(await vista.getAttribute('aria-pressed'), 'true');
    await page.getByRole('button', {name: 'Soltar', exact: true}).click();
    assert.equal(await vista.getAttribute('aria-pressed'), 'false');
    await elegir('pulsador-cabina');
    await page.waitForSelector('#tecla:visible');
    assert.equal(await page.inputValue('#tapa'),'cerrada');
    await vista.click();
    assert.equal(await page.inputValue('#tapa'),'abierta');
    await page.waitForTimeout(420);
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
    assert.match(await vista.getAttribute('aria-label'),/PRUEBA/);
    await elegir('pantografo');
    await page.waitForSelector('#estado-seta:visible');
    await vista.hover();
    await page.mouse.down();
    assert.equal(await vista.getAttribute('aria-pressed'), 'true');
    await page.mouse.up();
    assert.equal(await vista.getAttribute('aria-pressed'), 'false');
    assert.equal(await page.evaluate(() => getSelection().toString()), '');
    await elegir('alojamiento-inversor');
    await page.waitForSelector('canvas[data-modelo=alojamiento-inversor]');
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForTimeout(320);
    const vacio=await vista.screenshot();
    await page.click('#insertar');
    await page.waitForTimeout(340);
    const neutro=await vista.screenshot();
    assert.ok(!neutro.equals(vacio));
    await page.click('[data-marcha="1"]');
    await page.waitForTimeout(350);
    const adelante=await vista.screenshot();
    assert.ok(!adelante.equals(neutro));
    assert.ok(await page.evaluate(async()=>{
      const T=await import('../vendor/three/three.module.min.js');
      const {modelo}=await import('../models/inversor.js');
      const {liberarPieza}=await import('../motor/grafica.mjs');
      const raiz=modelo(T,{id:'alojamiento-inversor',insertado:true});
      const mover=raiz.userData.transicion({insertado:true,marcha:1});
      const pivote=raiz.getObjectByName('pivote');
      mover(.5);
      const medio=pivote.rotation.x;
      const invertir=raiz.userData.transicion({insertado:true,marcha:-1});
      invertir(0);
      const continuo=medio===pivote.rotation.x;
      invertir(1);
      liberarPieza(raiz);
      return medio<0&&medio>-.61&&continuo&&pivote.rotation.x===.61;
    }));
    await page.click('#frente');
    assert.equal(await page.getAttribute('[data-marcha="1"]','aria-pressed'),'true');
    await page.click('#giro');
    await page.click('[data-marcha="-1"]');
    await page.click('#insertar');
    await page.waitForTimeout(350);
    assert.ok(await page.isDisabled('[data-marcha="1"]'));
    assert.ok(vacio.equals(await vista.screenshot()));
    await elegir('termico-modular');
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
      await elegir(id);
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
    const {teclas}=await import('../models/botonera-ut500.js');
    const [,xTecla,yTecla,anchoTecla,altoTecla]=teclas.find(([id])=>id==='automatico');
    // El panel de 1240 × 686 tiene un bisel de 2 unidades por lado.
    const pixelesPorUnidad=Math.min(caja.width/1244,caja.height/690)/1.08;
    await page.mouse.click(
      caja.x+caja.width/2+(xTecla+anchoTecla/2-620)*pixelesPorUnidad,
      caja.y+caja.height/2+(yTecla+altoTecla/2-343)*pixelesPorUnidad
    );
    assert.equal(await tecla.getAttribute('aria-pressed'),'true');
    await page.click('#teclas-alternativas summary');
    await tecla.press('Enter');
    assert.equal(await tecla.getAttribute('aria-pressed'),'false');
    assert.deepEqual(errores,[]);
    const sinGL=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-webgl']});
    try{
      const legado=await sinGL.newPage();
      legado.setDefaultTimeout(6000);
      await legado.goto(new URL('#velocimetro/Prueba',page.url()).href);
      await legado.waitForSelector('#vista:has-text("3D no disponible")');
      assert.ok(await legado.isVisible('#actual'));
      assert.equal(await legado.locator('#vista svg').count(),0);
    }finally{await sinGL.close()}
    await page.setViewportSize({width:1280,height:840});
    for(const f of require('../models/elementos.json')){
      await elegir(f.id);
      await page.waitForSelector('#vista canvas[data-modelo="'+f.id+'"]');
      assert.ok(await compartido.evaluate(n=>n===document.querySelector('#vista canvas')));
      assert.equal(await vista.locator('iframe,svg').count(),0);
    }
    await page.fill('#search','ut500-m1-p1');
    await page.click('#items button');
    await page.waitForSelector('#pressDoor:visible');
    assert.equal(await page.inputValue('#installation'),'ut500-m1-p1');
    await page.click('#pressDoor');
    await page.fill('#search','armario bt');
    await page.click('#items button');
    await page.waitForSelector('#image canvas');
    await page.fill('#search','asientos');
    await page.click('#items button');
    assert.equal(await page.locator('#installation option').count(),200);
    await page.selectOption('#installation',{index:1});
    await page.waitForURL(u=>u.hash.endsWith('/3D')&&u.hash.includes('banco'));
    assert.equal(new URL(page.url()).hash,'#'+await page.inputValue('#installation')+'/3D');
    await page.fill('#search','no-existe-esta-pieza');
    assert.equal(await page.locator('#items button').count(),0);
    await page.fill('#search','tren-termico-bt');
    assert.equal(await page.locator('#items button').count(),0);
    assert.equal(await page.locator('#items a').count(),0);
    await page.fill('#search','termico-modular');
    assert.equal(await page.locator('#items button').count(),1);
    await page.fill('#search','pulsador-puerta-500');
    await page.click('#items button');
    await page.click('#views button:text("Prueba")');
    await page.waitForSelector('#vista canvas[data-modelo="pulsador-puerta-500"]');
    for(const id of ['inversor-individual','alojamiento-inversor']){
      const enlace=await browser.newPage();
      await enlace.goto(new URL('../models/'+id+'.html',page.url()).href);
      await enlace.waitForSelector('canvas[data-modelo="'+id+'"]',{timeout:6000});
      await enlace.close();
    }
    assert.deepEqual(errores,[]);
    await page.goto(new URL('planos.html',base).href);
    const fecha = page.locator('#fecha-version');
    await fecha.waitFor({state: 'visible'});
    assert.match(await fecha.innerText(), /^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/);
    await Promise.all([
      page.waitForURL(url => new URL(url).searchParams.has('v')),
      page.click('#recargar-web')
    ]);
    await page.waitForSelector('#lienzo canvas');
  } finally {
    await browser.close();
  }
})();
