const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const fichas = require('../models/elementos.json');

(async () => {
  const browser = await chromium.launch({ args:['--enable-unsafe-swiftshader'], executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(6000);
    const base = process.env.CATALOGO_URL || 'http://127.0.0.1:3000/catalogo.html';
    for (const path of ['./', 'index.html?modelo=antiguo', 'Aula Técnica.html#termico-modular']) {
      const url = new URL(path, base);
      await page.goto(url.href);
      if(!url.hash){
        await page.waitForSelector('#lienzo canvas');
        assert.equal(new URL(page.url()).searchParams.get('vista'),'3d');
        continue;
      }
      await page.waitForSelector('#vista canvas');
      assert.equal(page.url(),new URL('catalogo/#termico-modular/Prueba',base).href);
      assert.equal(await page.locator('iframe').count(),0);
      assert.ok(await page.locator('#items button').count()>=fichas.length);
    }
    await page.click('#home');
    await page.click('a[href="./manual/"]');
    await page.waitForSelector('#results a');
    assert.equal(await page.locator('#results a').count(), 27);
    await page.selectOption('#series', '600');
    await page.locator('#results a').first().click();
    await page.reload();
    await page.waitForSelector('#reader h2');
    assert.equal(await page.inputValue('#series'), '600');
    assert.equal(await page.locator('#biblioteca-nav').count(),0);
  } finally {
    await browser.close();
  }
})();
