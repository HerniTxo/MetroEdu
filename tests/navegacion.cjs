const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=new URL('planos.html',process.env.CATALOGO_URL || 'http://127.0.0.1:3000/');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']});
  try{
    const p=await browser.newPage();
    p.setDefaultTimeout(6000);
    const errores=[];
    p.on('pageerror',e=>errores.push(e.message));
    const abrir=q=>p.goto(base.href+q);
    await abrir('?elemento=ut600-m1-bf-m&vista=3d');
    await p.waitForSelector('#aproximar');
    assert.match(await p.innerText('#seleccion3d'),/BF-M/);
    assert.equal(await p.inputValue('#camara'),'libre');
    await p.reload();
    await p.waitForSelector('#aproximar');
    await abrir('?elemento=ut500-n4-p2&vista=2d&unidad=ut500-5');
    await p.waitForSelector('[data-component="ut500-n4-p2"].activo');
    assert.equal(await p.inputValue('#unidad'),'ut500-5');
    assert.equal(await p.inputValue('#vista'),'alzado_derecho');
    await abrir('?elemento=ut600-m1-bf-m-panel-b1');
    await p.waitForSelector('#aviso:not([hidden])');
    assert.match(await p.innerText('#aviso'),/Sin proyección/);
    await p.waitForSelector('#compartir a[href*="ut600-m1-bf-m-panel-b1"]');
    for(const ancla of ['#biblioteca','#documentacion','#interior-4']){
      await abrir(ancla);
      await p.waitForSelector('#papel svg');
      assert.equal(await p.locator('#buscar,#biblioteca,#documentacion').count(),0);
    }
    await abrir('?elemento=ut600-m1-pupitre&vista=2d');
    await p.waitForSelector('[data-component="ut600-m1-pupitre"].activo');
    const funcion=await p.innerText('#funcion2d');
    assert.match(funcion,/control de la conducción/);
    await p.click('#trenes');
    await p.waitForSelector('#funcion3d:visible');
    assert.equal(await p.innerText('#funcion3d'),funcion);
    await p.locator('[data-id="ut600-m1-butaca"]').press('Enter');
    assert.equal(await p.textContent('#funcion3d'),'');
    assert.ok(await p.isHidden('#funcion3d'));
    await abrir('?elemento=inexistente');
    await p.waitForSelector('#aviso:not([hidden])');
    assert.match(await p.innerText('#aviso'),/No se encontró/);
    await p.goto(new URL('manual/',base).href);
    await p.waitForSelector('#reader h2');
    await p.fill('#query','freno');
    await p.click('#buscar-planos');
    await p.waitForSelector('#papel svg');
    assert.equal(new URL(p.url()).search,'');
    await p.goBack();
    await p.waitForSelector('#reader h2');
    assert.equal(await p.inputValue('#query'),'freno');
    assert.deepEqual(errores,[]);
  }finally{await browser.close();}
})();
