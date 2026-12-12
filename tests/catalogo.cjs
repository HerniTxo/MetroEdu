const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader']
  });
  try {
    const page = await browser.newPage({viewport: {width: 375, height: 812}});
    page.setDefaultTimeout(6000);
    await page.goto(process.env.CATALOGO_URL || 'http://127.0.0.1:3000/catalogo.html');
    await page.waitForSelector('#vista svg');
    const vista = page.locator('#vista');
    const apagado = await vista.screenshot();
    await page.click('#luz');
    assert.notDeepEqual(await vista.screenshot(), apagado);
    await page.click('#luz');
    assert.deepEqual(await vista.screenshot(), apagado);
    for (const [id, texto] of [['a','COCHE'], ['b','SIN'], ['c','SERVICIO']]) {
      await page.fill('#' + id, texto);
    }
    const rotulo = page.locator('#vista text');
    assert.deepEqual(await rotulo.allTextContents(), ['COCHE','SIN','SERVICIO']);
    await page.click('#giro');
    await page.waitForSelector('canvas');
    const oscuro = await vista.screenshot();
    await page.click('#luz');
    await page.waitForFunction(() => document.querySelector('#vista').ariaLabel.includes('Encendido'));
    await page.waitForTimeout(300);
    assert.notDeepEqual(await vista.screenshot(), oscuro);
    await page.click('#frente');
    assert.equal(await rotulo.count(), 3);
    await page.click('#inicio');
    await page.waitForSelector('#luz[aria-pressed=false]');
    assert.equal(await page.inputValue('#c'), '');
    assert.equal(await rotulo.count(), 1);
    await page.selectOption('#lista', 'pulsador-cabina');
    await page.waitForSelector('#tecla:visible');
    assert(await page.isDisabled('#pulsar'));
    await page.selectOption('#tapa','abierta');
    await page.click('#pulsar');
    await page.click('#luz');
    assert.equal(await page.getAttribute('#pulsar','aria-pressed'),'true');
    await page.click('#abajo');
    await page.waitForSelector('canvas');
    await page.selectOption('#tapa','cerrada');
    assert(await page.isDisabled('#pulsar'));
    await page.selectOption('#ejemplo','1');
    await page.click('#frente');
    assert.equal(await page.inputValue('#tapa'),'sin');
    assert.deepEqual(await rotulo.allTextContents(), ['CON-', 'FIRMAR']);
  } finally {
    await browser.close();
  }
})();
