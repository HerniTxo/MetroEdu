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
    await p.goto(url.href+'?vista=2d');
    await p.waitForSelector('#aviso:not([hidden]):has-text("WebGL")');
    assert.equal(await p.locator('#vista,#dibujos,#papel svg').count(),0);
    // Las fuentes permanecen disponibles, sin cargar un visor paralelo.
    const fs=require('node:fs'),path=require('node:path');
    let total=0;
    for(const dir of ['Planos_3D_coches/SVG','Planos_Interiores_3D/SVG_Interior']){
      const ruta=path.join(__dirname,'..',dir);
      for(const archivo of fs.readdirSync(ruta,{recursive:true}).filter(a=>a.endsWith('.svg'))){
        assert.match(fs.readFileSync(path.join(ruta,archivo),'utf8'),/<svg[\s>]/);
        total++;
      }
    }
    assert.ok(total>=112);
    await p.click('#dossier');
    for(let i=1;i<=33;i++){
      await p.selectOption('#lamina',String(i));
      await p.locator('#papel img').evaluate(img=>img.decode());
      assert.ok((await p.getAttribute('#original','href')).endsWith('#page='+(i>17?i-17:i)));
    }
    await p.click('#buscar-planos');
    await p.waitForSelector('#aviso:not([hidden]):has-text("WebGL")');
    assert.deepEqual(errores,[]);
    console.log(total+' SVG originales y 33 láminas comprobados sin WebGL.');
  }finally{await browser.close();}
  const activo=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']});
  try{
    const p=await activo.newPage({viewport:{width:375,height:812},hasTouch:true,isMobile:true});
    p.setDefaultTimeout(7500);
    const errores=[];
    p.on('pageerror',e=>errores.push(e.message));
    await p.goto(url.href);
    await p.waitForSelector('#lienzo canvas');
    await p.click('#dossier');
    await p.selectOption('#lamina','7');
    await p.getByRole('button',{name:'Abrir tren en 3D'}).tap();
    await p.waitForSelector('#lienzo canvas');
    assert.equal(await p.locator('#panel-lista').evaluate(e=>e.open),false);
    await p.locator('#resumen-lista').tap();
    assert.equal(await p.locator('#camara').count(),0);
    for(const modelo of Object.values(datos.cars)){
      const serie=modelo.is_600?600:500;
      const cambioSerie=p.locator('#series [data-serie="'+serie+'"]');
      if(await cambioSerie.isVisible()) await cambioSerie.tap();
      const numero={M:'M1',N:'N2',R:'R5'}[modelo.car_type];
      await p.getByRole('button',{name:numero,exact:true}).tap();
      const id='ut'+serie+'-'+numero.toLowerCase();
      await p.locator('[data-id="'+id+'-p1"]').tap();
      assert.match(await p.innerText('#vista-actual'),new RegExp('Coche '+numero));
      if(numero==='R5'){
        await p.locator('[data-id="'+id+'-bf-r"]').tap();
        assert.match(await p.innerText('#seleccion3d'),/Bloque neumático/);
      }
    }
    await p.check('#dark-mode');
    assert.equal(await p.getAttribute('html','data-theme'),'dark');
    assert.deepEqual(errores,[]);
  }finally{await activo.close();}
})();
