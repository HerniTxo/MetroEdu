const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const {once}=require('node:events');

(async()=>{
 const server=spawn('python',['-u','-m','http.server','0','--bind','127.0.0.1']);
 server.stderr.resume();
 let browser;
 try{
  const [msg]=await once(server.stdout,'data');
  const url='http://127.0.0.1:'+String(msg).match(/port (\d+)/)[1]+'/averias.html';
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']});
  const p=await browser.newPage();
  const errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  p.setDefaultTimeout(5000);
  const fits=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Desbordamiento horizontal en '+await p.evaluate(()=>innerWidth+'x'+innerHeight));

  const checkImagesLoaded=async(sel)=>{
   await p.waitForSelector(sel+' img');
   await p.evaluate(async(selector)=>{
    const imgs=[...document.querySelectorAll(selector+' img')];
    for(const img of imgs){
     img.loading='eager';
     if(!img.complete) await new Promise((res,rej)=>{img.addEventListener('load',res,{once:true});img.addEventListener('error',rej,{once:true});});
    }
   },sel);
   const bad=await p.evaluate((selector)=>[...document.querySelectorAll(selector+' img')].filter(i=>i.naturalWidth===0).map(i=>i.src),sel);
   assert.deepEqual(bad,[],'Imágenes rotas en '+sel);
  };

  for(const [serie,width,height] of [['500',390,844],['550',360,760],['600',1280,800],['600',844,390]]){
   await p.setViewportSize({width,height});
   await p.goto(url+'?serie='+serie+'&vp='+width+'x'+height);
   await p.locator('#av2-main h1').waitFor();
   assert.equal(await p.locator('.av2-brand').innerText(),'Averías');
   assert.doesNotMatch(await p.locator('header').innerText(),/Averías 2/);
   assert.match(await p.locator('.av2-symptom').first().innerText(),/No abre ninguna puerta/);
   await fits();

   // Flujo guiado: primer síntoma (4.1 del Manual) -> Ver en Clásica existe
   await p.locator('.av2-symptom').first().click();
   await p.locator('.av2-trail').waitFor();
   assert.equal(await p.locator('[data-act^="ver-clasica:"]').count(),1);
   await fits();

   // Cambiar a Clásica -> muestra el Manual oficial (4. Puertas) con imágenes WebP cargadas
   await p.locator('[data-act="modo:clasica"]').click();
   await p.locator('#av2-clasica-body').waitFor();
   assert.match(await p.locator('#av2-clasica-body').innerText(),/4\.7 Condena puertas/);
   await checkImagesLoaded('#av2-clasica-body');
   await fits();

   // Volver a Guiada y comprobar paso sin equivalente en el Manual (Puerta desencajada) -> SIN botón "Ver en Clásica"
   await p.locator('[data-act="modo:guiada"]').click();
   await p.locator('[data-act="go-inicio"]').first().click();
   await p.locator('.av2-symptom', { hasText: 'Puerta desencajada' }).click();
   await p.locator('.av2-trail').waitFor();
   assert.equal(await p.locator('[data-act^="ver-clasica:"]').count(),0);

   // Códigos desde Guiada -> abre filtrado en Puertas y ‹ Volver regresa a Guiada
   await p.locator('[data-act="go-inicio"]').first().click();
   await p.locator('[data-act="ir-codigos"]').click();
   await p.locator('#av2-codigos-lista').waitFor();
   assert.equal(await p.locator('[data-act="codtema:puertas"]').getAttribute('aria-pressed'),'true');
   await fits();
   await p.locator('[data-act="back"]').click();
   await p.locator('.av2-symptom').first().waitFor();
   console.log('UT',serie,width+'x'+height,'OK');
  }

  // Documentos: 3 tarjetas (Manual, Retirada, Códigos) en móvil estrecho
  await p.setViewportSize({width:360,height:760});
  await p.locator('#av2-tab-docs').click();
  await p.locator('#av2-docs-lista').waitFor();
  assert.equal(await p.locator('#av2-docs-lista .av2-doc-card').count(),3);
  const docsTxt=await p.locator('#av2-docs-lista').innerText();
  assert.match(docsTxt,/Manual de actuación ante averías/);
  assert.match(docsTxt,/Criterios para la retirada de UTs a talleres/);
  assert.match(docsTxt,/Códigos de averías \(TIM \/ COSMOS\)/);
  assert.doesNotMatch(docsTxt,/Anomalías en puertas de viajeros/);
  await fits();

  // Manual · UT 500-550 con imágenes WebP y modal de zoom
  await p.locator('[data-act="manual:500"]').click();
  await p.locator('#av2-manual-body').waitFor();
  assert.ok(await p.locator('.av2-toc-list button').count()>=10);
  assert.ok(await p.locator('.av2-toc-item-pend').count()>=20);
  await checkImagesLoaded('#av2-manual-body');
  await p.locator('#av2-manual-body .av2-fig-btn').first().click();
  await p.locator('#av2-dialog[open] .av2-zoom-img').waitFor();
  await p.locator('#av2-dialog [data-act="close"]').click();
  await p.locator('#av2-dialog:not([open])').waitFor({state:'attached'});
  await fits();

  await p.fill('#av2-q-manual','1Q109');
  assert.equal(await p.locator('#av2-manual-body .av2-sec:not([hidden])').count(),1);
  await p.fill('#av2-q-manual','');

  // Manual · UT 600 con imágenes WebP
  await p.locator('[data-act="mserie:600"]').click();
  await p.locator('#av2-manual-body').waitFor();
  await checkImagesLoaded('#av2-manual-body');
  await fits();

  // Códigos desde Documentos
  await p.locator('#av2-tab-docs').click();
  await p.locator('[data-act="codigos"]').click();
  await p.locator('#av2-codigos-lista').waitFor();
  await fits();

  // Criterios de retirada
  await p.locator('#av2-tab-docs').click();
  await p.locator('#av2-docs-lista').waitFor();
  await p.locator('[data-act="retirada"]').first().click();
  await p.locator('#av2-ret-filas').waitFor();
  assert.equal(await p.locator('.av2-ret-card').count(),40);
  await p.fill('#av2-q-ret','RFJ');
  assert.equal(await p.locator('.av2-ret-card').count(),3);
  await p.fill('#av2-q-ret','nota 2');
  assert.equal(await p.locator('.av2-ret-card').count(),1);
  await p.locator('.av2-nota-det summary').click();
  assert.match(await p.locator('.av2-nota-det').innerText(),/andén/);
  await fits();
  console.log('Documentos, Manual (figuras + zoom), Códigos y Retirada OK');

  // UT 500: visor rápido BT 3D real (1-Q109 en M -> zoom al armario -> abrir puerta -> panel real con zoom)
  await p.setViewportSize({width:390,height:844});
  await p.goto(url+'?serie=500&check=bt');
  await p.locator('.av2-symptom').first().click(); // No abre ninguna puerta
  await p.locator('.av2-option').first().click();  // Un lado completo
  await p.locator('.av2-option', { hasText: 'Con averías en IRIS' }).click();
  await p.locator('[data-act="ver-bt:1-Q109:M"]').click();
  await p.locator('#av2-dialog[open] .panel-bt canvas').waitFor({timeout:12000});
  assert.equal(await p.locator('#av2-dialog .av2-bt-objetivo').count(),1);
  assert.match(await p.locator('#av2-3d-paso').innerText(),/1-Q109/);
  assert.equal(await p.locator('#av2-bt-ajustar').isVisible(),true);
  assert.equal(await p.locator('#av2-dialog .av2-3d-close').innerText(),'Cerrar');
  await p.locator('#av2-dialog .av2-3d-close').click();
  await p.locator('#av2-dialog:not([open])').waitFor({state:'attached'});

  // Esquema simplificado de coches (tirador + PMR) sigue operativo
  await p.locator('[data-act="go-inicio"]').first().click();
  await p.locator('[data-act="tren"]').click();
  await p.locator('[data-act="usize:5"]').click();
  await p.locator('[data-act="ucar:M1"]').click();
  assert.ok(await p.locator('.av2-emerg-dot').count()>=3);
  assert.match(await p.locator('.av2-car-scheme').innerText(),/PMR/);
  await p.locator('#av2-dialog [data-act="close"]').click();
  await p.locator('#av2-dialog:not([open])').waitFor({state:'attached'});

  // UT 600: visor rápido BT 3D real de puertas (51Q01–51Q03 resaltados juntos y cambio de coche M -> N)
  await p.goto(url+'?serie=600&check=bt');
  await p.locator('.av2-symptom', { hasText: 'Puerta no comunica' }).click();
  await p.locator('[data-act="ver-bt:51Q01,51Q02,51Q03:M"]').click();
  await p.locator('#av2-dialog[open] .panel-bt canvas').waitFor({timeout:12000});
  assert.equal(await p.locator('#av2-dialog .av2-bt-objetivo').count(),3);
  await p.locator('[data-act="bt-coche:N"]').click();
  await p.locator('#av2-dialog[open] #av2-3d-paso').filter({hasText:'Coche N'}).waitFor();
  await p.locator('#av2-dialog[open] .panel-bt canvas').waitFor({timeout:12000});
  assert.equal(await p.locator('#av2-dialog .av2-bt-objetivo').count(),3);
  await p.locator('#av2-dialog .av2-3d-close').click();
  await p.locator('#av2-dialog:not([open])').waitFor({state:'attached'});

  // Visor rápido By-Pass de Tracción (debe cargar canvas WebGL sin error) y Selector EM
  await p.goto(url+'?serie=500&check=bypass');
  await p.locator('.av2-symptom', { hasText: 'Puerta desbloqueada' }).click();
  await p.locator('.av2-option', { hasText: 'UT parada' }).click();
  await p.locator('[data-act="ver-pupitre:bypass-traccion"]').click();
  await p.locator('#av2-dialog[open] #av2-quick-lienzo canvas').waitFor({timeout:10000});
  assert.doesNotMatch(await p.locator('#av2-quick-lienzo').innerText(),/no disponible/i);
  assert.equal(await p.locator('#av2-dialog .av2-3d-close').innerText(),'Cerrar');
  await p.locator('#av2-dialog .av2-3d-close').click();
  await p.locator('#av2-dialog:not([open])').waitFor({state:'attached'});

  await p.goto(url+'?serie=500&check=quick3d');
  await p.locator('.av2-symptom').first().click();
  await p.locator('.av2-option').first().click();
  await p.locator('.av2-option', { hasText: 'Sin averías en IRIS' }).click();
  await p.locator('[data-act="ver-pieza:selector-emergencia"]').click();
  await p.locator('#av2-dialog[open] #av2-quick-lienzo canvas').waitFor({timeout:10000});
  assert.equal(await p.locator('#av2-dialog .av2-3d-close').innerText(),'Cerrar');
  await p.locator('#av2-dialog .av2-3d-close').click();
  await p.locator('#av2-dialog:not([open])').waitFor({state:'attached'});
  console.log('Visor rápido BT 3D real, Bypass tracción, esquema coche y Selector EM OK');

  // Pendientes (unificado con datos/revisiones.mjs): arranca filtrado en Averías (Averías + Común)
  await p.setViewportSize({width:360,height:760});
  await p.locator('#av2-tab-pendientes').click();
  await p.locator('#av2-pend-lista .av2-doc-card').first().waitFor();
  assert.equal(await p.locator('#av2-tab-pendientes').getAttribute('aria-pressed'),'true');
  assert.equal(await p.locator('[data-act="pendamb:averias"]').getAttribute('aria-pressed'),'true');
  assert.equal(await p.locator('#av2-pend-lista .av2-doc-card').count(),22);
  await fits();

  await p.locator('[data-act="pendamb:all"]').click();
  assert.equal(await p.locator('#av2-pend-lista .av2-doc-card').count(),24);
  await p.locator('[data-act="pendamb:aula"]').click();
  assert.equal(await p.locator('#av2-pend-lista .av2-doc-card').count(),18);
  await p.locator('[data-act="pendamb:all"]').click();

  await p.locator('[data-act="pendcat:Pegatinas"]').click();
  assert.ok(await p.locator('#av2-pend-lista .av2-doc-card').count()>=2);
  assert.match(await p.locator('#av2-pend-lista').innerText(),/prohibido/i);

  await p.locator('[data-act="pendcat:"]').click();
  await p.fill('#av2-q-pend','IRIS');
  assert.ok(await p.locator('#av2-pend-lista .av2-doc-card').count()>=1);
  await fits();

  // revisiones.html arranca filtrado en Aula y 3D e incluye ut600-n-06q03 y R18
  await p.goto(url.replace('/averias.html','/revisiones.html'));
  await p.locator('#lista-revisiones li').first().waitFor();
  assert.equal(await p.locator('[data-ambito="aula"]').getAttribute('aria-pressed'),'true');
  const idsRev=await p.locator('#lista-revisiones li').evaluateAll(els=>els.map(e=>e.id));
  assert.ok(idsRev.includes('ut600-n-06q03') && idsRev.includes('R18'));
  assert.equal(idsRev.length,18);
  console.log('Revisiones y Pendientes unificados OK');

  assert.deepEqual(errors,[]);
 } finally {
  await browser?.close();
  server.kill();
 }
})().catch(err=>{console.error(err);process.exitCode=1});
