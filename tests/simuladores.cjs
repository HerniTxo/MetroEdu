const assert = require('node:assert/strict');
const {chromium} = require('playwright');

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
  try {
    const page = await browser.newPage();
    const errores = [];
    page.on('pageerror', error => errores.push(error));
    page.setDefaultTimeout(5000);
    const abrir = pagina => page.goto('http://127.0.0.1:3000/' + pagina + '.html');
    const pulsar = name => page.getByRole('button', {name, exact:true}).click();
    for (const width of [1100, 390]) {
      await page.setViewportSize({width, height:1000});
      await abrir('simuladores');
      await page.locator('a[href="./tetra.html"]').click();
      await page.locator('#inicio').waitFor();
      await pulsar('Avisos');
      await pulsar('Atrás');
      assert(await page.isVisible('#inicio'));
      for (const [nombre, unidad] of [['IDC','ID'],['KM','Km'],['Teléfono','']]) {
        await pulsar(nombre);
        assert.equal(await page.textContent('#unidad'), unidad);
        assert.equal(await page.isVisible('#contactos'), nombre === 'Teléfono');
        await pulsar('1');
        await pulsar('2');
        await pulsar('Borrar');
        await pulsar('Avisos');
        await pulsar('Atrás');
        assert.equal(await page.textContent('#entrada'), '1');
      }
      await pulsar('Avisos');
      await pulsar('Siguiente');
      assert.equal(await page.textContent('#cuerpo'), '3826');
      await pulsar('Anterior');
      assert.equal(await page.textContent('#cuerpo'), '3502-ETX');
      await pulsar('Inicio');
      await pulsar('Acercar');
      const pantalla = await page.locator('#terminal').boundingBox();
      assert(pantalla.width > width && Math.abs(pantalla.height - pantalla.width*.75) < 1);

      await abrir('cosmos');
      await page.click('#driving-tab');
      const panel = await page.locator('.screen').boundingBox();
      for (const nombre of ['speed','effort']) {
        const escala = page.locator('#'+nombre+'-track');
        const rect = await escala.boundingBox();
        // Extremos medidos en las dos fotografías de conducción.
        assert(Math.abs((rect.y-panel.y)/panel.height - .184) < .005);
        assert(Math.abs((rect.y+rect.height-panel.y)/panel.height - .747) < .005);
        await escala.click({position:{x:rect.width/2,y:rect.height*.8}});
        const valor = Number(await escala.locator('input').inputValue());
        assert(Math.abs(valor - (nombre==='speed' ? 20 : -300)) <= 10);
      }
      await abrir('ikusi');
      assert.equal(await page.locator('.camera-placeholder svg').count(),2);
      assert(!await page.locator('.camera-placeholder').evaluateAll(nodes =>
        nodes.some(node => getComputedStyle(node).backgroundImage.includes('url('))));
      await page.click('#service-link');
      await page.click('#show-cctv');
      assert(await page.isVisible('#cctv-content'));
    }
    assert.deepEqual(errores,[]);
    console.log('TETRA, COSMOS e IKUSI verificados a 1100 y 390 px.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
