const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {chromium} = require('playwright');

function medir() {
  const panel = document.querySelector('#screen');
  const limite = panel.getBoundingClientRect();
  const lineas = [];
  const errores = [];
  for (const nodo of panel.querySelectorAll('div:not(.soft-labels), .soft-labels span')) {
    if (!nodo.textContent) continue;
    const rango = document.createRange();
    rango.selectNodeContents(nodo);
    for (const rect of rango.getClientRects()) {
      if (!rect.width) continue;
      const nombre = nodo.id || nodo.textContent;
      if (rect.left < limite.left-1 || rect.right > limite.right+1 ||
          rect.top < limite.top-1 || rect.bottom > limite.bottom+1) errores.push(nombre+' fuera del panel');
      // El rectángulo de la fuente incluye ascendentes y descendentes.
      const y = rect.top+rect.height/2;
      for (const otra of lineas) {
        if (Math.abs(otra.y-y) < limite.height/30-0.6 && otra.right > rect.left && otra.left < rect.right)
          errores.push(nombre+' coincide con '+otra.nombre);
      }
      lineas.push({nombre, y, left:rect.left, right:rect.right});
    }
  }
  return errores;
}

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    for (const width of [320,390,768,1200]) {
      const page = await browser.newPage({viewport:{width,height:960}});
      await page.setContent(readFileSync(join(__dirname,'../iris-tim.html'),'utf8'));
      await page.selectOption('#cab','last');
      assert.deepEqual(await page.evaluate(medir), [], 'Terminal inactivo '+width);
      await page.click('#activate-cab');
      await page.check('#important-alarm');
      const vistas = await page.locator('#view option').evaluateAll(lista=>lista.map(o=>o.value).filter(Boolean));
      assert.equal(vistas.length,9);
      for (const vista of vistas) {
        await page.selectOption('#view',vista);
        assert.deepEqual(await page.evaluate(medir), [], vista+' '+width);
        if (vista==='signs') {
          await page.click('[data-key=A]');
          assert.deepEqual(await page.evaluate(medir), [], 'Más destinos '+width);
        }
      }
      await page.close();
    }
    console.log('IRIS-TIM: 10 vistas y segunda página de destinos comprobadas a cuatro anchos.');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
