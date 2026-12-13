const assert = require('node:assert/strict');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { chromium } = require('playwright');

const url = process.env.VIEWER_URL || 'http://127.0.0.1:3000/';
const executablePath = process.env.CHROMIUM_PATH;

async function run() {
  const browser = await chromium.launch({ executablePath });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    const zones = page.locator('[data-component]');
    const buttons = page.locator('.part-button');
    const selected = page.locator('#component-id');
    const viewport = page.locator('#viewport');
    const zoom = page.locator('#zoom-level');
    const transform = () => page.locator('#stage svg').evaluate((svg) => svg.style.transform);

    assert.equal(await zones.count(), 22);
    const viewportBounds = await viewport.boundingBox();
    const lastZone = await zones.last().boundingBox();
    assert.ok(lastZone.y + lastZone.height < viewportBounds.y + viewportBounds.height);
    assert.equal(await buttons.count(), 22);
    const ids = await zones.evaluateAll((elements) => elements.map((zone) => zone.dataset.component));
    assert.equal(new Set(ids).size, ids.length);
    for (const [index, id] of ids.entries()) {
      await zones.nth(index).click();
      assert.equal(await selected.textContent(), id);
      assert.equal(await buttons.nth(index).getAttribute('aria-pressed'), 'true');
    }
    await buttons.first().click();
    assert.equal(await zones.first().getAttribute('aria-pressed'), 'true');
    assert.equal(await selected.textContent(), 'Q01');
    await zones.nth(1).focus();
    await page.keyboard.press('Space');
    assert.equal(await selected.textContent(), 'Q02');
    await viewport.focus();
    await page.keyboard.press('+');
    assert.equal(await zoom.textContent(), '125%');
    const centered = await transform();
    await page.keyboard.press('ArrowDown');
    assert.notEqual(await transform(), centered);
    await page.keyboard.press('ArrowUp');
    assert.equal(await transform(), centered);
    const box = await viewport.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2 + 60, { steps: 5 });
    await page.mouse.up();
    assert.notEqual(await transform(), centered);
    assert.equal(await selected.textContent(), 'Q02');
    await page.getByRole('button', { name: 'Restablecer vista' }).click();
    assert.equal(await zoom.textContent(), '100%');
    assert.equal(await transform(), 'translate(0px, 0px) scale(1)');
    await page.screenshot({ path: join(tmpdir(), 'aula-escritorio.png'), fullPage: true });

    const mobile = await browser.newPage({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
    mobile.on('pageerror', (error) => errors.push(error.message));
    await mobile.goto(url);
    assert.equal(await mobile.locator('body').evaluate((body) => body.scrollWidth), 375);
    await mobile.locator('[data-component=H01]').tap();
    assert.equal(await mobile.locator('#component-id').textContent(), 'H01');
    const mobileZoomIn = mobile.getByRole('button', { name: 'Acercar', exact: true });
    const mobileZoom = mobile.locator('#zoom-level');
    await mobileZoomIn.tap();
    assert.equal(await mobileZoom.textContent(), '125%');
    await mobile.getByRole('button', { name: 'Alejar' }).tap();
    assert.equal(await mobileZoom.textContent(), '100%');
    await mobileZoomIn.tap();
    await mobile.getByRole('button', { name: 'Restablecer vista' }).tap();
    assert.equal(await mobileZoom.textContent(), '100%');
    await mobile.screenshot({ path: join(tmpdir(), 'aula-movil.png'), fullPage: true });
    await mobileZoomIn.tap();
    await mobileZoomIn.tap();
    const mobileSvg = mobile.locator('#stage svg');
    const mobileCentered = await mobileSvg.evaluate((svg) => svg.style.transform);
    const mobileBox = await mobile.locator('#viewport').boundingBox();
    const x = Math.round(mobileBox.x + mobileBox.width / 2);
    const y = Math.round(mobileBox.y + mobileBox.height / 2);
    const cdp = await mobile.context().newCDPSession(mobile);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (const offset of [15, 35, 65]) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + offset }] });
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    assert.notEqual(await mobileSvg.evaluate((svg) => svg.style.transform), mobileCentered);
    assert.equal(await mobile.locator('#component-id').textContent(), 'H01');
    await page.route('**/app.js', (route) => route.fulfill({
      contentType: 'text/javascript',
      body: `
        import { mountViewer } from './viewer.js';
        mountViewer(document, {
          id: 'PN-TEST', title: 'Esquema neumático de prueba',
          category: 'Neumática', summary: 'Modelo de prueba',
          components: [
            { id: 'A', name: 'Depósito', type: 'Almacenamiento', description: 'Contiene aire.' },
            { id: 'B', name: 'Indicador', type: 'Medida', description: 'Muestra la presión.' }
          ],
          svg: '<svg viewBox="0 0 160 80"><g data-component="A"><rect class="highlight" x="10" y="12" width="70" height="50"/></g><g data-component="B"><circle class="highlight" cx="118" cy="36" r="20"/></g></svg>'
        });
      `,
    }));
    await page.reload();
    await page.locator('[data-component=B]').waitFor();
    assert.equal(await page.locator('h1').textContent(), 'Esquema neumático de prueba');
    assert.equal(await buttons.count(), 2);
    await zones.nth(1).click();
    assert.equal(await selected.textContent(), 'B');
    assert.equal(await page.locator('#component-description').textContent(), 'Muestra la presión.');
    assert.deepEqual(errors, []);
    console.log('Verificación completada en Chromium: 22 piezas, ratón, teclado, táctil y segundo modelo.');
  } finally {
    await browser.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
