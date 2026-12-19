const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {gzipSync}=require('node:zlib');
const url=new URL('planos.html',process.env.CATALOGO_URL || 'http://127.0.0.1:3000/');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']});
  try{
    const p=await browser.newPage({reducedMotion:'reduce',viewport:{width:1366,height:900}});
    p.setDefaultTimeout(6500);
    const errores=[],recursos=[];
    p.on('pageerror',e=>errores.push(e.message));
    p.on('response',r=>{
      if(r.url().includes('__metroedu_revision')) return;
      if(!r.ok()) errores.push(r.url());
      recursos.push(r);
    });
    await p.goto(url.href);
    await p.waitForSelector('#lienzo canvas');
    const inicio=recursos.slice();
    assert.equal(inicio.filter(r=>r.url().includes('three.module')).length,1);
    assert.ok(!inicio.some(r=>/\.(svg|pdf|png|webp)(\?|$)/.test(r.url())&&!/\/models\/pegatinas\/[^/?]+\.webp(\?|$)/.test(r.url())));
    const bytes=async lista=>(await Promise.all(lista.map(async r=>gzipSync(await r.body()).length))).reduce((a,b)=>a+b,0);
    const base=await bytes(inicio);
    assert.ok(base<350000);
    const canvas=p.locator('#lienzo canvas');
    await canvas.waitFor();
    const extra=await bytes(recursos.slice(inicio.length));
    assert.ok(extra<300000);
    await p.evaluate(async()=>{
      const T=await import('./vendor/three/three.module.min.js');
      const {prepararOclusion}=await import('./planos/oclusion.mjs');
      const raiz=new T.Group();
      const muro=new T.Group();
      const geometria=new T.BoxGeometry(.08,2,.1);
      const material=new T.MeshBasicMaterial();
      muro.add(new T.Mesh(geometria,material));
      muro.position.set(.15,0,2);
      raiz.add(muro);
      const limites=new Map([['pieza',new T.Box3(new T.Vector3(-.2,-.2,-.2),new T.Vector3(.2,.2,.2))]]);
      const oclusion=prepararOclusion(T,{raiz,limites,capas:{izquierdo:muro},soporte:()=>null},{montajes:new Map()});
      const cam=new T.OrthographicCamera(-3,3,3,-3,.1,100);
      function comprobar(z,esperada){
        cam.position.z=z;
        cam.lookAt(0,0,0);
        cam.updateMatrixWorld(true);
        oclusion.dibujar(cam,'pieza',()=>{
          if(muro.visible!==esperada) throw Error('Visibilidad del obstáculo incorrecta');
        });
      }
      comprobar(10,false);
      comprobar(-10,true);
      muro.visible=false;
      comprobar(-10,false);
      comprobar(10,false);
      if(muro.visible) throw Error('Se restauró una pared ocultada manualmente');
      geometria.dispose();
      material.dispose();
    });
    console.log('Bytes gzip estimados en frío',{inicio:base,adicional3D:extra});
    assert.equal(await p.locator('#acercar,#alejar').count(),0);
    {
      const antes=await canvas.screenshot();
      const caja=await canvas.boundingBox();
      await p.mouse.move(caja.x+caja.width/2,caja.y+caja.height/2);
      await p.mouse.wheel(0,-240);
      await p.waitForTimeout(360);
      assert.ok(!antes.equals(await canvas.screenshot()));
    }
    for(const [serie,coches] of [[500,5],[500,4],[550,4],[600,5]]){
      const cambioSerie=p.locator('#series [data-serie="'+serie+'"]');
      if(await cambioSerie.isVisible()) await cambioSerie.click();
      await p.click('#completa');
      if(serie===500){
        const cambioComposicion=p.locator('#composicion [data-coches="'+coches+'"]');
        if(await cambioComposicion.isVisible()) await cambioComposicion.click();
      }
      await canvas.waitFor();
      assert.equal(await p.locator('#lista button').count(),coches);
      await p.click('#individual');
      await canvas.waitFor();
    }
    assert.equal(await p.locator('#dibujos,#vista,#papel svg').count(),0);
    assert.deepEqual(errores,[]);
  }finally{await browser.close();}
})();
