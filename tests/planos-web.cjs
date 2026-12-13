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
          // Comparar las ventanas con la revisión y el resto con el plano de origen.
          const coincide=await svg.evaluate(async (node,ruta)=>{
            const xml=await (await fetch('./Planos_3D_coches/SVG/'+ruta+'.svg')).text();
            const original=new DOMParser().parseFromString(xml,'image/svg+xml').documentElement;
            const copia=node.cloneNode(true);
            if(ruta.includes('_M_')){
              const anchos=ruta.endsWith('vista_frontal_cabina')?['440']:ruta.includes('/alzado_')?['260','330']:['590'];
              for(const rect of original.querySelectorAll('#bogies_couplers rect[stroke-dasharray]')){
                if(anchos.includes(rect.getAttribute('width'))) rect.remove();
              }
            }
            copia.querySelectorAll('[data-marca-extremo]').forEach(n=>n.remove());
            if(ruta.includes('/alzado_')){
              const rev=await (await fetch('./Planos_Interiores_3D/SVG/'+ruta+'.svg')).text();
              const corregido=new DOMParser().parseFromString(rev,'image/svg+xml');
              const selector='#windows_doors rect[height="1080"]';
              const ventanas=[...copia.querySelectorAll(selector)];
              const esperadas=[...corregido.querySelectorAll(selector)];
              const extremos=ruta.includes('_M_')?1:2;
              const selectorBoton='#details circle[cy="-1750"]';
              const botones=[...copia.querySelectorAll(selectorBoton)];
              const centros=[...original.querySelectorAll(selectorBoton)];
              if(botones.length!==3) return false;
              for(const [i,b] of botones.entries()){
                const delta=Number(b.getAttribute('cx'))-Number(centros[i].getAttribute('cx'));
                if(delta!==(ruta.includes('S600')?100:-100)) return false;
                if(ruta.startsWith('livery_color') && b.getAttribute('fill')!=='#16c963') return false;
                b.remove();
                centros[i].remove();
              }
              for(const ancho of ['1100','850'])
                if(ventanas.filter(v=>v.getAttribute('width')===ancho).length!==extremos) return false;
              if(ventanas.length!==esperadas.length || ventanas.some((v,i)=>!v.isEqualNode(esperadas[i]))) return false;
              for(const dibujo of [original,copia]) dibujo.querySelectorAll(selector).forEach(n=>n.remove());
            }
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
    const interiores=require('../Planos_Interiores_3D/cotas_interiores_maestras.json');
    for(const modelo of Object.values(datos.cars)){
      await p.selectOption('#unidad',modelo.is_600?'ut600-5':'ut500-5');
      await p.locator('#semis button').getByText({M:'M1',N:'N2',R:'R5'}[modelo.car_type]).click();
      const car=interiores.cars[modelo.code];
      for(const {view} of interiores.png_calibration_interior[modelo.code]){
        await p.selectOption('#vista',view);
        for(const estilo of ['color','linea']){
          await p.click('#'+estilo);
          await svg.locator('[data-component]').first().waitFor();
          assert.ok((await p.getAttribute('#original','href')).endsWith(view+'.png'));
          if(modelo.car_type==='M'){
            assert.equal(await svg.locator('[data-component$="-pmr"],[data-component$="-90s09"],#wall_door_equipment rect[x="4755"][width="90"][height="120"]').count(),0);
            if(view==='interior_planta_suelo') assert.equal(await svg.locator('#shell_walls_windows rect[fill="#16704c"] + g polyline').count(),2);
          }
          if(view.includes('alzado')){
            const desdeDentro=x=>view.endsWith('_izq')?car.length-x:x;
            const puertas=car.doors_x.map(desdeDentro);
            for(const [selector,signo] of [['[data-component*="-desb-"]',-1],['[data-component$="-t1"],[data-component$="-t2"],[data-component$="-t3"]',1]]){
              const centros=await svg.locator(selector).evaluateAll(ns=>ns.map(n=>Number(n.getAttribute('x'))+Number(n.getAttribute('width'))/2));
              if(signo<0) assert.equal(centros.length,3);
              for(const x of centros){
                const puerta=puertas.reduce((a,b)=>Math.abs(a-x)<Math.abs(b-x)?a:b);
                assert.equal(Math.sign(x-puerta),signo);
              }
            }
            const xs=await svg.locator('#wall_door_equipment circle[cy="-1750"]').evaluateAll(ns=>ns.map(n=>Number(n.getAttribute('cx'))));
            assert.deepEqual(xs,car.doors_x.map(x=>(view.endsWith('der')?car.length-x:x)+(modelo.is_600?100:-100)));
            await svg.locator('[data-component*="-apertura-"]').first().click();
            assert.match(await p.innerText('#funcion2d'),/Solicita la apertura/);
          }
          total++;
        }
      }
    }
    assert.equal(total,112);
    for(const [unidad,vecino] of [['ut500-4','N'],['ut500-5','R'],['ut550-4','N'],['ut600-5','R']]){
      await p.selectOption('#unidad',unidad);
      for(const numero of vecino==='R'?['N2','N4','R5']:['N2','N4']){
        await p.locator('#semis').getByRole('button',{name:numero,exact:true}).click();
        const esperado=numero==='R5'?['N2','N4']:['M',vecino];
        for(const vista of ['alzado_izquierdo','alzado_derecho','interior_alzado_pared_izq','interior_alzado_pared_der']){
          await p.selectOption('#vista',vista);
          const marcas=svg.locator('[data-marca-extremo]');
          await marcas.first().waitFor();
          const sentidoDirecto=vista.endsWith('izquierdo')||vista.endsWith('_der');
          assert.deepEqual(await marcas.allTextContents(),sentidoDirecto?
            ['← '+esperado[0],esperado[1]+' →']:[esperado[0]+' →','← '+esperado[1]]);
          assert.equal(await marcas.first().getAttribute('font-size'),'500');
          const xs=await marcas.evaluateAll(ns=>ns.map(n=>Number(n.getAttribute('x'))));
          assert.equal(xs[0]<xs[1],sentidoDirecto);
        }
      }
      await p.click('#unidad2d');
      await p.selectOption('#vista','alzado_izquierdo');
      const rotulos=svg.locator('[data-marca-extremo]');
      await rotulos.first().waitFor();
      assert.deepEqual([...new Set(await rotulos.allTextContents())],
        vecino==='R'?['M1','N2','R5','N4','M3']:['M1','N2','N4','M3']);
      await p.click('#solo2d');
    }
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
    await bf.dblclick();
    assert.ok(parseInt(await p.getAttribute('#ajustar','data-zoom'))>100);
    await p.click('#color');
    await p.waitForSelector('[data-component="ut600-m1-bf-m"].activo');
    await p.click('#mas');
    assert.equal(await p.getAttribute('#ajustar','data-zoom'),'150 %');
    await p.click('summary');
    await p.getByLabel('Bajos',{exact:true}).uncheck();
    assert.ok(await bf.isHidden());
    await p.getByLabel('Bajos',{exact:true}).check();
    await p.click('#dossier');
    for(let i=1;i<=33;i++){
      await p.selectOption('#lamina',String(i));
      await p.locator('#papel img').evaluate(img=>img.decode());
      assert.ok((await p.getAttribute('#original','href')).endsWith('#page='+(i>17?i-17:i)));
    }
    await p.selectOption('#lamina',{value:'7'});
    await p.locator('#papel img').evaluate(img=>img.decode());
    await p.locator('#ficha').getByRole('button',{name:'Abrir plano interactivo'}).click();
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
    console.log('112 SVG y 33 láminas comprobados sin WebGL.');
  } finally { await browser.close(); }
})();
