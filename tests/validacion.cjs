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
    await p.goto(url.href+'?vista=2d');
    await p.waitForSelector('#papel svg');
    const inicio=recursos.slice();
    assert.ok(!inicio.some(r=>/three.module|\.pdf|\.png|\.webp/.test(r.url())));
    const bytes=async lista=>(await Promise.all(lista.map(async r=>gzipSync(await r.body()).length))).reduce((a,b)=>a+b,0);
    const base=await bytes(inicio);
    assert.ok(base<150000);
    const zoom=()=>p.evaluate(()=>parseFloat(document.querySelector('#papel').style.width));
    await p.click('#mas');
    await p.waitForTimeout(70);
    const medio=await zoom();
    assert.ok(medio>100 && medio<150);
    await p.click('#mas');
    await p.waitForTimeout(360);
    assert.equal(await zoom(),225);
    await p.click('#ajustar');
    await p.waitForTimeout(350);
    assert.equal(await zoom(),100);
    await p.click('#trenes');
    const canvas=p.locator('#lienzo canvas');
    await canvas.waitFor();
    const extra=await bytes(recursos.slice(inicio.length));
    assert.ok(extra<300000);
    await p.evaluate(async()=>{
      const T=await import('./vendor/three/three.module.min.js');
      const {prepararOclusion}=await import('./planos/oclusion.mjs');
      const raiz=new T.Group();
      const muro=new T.Group();
      const geometria=new T.BoxGeometry(2,2,.1);
      const material=new T.MeshBasicMaterial();
      muro.add(new T.Mesh(geometria,material));
      muro.position.z=2;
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
    for(const id of ['acercar','alejar']){
      const antes=await canvas.screenshot();
      await p.click('#'+id);
      await p.waitForTimeout(360);
      assert.ok(!antes.equals(await canvas.screenshot()));
    }
    for(const valor of ['ut500-4','ut500-5','ut550-4','ut600-5']){
      await p.selectOption('#unidad',valor);
      await p.click('#completa');
      await canvas.waitFor();
      assert.equal(await p.locator('#lista button').count(),Number(valor.at(-1)));
      await p.click('#individual');
      await canvas.waitFor();
    }
    await p.click('#dibujos');
    await p.waitForSelector('#papel svg');
    assert.equal(await canvas.count(),0);
    assert.deepEqual(errores,[]);
  }finally{await browser.close();}
})();
