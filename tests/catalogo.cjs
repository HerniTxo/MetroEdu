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
    await page.click('#giro');
    await page.waitForSelector('canvas');
    const oscuro = await vista.screenshot();
    await vista.click();
    await page.waitForFunction(() => document.querySelector('#vista').ariaLabel.includes('Encendido'));
    await page.waitForTimeout(300);
    assert.ok(!(await vista.screenshot()).equals(oscuro), 'Encender el piloto debe cambiar la vista 3D');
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
  } finally {
    await browser.close();
  }
})();
