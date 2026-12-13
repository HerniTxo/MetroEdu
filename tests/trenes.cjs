const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const url=new URL('planos.html',process.env.CATALOGO_URL || 'http://127.0.0.1:3000/');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']});
  try {
    const p=await browser.newPage({viewport:{width:1200,height:840}});
    const errores=[];
    p.on('pageerror',e=>errores.push(e.message));
    p.setDefaultTimeout(7500);
    await p.goto(url.href);
    await p.click('#unidad2d');
    for(const id of ['ut500-4','ut500-5','ut550-4','ut600-5']){
      await p.selectOption('#unidad',id);
      for(const vista of ['planta_bajo_bastidor','planta_cubierta','alzado_derecho','alzado_izquierdo']){
        await p.selectOption('#vista',vista);
        await p.waitForSelector('#papel svg');
        const n=Number(id.at(-1));
        assert.equal(await p.locator('#papel [data-component]').count(),n);
        const orden=await p.locator('#papel [data-component]').evaluateAll(nodes=>nodes.map(el=>el.getBoundingClientRect().left));
        assert.deepEqual(orden,[...orden].sort((a,b)=>vista==='alzado_derecho'?b-a:a-b));
      }
    }
    await p.locator('#papel [data-component="ut600-n4"]').click();
    assert.equal(await p.inputValue('#vista'),'alzado_derecho');
    await p.click('#trenes');
    const canvas=p.locator('#lienzo canvas');
    await canvas.waitFor();
    await p.waitForFunction(()=>document.querySelector('#lienzo canvas').width>300);
    await p.locator('[data-id="ut600-n4-bf-n"]').click();
    assert.match(await p.innerText('#seleccion3d'),/Bloque de freno N · BF-N/);
    const fijo=await canvas.screenshot();
    await p.waitForTimeout(350);
    assert.ok(fijo.equals(await canvas.screenshot()));
    assert.equal(await p.locator('#lienzo text').count(),0);
    await p.check('#cotas');
    await p.waitForSelector('#lienzo text');
    await p.click('#aproximar');
    await p.waitForTimeout(270);
    const intermedio=await canvas.screenshot();
    assert.ok(!fijo.equals(intermedio));
    await p.waitForTimeout(900);
    assert.ok(!intermedio.equals(await canvas.screenshot()));
    assert.equal(await p.inputValue('#camara'),'abajo');
    await p.getByText('Localizar en 2D').click();
    await p.waitForSelector('[data-component="ut600-n4-bf-n"].activo');
    await p.waitForSelector('.acotacion text');
    await p.uncheck('#cotas');
    assert.equal(await p.locator('.acotacion').count(),0);
    assert.equal(await p.innerText('#seleccion2d'),'Bloque de freno N · BF-N');
    assert.equal(await p.locator('#apartados details').count(),5);
    assert.equal(await p.locator('#objeto option').count(),76);
    await p.click('#detalle button:has-text("Consultar guía")');
    await p.waitForSelector('#guia-5 p');
    await p.selectOption('#serie-equipo','600');
    await p.selectOption('#tipo-equipo','R');
    await p.selectOption('#zona-equipo','bajos');
    await p.selectOption('#objeto','tren-bloque-r');
    await p.locator('#instalaciones button').first().click();
    await p.waitForSelector('[data-component="ut600-r5-bf-r"].activo');
    assert.match(await p.innerText('#seleccion2d'),/Bloque de freno R/);
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.click('#trenes');
    await p.click('[data-id="ut600-r5-p1"]');
    await p.click('#aproximar');
    const directo=await canvas.screenshot();
    await p.waitForTimeout(250);
    assert.ok(!directo.equals(await canvas.screenshot()));
    assert.equal(await p.locator('#animar').count(),0);
    await p.emulateMedia({reducedMotion:'no-preference'});
    await p.click('[data-id="ut600-r5-bf-r"]');
    await p.click('#aproximar');
    await canvas.press('ArrowLeft');
    assert.equal(await p.inputValue('#camara'),'libre');
    await p.click('#completa');
    await canvas.waitFor();
    await canvas.click();
    await p.getByText('Aislar coche').click();
    await p.waitForSelector('[data-id="ut600-r5-bf-r"]');
    assert.match(await p.innerText('#ficha'),/Coche R5/);
    await p.selectOption('#camara','arriba');
    const antes=await canvas.screenshot();
    await canvas.press('ArrowDown');
    assert.ok(!antes.equals(await canvas.screenshot()));
    await p.setViewportSize({width:375,height:812});
    await p.click('#completa');
    await canvas.waitFor();
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    const medidas=await p.evaluate(async()=>{
      const T=await import('./vendor/three/three.module.min.js');
      const {crearCatalogo}=await import('./planos/catalogo.mjs');
      const {montarTren}=await import('./planos/trenes.mjs');
      const datos=await (await fetch('./Planos_3D_coches/cotas_maestras.json')).json();
      const cat=crearCatalogo(datos,[]);
      let maxCoche=0,maxUnidad=0;
      const modelos=new Set();
      function cerca(a,b) {if(Math.abs(a-b)>.00001 || !Number.isFinite(a)) throw Error(a+' ≠ '+b);}
      function contar(tren) {
        let n=0;
        tren.raiz.traverse(o=>{
          if(o.isMesh)n+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);
        });
        return n;
      }
      for(const u of cat.unidades.values()){
        const tren=montarTren(T,datos,cat,u);
        maxUnidad=Math.max(maxUnidad,contar(tren));
        let fin=0;
        for(const [i,pos] of u.coches.entries()){
          const c=cat.coches.get(pos.id);
          const raiz=tren.raiz.children[i];
          const x=raiz.localToWorld(new T.Vector3()).x;
          const x2=raiz.localToWorld(new T.Vector3(c.longitud/1000,0,0)).x;
          cerca(Math.min(x,x2),i?fin+.64:0);
          cerca(Math.sign(x2-x),pos.sentido);
          if(i) {
            const lado=pos.sentido===1?'e1':'e2';
            const previo=u.coches[i-1];
            const anterior=previo.sentido===1?'e2':'e1';
            const a=tren.limites.get(previo.id+'-fuelle-'+anterior);
            const b=tren.limites.get(c.id+'-fuelle-'+lado);
            cerca(a.max.x,fin+.32);
            cerca(a.max.x,b.min.x);
          }
          fin=Math.max(x,x2);
          const puerta=tren.limites.get(c.id+'-p1').getCenter(new T.Vector3());
          cerca(Math.sign(puerta.z),-pos.sentido);
          const individual=montarTren(T,datos,cat,u,c.id);
          modelos.add(c.modelo);
          maxCoche=Math.max(maxCoche,contar(individual));
          cerca(individual.raiz.children.length,1);
          individual.liberar();
        }
        cerca(fin,u.longitud/1000);
        tren.liberar();
      }
      return {maxCoche,maxUnidad,modelos:modelos.size};
    });
    console.log(medidas);
    assert.equal(medidas.modelos,6);
    assert.ok(medidas.maxCoche<50000);
    assert.deepEqual(errores,[]);
  } finally {await browser.close();}
})();
