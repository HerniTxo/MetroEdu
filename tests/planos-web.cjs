const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const datos = require('../Planos_3D_coches/cotas_maestras.json');
const url = new URL('planos.html',process.env.CATALOGO_URL || 'http://127.0.0.1:3000/');
(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-webgl']});
  try {
    const p = await browser.newPage({viewport:{width:1280,height:850}});
    p.setDefaultTimeout(5000);
    const errores=[];
    p.on('pageerror',e=>errores.push(e.message));
    p.on('response',r=>{if (r.status()>=400) errores.push(r.url());});
    await p.goto(url.href);
    const svg=p.locator('#papel svg');
    await svg.waitFor();
    let total=0;
    for (const modelo of Object.values(datos.cars)) {
      const unidad=modelo.is_600 ? 'ut600-5':'ut500-5';
      await p.selectOption('#unidad',unidad);
      await p.getByRole('button',{name:{M:'M1',N:'N2',R:'R5'}[modelo.car_type],exact:true}).click();
      for (const v of datos.png_calibration[modelo.code]) {
        await p.selectOption('#vista',v.view);
        for (const estilo of ['color','linea']) {
          await p.click('#'+estilo);
          await svg.waitFor();
          const ruta=(estilo==='color'?'livery_color':'cad_line')+'/'+modelo.folder+'/'+v.view;
          assert.ok((await p.getAttribute('#original','href')).endsWith(ruta+'.png'));
          assert.equal(await svg.getAttribute('viewBox'),v.viewbox.join(' '));
          const ids=await svg.locator('[data-component]').evaluateAll(nodes=>nodes.map(n=>n.dataset.component));
          assert.ok(ids.length>0,ruta);
          assert.equal(ids.length,new Set(ids).size);
          if (v.view.startsWith('alzado')) {
            const lado=v.view==='alzado_derecho'?[2,4,6]:[1,3,5];
            assert.deepEqual(ids.filter(id=>/-p[1-6]$/.test(id)).map(id=>Number(id.at(-1))),lado);
          }
          if (v.view==='planta_bajo_bastidor') assert.ok(ids.some(id=>id.endsWith('-panel')),ruta);
          // El dibujo fuente se mantiene intacto bajo las zonas interactivas.
          const coincide=await svg.evaluate(async (node,ruta)=>{
            const xml=await (await fetch('./Planos_3D_coches/SVG/'+ruta+'.svg')).text();
            const original=new DOMParser().parseFromString(xml,'image/svg+xml').documentElement;
            const copia=node.cloneNode(true);
            copia.querySelectorAll('[data-component]').forEach(n=>n.remove());
            copia.removeAttribute('aria-label');
            copia.querySelectorAll('[style=""]').forEach(n=>n.removeAttribute('style'));
            return original.isEqualNode(copia);
          },ruta);
          assert.ok(coincide,ruta);
          total++;
        }
      }
    }
    assert.equal(total,64);
    await p.check('#cotas');
    for (const vista of ['vista_testero_seccion','alzado_derecho','planta_cubierta','planta_bajo_bastidor']){
      await p.selectOption('#vista',vista);
      await p.waitForSelector('.acotacion text');
      assert.match(await p.locator('.acotacion text').first().textContent(),/mm/);
    }
    await p.uncheck('#cotas');
    await p.selectOption('#unidad','ut550-4');
    assert.equal(await p.locator('#semis button').count(),4);
    await p.selectOption('#unidad','ut600-5');
    await p.selectOption('#vista','planta_bajo_bastidor');
    const bf=p.locator('[data-component="ut600-m1-bf-m"]');
    await bf.click();
    assert.match(await p.innerText('#ficha'),/Bloque de freno M/);
    await p.click('#ficha button');
    await p.waitForSelector('dialog .escena:has-text("Vista 3D no disponible")');
    await p.click('dialog form button');
    assert.ok(await bf.isVisible());
    await p.click('#color');
    await p.waitForSelector('[data-component="ut600-m1-bf-m"].activo');
    await p.click('#mas');
    assert.equal(await p.innerText('#ajustar'),'150 %');
    await p.click('summary');
    await p.getByLabel('Bajos',{exact:true}).uncheck();
    assert.ok(await bf.isHidden());
    await p.getByLabel('Bajos',{exact:true}).check();
    await p.click('#dossier');
    for(let i=1;i<=17;i++){
      await p.selectOption('#lamina',String(i));
      await p.locator('#papel img').evaluate(img=>img.decode());
      assert.ok((await p.getAttribute('#original','href')).endsWith('#page='+i));
    }
    await p.selectOption('#lamina','7');
    await p.click('#ficha button');
    await svg.waitFor();
    assert.match(await p.innerText('#ficha'),/UT 500 · R5 · Semiunidad 1/);
    assert.equal(await p.inputValue('#vista'),'planta_cubierta');
    for(const width of [320,375,768]){
      await p.setViewportSize({width,height:812});
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    await p.check('#dark-mode');
    assert.equal(await p.getAttribute('html','data-theme'),'dark');
    const movil=await browser.newPage({viewport:{width:375,height:812},hasTouch:true,isMobile:true});
    await movil.goto(url.href);
    for (const serie of [500,600]) {
      await movil.selectOption('#unidad','ut'+serie+'-5');
      await movil.getByRole('button',{name:'R5',exact:true}).tap();
      await movil.selectOption('#vista','planta_bajo_bastidor');
      await movil.locator('[data-component="ut'+serie+'-r5-bf-r"]').tap();
      assert.match(await movil.innerText('#ficha'),/R5 · Semiunidad 1/);
      assert.match(await movil.innerText('#ficha'),/Bloque de freno R/);
    }
    assert.deepEqual(errores,[]);
    console.log('64 SVG y 17 láminas comprobados sin WebGL.');
  } finally { await browser.close(); }
})();
