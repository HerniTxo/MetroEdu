const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const url=new URL('planos.html',process.env.CATALOGO_URL || 'http://127.0.0.1:3000/');
async function registrarMarcha(){
  const {Scene}=await import('./vendor/three/three.module.min.js');
  window.desfiles=[];
  const actualizarEscena=Scene.prototype.updateMatrixWorld;
  Scene.prototype.updateMatrixWorld=function(...args){
    const trenes=this.children.filter(g=>g.isGroup && g.children[0]?.name.startsWith('ut'));
    if(trenes.length===2){
      const fotograma=trenes.map(g=>({coches:g.children.length,x:g.position.x,z:g.position.z}));
      window.desfiles.push([...fotograma,window.escalas?.at(-1)]);
    }
    return actualizarEscena.apply(this,args);
  };
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']});
  try {
    const p=await browser.newPage({viewport:{width:1200,height:840}});
    const errores=[];
    p.on('pageerror',e=>errores.push(e.message));
    p.setDefaultTimeout(7500);
    await p.goto(url.href+'?elemento=ut600-n4&unidad=ut600-5');
    const canvas=p.locator('#lienzo canvas');
    await canvas.waitFor();
    await p.waitForFunction(()=>document.querySelector('#lienzo canvas').width>300);
    assert.equal(await p.locator('#camara,#abrir-coche,#ver-cabina,[data-parte="izquierdo"],[data-parte="derecho"],#unidad').count(),0);
    assert.deepEqual(await p.locator('#series button:visible').allInnerTexts(),['500','550']);
    await p.click('[data-id="ut600-n4-techo-n-r"]');
    assert.ok(await p.isVisible('#aproximar'));
    const antesTecho=await canvas.screenshot();
    await p.click('#techo');
    assert.equal(await p.getAttribute('#techo','aria-pressed'),'false');
    assert.ok(await p.isHidden('[data-id="ut600-n4-techo-n-r"]'));
    assert.ok(await p.isHidden('#aproximar'));
    assert.ok(!antesTecho.equals(await canvas.screenshot()));
    await p.click('#techo');
    assert.equal(await p.getAttribute('#techo','aria-pressed'),'true');
    assert.ok(await p.isVisible('[data-id="ut600-n4-techo-n-r"]'));
    assert.equal(await p.locator('#ver-interior').count(),0);
    await p.click('#encuadrar');
    await p.waitForTimeout(900);
    await p.evaluate(async()=>{
      // Three.js define render en cada instancia. Leer la proyección de la cámara ortográfica.
      window.escalas=[];
      const { OrthographicCamera }=await import('./vendor/three/three.module.min.js');
      const actualizar=OrthographicCamera.prototype.updateProjectionMatrix;
      OrthographicCamera.prototype.updateProjectionMatrix=function(){
        if(document.querySelector('#lienzo canvas')) window.escalas.push(this.right-this.left);
        return actualizar.call(this);
      };
    });
    await canvas.press('ArrowRight');
    await p.waitForTimeout(300);
    const escalas=await p.evaluate(()=>window.escalas);
    assert.ok(escalas.length>2 && escalas.every(v=>Math.abs(v-escalas[0])<1e-8));
    await p.locator('[data-id="ut600-n4-bf-n"]').click();
    assert.match(await p.innerText('#seleccion3d'),/Bloque neumático · BF-N/);
    const fijo=await canvas.screenshot();
    await p.waitForTimeout(350);
    assert.ok(fijo.equals(await canvas.screenshot()));
    assert.equal(await p.locator('#lienzo text').count(),0);
    assert.equal(await p.locator('#cotas').count(),0);
    // Comprobar fotogramas de la cámara incluso si la captura tarda más que la transición.
    await p.evaluate(()=>{window.escalas=[];});
    await p.click('#aproximar');
    await p.waitForTimeout(1000);
    const zoom=await p.evaluate(()=>window.escalas);
    assert.ok(zoom.some(v=>v<escalas[0] && v>zoom.at(-1)));
    assert.ok(!fijo.equals(await canvas.screenshot()));
    assert.equal(await p.innerText('#seleccion3d'),'Bloque neumático · BF-N');
    await p.evaluate(registrarMarcha);
    await p.click('[data-id="ut600-n4-p1"]');
    await p.click('#aproximar');
    await p.waitForTimeout(1000);
    const lienzoInicial=await canvas.elementHandle();
    const escalaCoche=await p.evaluate(()=>{const zoom=window.escalas.at(-1); window.escalas=[]; return zoom;});
    await p.getByRole('button',{name:'N2',exact:true}).click();
    await p.waitForSelector('[data-id="ut600-n2-p1"][aria-pressed="true"]');
    assert.ok(await lienzoInicial.evaluate(c=>c===document.querySelector('#lienzo canvas')));
    await p.waitForTimeout(750);
    const cambioCoche=await p.evaluate(()=>window.escalas);
    assert.ok(cambioCoche.length>3 && cambioCoche.every(v=>Math.abs(v-escalaCoche)<1e-8));
    const desfileCoche=await p.evaluate(()=>window.desfiles.splice(0));
    assert.ok(desfileCoche.some(([sale,entra])=>sale.coches===1 && entra.coches===1 &&
      sale.x<0 && entra.x>0 && sale.z===0 && entra.z===0));
    await p.click('#completa');
    await p.waitForTimeout(750);
    const anchuraUnidad=await p.evaluate(()=>window.escalas.at(-1));
    assert.ok(anchuraUnidad>escalaCoche);
    const cambioModo=await p.evaluate(()=>window.desfiles.splice(0));
    assert.ok(cambioModo.some(([sale,entra,anchura])=>sale.coches===1 && entra.coches===5 &&
      sale.x<0 && entra.x>0 && anchura>escalaCoche && anchura<anchuraUnidad));
    assert.ok(await lienzoInicial.evaluate(c=>c===document.querySelector('#lienzo canvas')));
    await p.goto(url.href+'?elemento=ut600-r5-bf-r&vista=2d');
    await p.waitForSelector('[data-id="ut600-r5-bf-r"][aria-pressed="true"]');
    assert.match(await p.innerText('#seleccion3d'),/Bloque neumático/);
    await p.emulateMedia({reducedMotion:'reduce'});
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
    // Reglas de serie, coches visibles y memoria entre 550, 600 y 500.
    for(const [serie,coches] of [[500,['M1','N2','R5','N4','M3']],[550,['M1','N2','N4','M3']],[600,['M1','N2','R5','N4','M3']]]){
      await p.click('#series [data-serie="'+serie+'"]');
      await canvas.waitFor();
      assert.deepEqual(await p.locator('#semis button').allInnerTexts(),coches);
    }
    await p.click('#completa');
    await canvas.waitFor();
    assert.ok(await p.isHidden('#semis'));
    const lienzoUnidad=await canvas.elementHandle();
    await p.evaluate(registrarMarcha);
    await p.click('#series [data-serie="500"]');
    await p.waitForFunction(()=>window.desfiles.some(([sale,entra])=>sale.coches===5 && entra.coches===5 && sale.x<0 && entra.x>0));
    assert.equal(await p.locator('#lista button').count(),5);
    assert.ok(await p.isVisible('#composicion'));
    assert.equal(await p.locator('#composicion button:visible').getAttribute('data-coches'),'4');
    for(const cantidad of [4,5]){
      await p.click('#composicion [data-coches="'+cantidad+'"]');
      assert.equal(await p.locator('#lista button').count(),cantidad);
      assert.ok(await lienzoUnidad.evaluate(c=>c===document.querySelector('#lienzo canvas')));
      await p.waitForTimeout(750);
    }
    const desfileUnidad=await p.evaluate(()=>window.desfiles);
    for(const cantidad of [4,5]){
      assert.ok(desfileUnidad.some(([sale,entra])=>sale.coches===9-cantidad && entra.coches===cantidad &&
        sale.x<0 && entra.x>0 && sale.z===0 && entra.z===0));
    }
    await p.click('#techo');
    assert.equal(await p.getAttribute('#techo','aria-pressed'),'false');
    await p.click('#techo');
    await p.click('#series [data-serie="550"]');
    await canvas.waitFor();
    assert.ok(await p.isHidden('#semis'));
    await p.click('#series [data-serie="500"]');
    await canvas.waitFor();
    assert.equal(await p.locator('#lista button').count(),4);
    await p.click('#individual');
    await canvas.waitFor();
    assert.deepEqual(await p.locator('#semis button').allInnerTexts(),['M1','N2','R5','N4','M3']);
    await p.click('#completa');
    await canvas.waitFor();
    assert.equal(await p.locator('#lista button').count(),4);
    // Doble clic en unidad completa abre la vista individual del coche pulsado.
    await p.waitForTimeout(750);
    await canvas.dblclick();
    await p.waitForSelector('#completa:visible');
    await p.waitForSelector('#ficha h2');
    assert.match(await p.innerText('#ficha'),/Coche /);
    const antes=await canvas.screenshot();
    await canvas.press('ArrowDown');
    assert.ok(!antes.equals(await canvas.screenshot()));
    // Comprobar la fila compacta en móvil sin desbordamiento ni saltos de línea.
    for(const ancho of [360,375]){
      await p.setViewportSize({width:ancho,height:812});
      if(await p.isVisible('#individual')) await p.click('#individual');
      await canvas.waitFor();
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      const [modo,techo]=await Promise.all([p.locator('#completa').boundingBox(),p.locator('#techo').boundingBox()]);
      assert.equal(modo.x,techo.x);
      assert.ok(modo.y<techo.y);
      assert.deepEqual(await p.locator('#semis [role="group"]').evaluateAll(gs=>gs.map(g=>g.getAttribute('aria-label'))),
        ['Semiunidad 1','Semiunidad 2']);
      const ok=await p.locator('#barra-principal button:visible').evaluateAll(btns=>{
        const tops=btns.map(b=>b.getBoundingClientRect().top);
        const rights=btns.map(b=>b.getBoundingClientRect().right);
        const card=btns[0].closest('.controles-visor').getBoundingClientRect();
        return btns.length>0 && Math.max(...tops)-Math.min(...tops)<=6 && Math.max(...rights)<=card.right+1;
      });
      assert.ok(ok,'La barra debe caber en una línea en ancho '+ancho);
      await p.click('#completa');
      await canvas.waitFor();
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    for(const [serie,hoja] of [[500,'e1'],[550,'e1'],[600,'e2']]){
      const id='ut'+serie+'-m1-apertura-p1-'+hoja;
      await p.goto(url.href+'?elemento='+id+'&vista=2d');
      await p.waitForSelector('[data-id="'+id+'"][aria-pressed="true"]');
      assert.equal(await p.getAttribute('#techo','aria-pressed'),'false');
      await p.click('[data-id="ut'+serie+'-m1-pupitre"]');
      await p.click('[data-id="'+id+'"]');
      assert.equal(await p.getAttribute('[data-id="'+id+'"]','aria-pressed'),'true');
    }
    await p.evaluate(async()=>{
      const { OrthographicCamera }=await import('./vendor/three/three.module.min.js');
      window.camaras=[];
      const actualizar=OrthographicCamera.prototype.updateProjectionMatrix;
      OrthographicCamera.prototype.updateProjectionMatrix=function(){
        window.camaras.push({w:this.right-this.left,cx:(this.left+this.right)/2,cy:(this.top+this.bottom)/2});
        return actualizar.call(this);
      };
      window.enviarToque=(el,tipo,activos,cambiados=activos)=>{
        const mk=([id,x,y])=>new Touch({identifier:id,target:el,clientX:x,clientY:y,pageX:x,pageY:y});
        const tAct=activos.map(mk), tCamb=cambiados.map(mk);
        el.dispatchEvent(new TouchEvent(tipo,{bubbles:true,cancelable:true,touches:tAct,targetTouches:tAct,changedTouches:tCamb}));
      };
      window.esperarFrame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    });
    assert.match(await p.getAttribute('meta[name="viewport"]','content'),/user-scalable=no/);
    await p.click('[data-id="ut600-m1-bf-m"]');
    await p.getByRole('button',{name:'Aislar pieza'}).click();
    const preview=p.locator('dialog#pieza .escena canvas');
    await preview.waitFor();
    await p.evaluate(async()=>{
      const c=document.querySelector('dialog#pieza .escena canvas');
      const r=c.getBoundingClientRect();
      const x=r.left+r.width/2, y=r.top+r.height/2;
      await window.esperarFrame();
      window.antesPellizco=window.camaras.at(-1);
      window.camaras=[];
      window.enviarToque(c,'touchstart',[[1,x-30,y]]);
      window.enviarToque(c,'touchstart',[[1,x-30,y],[2,x+30,y]],[[2,x+30,y]]);
      window.enviarToque(c,'touchmove',[[1,x-60,y],[2,x+60,y]]);
      await window.esperarFrame();
      window.trasPellizco=window.camaras.at(-1);
      window.camaras=[];
      window.enviarToque(c,'touchmove',[[1,x-20,y+20],[2,x+100,y+20]]);
      await window.esperarFrame();
      window.trasPan2=window.camaras.at(-1);
    });
    const resPreview=await p.evaluate(()=>({a:window.antesPellizco,p:window.trasPellizco,pan:window.trasPan2}));
    assert.ok(resPreview.p && resPreview.pan);
    assert.ok(!resPreview.a || resPreview.p.w<resPreview.a.w);
    assert.ok(resPreview.pan.cx<resPreview.p.cx && resPreview.pan.cy>resPreview.p.cy);
    const antesSoltarPreview=await preview.screenshot();
    await p.evaluate(async()=>{
      const c=document.querySelector('dialog#pieza .escena canvas');
      const r=c.getBoundingClientRect();
      const x=r.left+r.width/2, y=r.top+r.height/2;
      window.enviarToque(c,'touchend',[[2,x+100,y+20]],[[1,x-20,y+20]]);
      window.enviarToque(c,'touchmove',[[2,x+150,y+20]]);
      await window.esperarFrame();
    });
    assert.ok(antesSoltarPreview.equals(await preview.screenshot()));
    await p.evaluate(async()=>{
      const c=document.querySelector('dialog#pieza .escena canvas');
      const r=c.getBoundingClientRect();
      const x=r.left+r.width/2, y=r.top+r.height/2;
      window.enviarToque(c,'touchend',[],[[2,x+150,y+20]]);
      window.enviarToque(c,'touchstart',[[3,x,y]]);
      window.enviarToque(c,'touchmove',[[3,x+50,y]]);
      window.enviarToque(c,'touchend',[],[[3,x+50,y]]);
      await window.esperarFrame();
    });
    assert.ok(!antesSoltarPreview.equals(await preview.screenshot()));
    const antesGiroPreview=await preview.screenshot();
    await p.evaluate(async()=>{
      const c=document.querySelector('dialog#pieza .escena canvas');
      const r=c.getBoundingClientRect();
      const x=r.left+r.width/2, y=r.top+r.height/2;
      const a=.55;
      window.enviarToque(c,'touchstart',[[4,x-50,y]]);
      window.enviarToque(c,'touchstart',[[4,x-50,y],[5,x+50,y]],[[5,x+50,y]]);
      window.enviarToque(c,'touchmove',[[4,x-50*Math.cos(a),y-50*Math.sin(a)],[5,x+50*Math.cos(a),y+50*Math.sin(a)]]);
      window.enviarToque(c,'touchend',[],[[4,x-50*Math.cos(a),y-50*Math.sin(a)],[5,x+50*Math.cos(a),y+50*Math.sin(a)]]);
      await window.esperarFrame();
    });
    assert.ok(!antesGiroPreview.equals(await preview.screenshot()),'El giro con dos dedos debe rotar la pieza en 3D');
    await p.evaluate(async()=>{
      const c=document.querySelector('dialog#pieza .escena canvas');
      const r=c.getBoundingClientRect();
      const x=r.left+r.width/2, y=r.top+r.height/2;
      window.camaras=[];
      window.enviarToque(c,'touchstart',[[6,x,y]]);
      window.enviarToque(c,'touchend',[],[[6,x,y]]);
      window.enviarToque(c,'touchstart',[[7,x,y]]);
      window.enviarToque(c,'touchend',[],[[7,x,y]]);
    });
    await p.waitForTimeout(350);
    const previewRecentrado=await p.evaluate(()=>window.camaras.at(-1));
    assert.ok(previewRecentrado && Math.abs(previewRecentrado.w-resPreview.a.w)<1e-3 && Math.abs(previewRecentrado.cx)<1e-3);
    await p.click('dialog#pieza form button');
    await canvas.waitFor();
    await p.click('#encuadrar');
    await p.waitForTimeout(750);
    await p.evaluate(async()=>{
      const c=document.querySelector('#lienzo canvas');
      const r=c.getBoundingClientRect();
      const x=r.left+r.width/2, y=r.top+r.height/2;
      window.antesPellizco=window.camaras.at(-1);
      window.camaras=[];
      window.enviarToque(c,'touchstart',[[1,x-30,y]]);
      window.enviarToque(c,'touchstart',[[1,x-30,y],[2,x+30,y]],[[2,x+30,y]]);
      window.enviarToque(c,'touchmove',[[1,x-60,y],[2,x+60,y]]);
      await window.esperarFrame();
      window.trasPellizco=window.camaras.at(-1);
      window.camaras=[];
      window.enviarToque(c,'touchmove',[[1,x-20,y+20],[2,x+100,y+20]]);
      await window.esperarFrame();
      window.trasPan2=window.camaras.at(-1);
    });
    const resEscena=await p.evaluate(()=>({a:window.antesPellizco,p:window.trasPellizco,pan:window.trasPan2}));
    assert.ok(resEscena.a && resEscena.p && resEscena.pan);
    assert.ok(resEscena.p.w<resEscena.a.w*.85,'El pellizco debe hacer zoom inmediato sin esperar animación');
    assert.ok(resEscena.pan.cx<resEscena.p.cx && resEscena.pan.cy>resEscena.p.cy);
    const antesSoltarEscena=await canvas.screenshot();
    await p.evaluate(async()=>{
      const c=document.querySelector('#lienzo canvas');
      const r=c.getBoundingClientRect();
      const x=r.left+r.width/2, y=r.top+r.height/2;
      window.enviarToque(c,'touchend',[[2,x+100,y+20]],[[1,x-20,y+20]]);
      window.enviarToque(c,'touchmove',[[2,x+150,y+20]]);
      await window.esperarFrame();
    });
    assert.ok(antesSoltarEscena.equals(await canvas.screenshot()));
    await p.evaluate(async()=>{
      const c=document.querySelector('#lienzo canvas');
      const r=c.getBoundingClientRect();
      const x=r.left+r.width/2, y=r.top+r.height/2;
      window.enviarToque(c,'touchend',[],[[2,x+150,y+20]]);
      window.enviarToque(c,'touchstart',[[3,x,y]]);
      window.enviarToque(c,'touchmove',[[3,x+50,y]]);
      window.enviarToque(c,'touchend',[],[[3,x+50,y]]);
      await window.esperarFrame();
    });
    assert.ok(!antesSoltarEscena.equals(await canvas.screenshot()));
    const antesGiroEscena=await canvas.screenshot();
    await p.evaluate(async()=>{
      const c=document.querySelector('#lienzo canvas');
      const r=c.getBoundingClientRect();
      const x=r.left+r.width/2, y=r.top+r.height/2;
      const a=.05;
      window.enviarToque(c,'touchstart',[[4,x-60,y]]);
      window.enviarToque(c,'touchstart',[[4,x-60,y],[5,x+60,y]],[[5,x+60,y]]);
      window.enviarToque(c,'touchmove',[[4,x-60*Math.cos(a),y-60*Math.sin(a)],[5,x+60*Math.cos(a),y+60*Math.sin(a)]]);
      await window.esperarFrame();
    });
    assert.ok(antesGiroEscena.equals(await canvas.screenshot()),'Un giro mínimo accidental no debe rotar el modelo');
    await p.evaluate(async()=>{
      const c=document.querySelector('#lienzo canvas');
      const r=c.getBoundingClientRect();
      const x=r.left+r.width/2, y=r.top+r.height/2;
      const a=.55;
      window.camaras=[];
      window.enviarToque(c,'touchmove',[[4,x-60*Math.cos(a),y-60*Math.sin(a)],[5,x+60*Math.cos(a),y+60*Math.sin(a)]]);
      window.enviarToque(c,'touchend',[],[[4,x-60*Math.cos(a),y-60*Math.sin(a)],[5,x+60*Math.cos(a),y+60*Math.sin(a)]]);
      await window.esperarFrame();
    });
    assert.ok(!antesGiroEscena.equals(await canvas.screenshot()),'Girar dos dedos debe rotar el modelo 3D');
    assert.ok(Math.abs((await p.evaluate(()=>window.camaras.at(-1).w))-resEscena.p.w)<1e-3);
    await p.evaluate(async()=>{
      const c=document.querySelector('#lienzo canvas');
      const r=c.getBoundingClientRect();
      const x=r.left+8, y=r.top+8;
      window.camaras=[];
      window.enviarToque(c,'touchstart',[[6,x,y]]);
      window.enviarToque(c,'touchend',[],[[6,x,y]]);
      window.enviarToque(c,'touchstart',[[7,x,y]]);
      window.enviarToque(c,'touchend',[],[[7,x,y]]);
    });
    await p.waitForTimeout(750);
    const escenaRecentrado=await p.evaluate(()=>window.camaras.at(-1));
    assert.ok(escenaRecentrado && Math.abs(escenaRecentrado.w-resEscena.a.w)<1e-3 && Math.abs(escenaRecentrado.cx)<1e-3);
    const camDer=await p.evaluate(async()=>{
      const c=document.querySelector('#lienzo canvas');
      const r=c.getBoundingClientRect();
      const x=r.left+r.width/2, y=r.top+r.height/2;
      window.camaras=[];
      c.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:10,pointerType:'mouse',isPrimary:true,clientX:x,clientY:y,button:2,buttons:2}));
      c.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,cancelable:true,pointerId:10,pointerType:'mouse',isPrimary:true,clientX:x+40,clientY:y+20,button:-1,buttons:2}));
      c.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,cancelable:true,pointerId:10,pointerType:'mouse',isPrimary:true,clientX:x+40,clientY:y+20,button:2,buttons:0}));
      await window.esperarFrame();
      return {antes:window.camaras[0],despues:window.camaras.at(-1)};
    });
    assert.ok(camDer.despues.cx<camDer.antes.cx || camDer.despues.cx<resEscena.pan.cx);
    assert.ok(camDer.despues.cy>resEscena.pan.cy);
    const camTechoAntes=await p.evaluate(()=>{
      const ultima=window.camaras.at(-1);
      window.camaras=[];
      return ultima;
    });
    await p.click('#techo');
    await p.waitForTimeout(150);
    const camTechoDespues=await p.evaluate(()=>window.camaras.at(-1));
    assert.ok(camTechoDespues && Math.abs(camTechoDespues.w-camTechoAntes.w)<1e-6 &&
      Math.abs(camTechoDespues.cx-camTechoAntes.cx)<1e-6 && Math.abs(camTechoDespues.cy-camTechoAntes.cy)<1e-6,
      'Techo no debe mover la cámara');
    await p.click('#completa');
    await canvas.waitFor();
    await p.waitForTimeout(750);
    await p.evaluate(()=>window.esperarFrame());
    await p.evaluate(async()=>{
      const c=document.querySelector('#lienzo canvas');
      const r=c.getBoundingClientRect();
      const x=r.left+r.width/2, y=r.top+r.height/2;
      window.enviarToque(c,'touchstart',[[8,x,y]]);
      window.enviarToque(c,'touchend',[],[[8,x,y]]);
      window.enviarToque(c,'touchstart',[[9,x,y]]);
      window.enviarToque(c,'touchend',[],[[9,x,y]]);
    });
    await p.waitForSelector('#completa:visible');
    await p.waitForSelector('#ficha h2');
    assert.match(await p.innerText('#ficha'),/Coche /);
    const medidas=await p.evaluate(async()=>{
      const T=await import('./vendor/three/three.module.min.js');
      const {crearCatalogo}=await import('./planos/catalogo.mjs');
      const {montarTren}=await import('./planos/trenes.mjs');
      const {girarPuertaArmario}=await import('./planos/armario.mjs');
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
      const {identidadImpacto}=await import('./planos/oclusion.mjs');
      function probarPuerta(tren,id){
        const centro=tren.limites.get(id).getCenter(new T.Vector3());
        const lado=Math.sign(centro.z);
        for(const [z,direccion] of [[1.48,-1],[1.26,1]]){
          const origen=new T.Vector3(centro.x+.2,1.65,lado*z);
          const rayo=new T.Raycaster(origen,new T.Vector3(0,0,lado*direccion),0,.22);
          const hit=rayo.intersectObject(tren.raiz,true)[0];
          if(!hit||identidadImpacto(hit)!==id)throw Error('Puerta no seleccionable desde z='+z+' en '+id);
        }
      }
      function probarApertura(tren,id){
        const puerta=tren.puertas.get(id), limites=tren.limites.get(id);
        const pulsador=tren.limites.get(cat.montajes.get(id).pulsador);
        const origen=limites.clone(), boton=pulsador.clone();
        const centro=origen.getCenter(new T.Vector3()), lado=Math.sign(centro.z);
        const medirSalida=()=>lado>0?limites.min.z-origen.min.z:origen.max.z-limites.max.z;
        puerta.aplicar(.16);
        cerca(limites.min.x,origen.min.x);
        cerca(limites.max.x,origen.max.x);
        cerca(medirSalida(),.09);
        puerta.aplicar(.32);
        cerca(limites.min.x,origen.min.x);
        cerca(medirSalida(),.18);
        for(const avance of [.5,.75,1]){
          puerta.aplicar(avance);
          cerca(medirSalida(),.18);
          const caraInterior=lado>0?limites.min.z:-limites.max.z;
          if(caraInterior<=1.44)throw Error('La hoja invade el costado: '+id);
        }
        cerca(limites.min.x,origen.min.x-.6);
        cerca(limites.max.x,origen.max.x+.6);
        cerca(Math.abs(pulsador.min.x-boton.min.x),.6);
        for(const y of [1.65,2.4]){
          const rayo=new T.Raycaster(new T.Vector3(centro.x,y,lado*2),new T.Vector3(0,0,-lado),0,.8);
          if(rayo.intersectObject(tren.raiz,true).length)throw Error('Vano obstruido: '+id);
        }
        puerta.aplicar(.32);
        cerca(limites.min.x,origen.min.x);
        cerca(medirSalida(),.18);
        puerta.aplicar(0);
        cerca(limites.min.distanceTo(origen.min),0);
        cerca(limites.max.distanceTo(origen.max),0);
        cerca(pulsador.min.distanceTo(boton.min),0);
      }
      function probarVentanas(tren,raiz,modelo){
        const {panes}=modelo.ext_window_bays[0];
        const [a,b]=panes[0];
        const rayos=[];
        for(const lado of [-1,1]){
          for(const [z,sentido] of [[1.48,-1],[1.27,1]])
            rayos.push([new T.Vector3((a+b)/2000,2.5,lado*z),new T.Vector3(0,0,lado*sentido),.22]);
        }
        if(modelo.is_m){
          rayos.push([new T.Vector3(0,2.46,0),new T.Vector3(1,0,0),.35]);
          for(const lado of [-1,1])
            rayos.push([new T.Vector3(1.495,2.5,lado*1.52),new T.Vector3(0,0,-lado),.3]);
        }
        for(const [origen,direccion,alcance] of rayos){
          const ray=new T.Raycaster(raiz.localToWorld(origen),direccion.transformDirection(raiz.matrixWorld),0,alcance);
          const impactos=ray.intersectObject(tren.raiz,true);
          if(!impactos.length||impactos.some(hit=>hit.object.material?.opacity!==.27))
            throw Error('Vano acristalado sin paso de luz: '+modelo.code+' '+origen.toArray());
        }
      }
      const {default:interiores}=await import('./datos/interiores.mjs');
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
            const {gangway_z_min,gangway_z_max,inter_car_gap}=datos.shared_geometry;
            const altura=(gangway_z_min+gangway_z_max)/2000;
            const junta=fin+inter_car_gap/2000;
            for(const x of [junta-.001,junta+.001]){
              const haciaFuelle=new T.Raycaster(new T.Vector3(x,altura,0),new T.Vector3(0,0,1),0,2);
              if(!haciaFuelle.intersectObject(tren.raiz,true).length) throw Error('Discontinuidad del fuelle en '+c.id);
            }
          }
          fin=Math.max(x,x2);
          const puerta=tren.limites.get(c.id+'-p1').getCenter(new T.Vector3());
          cerca(Math.sign(puerta.z),pos.sentido);
          if(c.letra==='M'){
            const izquierda=new T.Vector3(0,1,0).cross(new T.Vector3(-pos.sentido,0,0));
            const cabina=tren.limites.get(c.id+'-cabina').getCenter(new T.Vector3());
            if(cabina.dot(izquierda)<=0) throw Error('Acceso de cabina invertido en '+c.id);
          }
          const individual=montarTren(T,datos,cat,u,c.id);
          probarVentanas(tren,raiz,interiores.cars[c.modelo]);
          probarVentanas(individual,individual.raiz.children[0],interiores.cars[c.modelo]);
          for(const lado of ['-p1','-p2']){
            probarPuerta(tren,c.id+lado);
            probarPuerta(individual,c.id+lado);
            probarApertura(tren,c.id+lado);
            probarApertura(individual,c.id+lado);
          }
          if([...individual.limites.keys()].some(id=>/-eje-\d$/.test(id))) throw Error('Eje seleccionable');
          if([...individual.limites.keys()].some(id=>/-(enganche|fuelle)-e[12]$/.test(id))) throw Error('Unión seleccionable');
          individual.raiz.traverse(n=>{
            if(n.isMesh) for(const material of [n.material].flat()) material.side=T.DoubleSide;
          });
          for(const extremo of c.letra==='M'?[2]:[1,2]){
            const sentido=extremo===1?1:-1;
            const x=extremo===1?0:c.longitud/1000;
            const paso=new T.Raycaster(new T.Vector3(x-sentido*.4,2,0),new T.Vector3(sentido,0,0),0,.46);
            if(paso.intersectObject(individual.raiz,true).length) throw Error('Paso de fuelle obstruido en '+c.id+' E'+extremo);
          }
          const marcas=[];
          individual.raiz.traverse(n=>{if(n.userData.marcaExtremo) marcas.push(n);});
          const esperado=c.letra==='M'?[]:c.letra==='R'?['N2','N4']:['M',u.coches.length===5?'R':'N'];
          for(const [j,texto] of esperado.entries()){
            const caras=marcas.filter(n=>n.userData.marcaExtremo===j+1);
            cerca(caras.length,4);
            cerca(caras.filter(n=>n.userData.interior).length,2);
            for(const cara of caras){
              if(cara.userData.texto!==texto) throw Error(c.id+' · '+cara.userData.texto);
              const izquierda=(j===0)!==(cara.rotation.y===Math.PI);
              if(cara.userData.rotulo!==(izquierda?'← '+texto:texto+' →')) throw Error('Flecha invertida en '+c.id);
              cerca(cara.position.x,j===0?1.18:c.longitud/1000-1.18);
            }
          }
          cerca(marcas.length,4*esperado.length);
          const propias=[];
          raiz.traverse(n=>{if(n.userData.marcaExtremo) propias.push(n);});
          cerca(propias.length,(c.letra==='M'?1:2)*2);
          if(propias.some(n=>n.userData.rotulo!==c.numero)) throw Error(c.id);
          if(tren.capas) throw Error('Capas interiores en composición');
          const capas=individual.capas;
          if(c.letra==='M'){
            const pupitre=individual.limites.get(c.id+'-pupitre');
            cerca(pupitre.min.z,-1.3);
            cerca(pupitre.max.z,1.3);
            cerca(pupitre.min.x,.46);
            cerca(pupitre.max.x,1.09);
            cerca(pupitre.max.y,1.98);
            const paso=individual.limites.get(c.id+'-paso');
            cerca(paso.min.z,-.35);
            cerca(paso.max.z,.35);
          }
          for(const id of c.zonas.armarios){
            const m=cat.montajes.get(id),box=individual.limites.get(id);
            const desplazamiento=m.armarioModular.desplazamientoX;
            if(m.armarioModular?.frente==='E1'){
              const puerta=individual.puertasArmario.get(id);
              const eje=puerta.getWorldPosition(new T.Vector3());
              cerca(eje.x,m.posicion.x[0]/1000);
              const derecha=m.codigo==='ARM-BT-M';
              cerca(eje.z,(derecha?m.posicion.y[1]-18:m.posicion.y[0]+18)/1000);
              if((puerta.userData.anguloAbierto>0)!==derecha) throw Error('Apertura incorrecta: '+id);
              if(!derecha){
                const lateral=puerta.getObjectByName('hoja-lateral');
                if(!lateral?.children[0]?.isMesh) throw Error('Falta la hoja articulada: '+id);
                for(const avance of [0,.5,1,.5,0]){
                  girarPuertaArmario(puerta,puerta.userData.anguloAbierto*avance);
                  cerca(lateral.rotation.y,Math.PI/2*avance);
                }
              }
              cerca(box.min.x,(m.posicion.x[0]-35)/1000); // Saliente del tirador.
            }else{
              cerca(box.min.x,(m.posicion.x[0]+desplazamiento)/1000);
              const puerta=individual.puertasArmario.get(id);
              const eje=puerta.getWorldPosition(new T.Vector3());
              const derecha=['cab_bt','cab_esc'].includes(m.armarioModular.tipo);
              const lado=derecha?-1:1;
              const signo=m.lado==='derecho'?-1:1;
              const {ancho,chaflan}=m.armarioModular;
              const centro=(m.posicion.x[0]+m.posicion.x[1])/2;
              cerca(eje.x,(centro+desplazamiento+signo*(chaflan/2+lado*((ancho-chaflan)/2-18)))/1000);
              for(let paso=0;paso<=10;paso++){
                puerta.rotation.y=puerta.userData.anguloAbierto*paso/10;
                const giro=new T.Box3().setFromObject(puerta,true);
                if(m.extremo==='E1'?giro.min.x<=.055:giro.max.x>=c.longitud/1000-.055) throw Error('Puerta en el testero: '+id);
              }
              puerta.rotation.y=0;
            }
            cerca(box.max.x,(m.posicion.x[1]+desplazamiento)/1000);
            cerca(box.min.y,1.05);
            cerca(box.max.y,3.3);
          }
          let asientos=0, botones=0;
          for(const [id,box] of individual.limites){
            const m=cat.montajes.get(id);
            if(m?.objeto==='tren-interior-asiento-doble'){
              asientos++;
              const alturaBase=box.min.y-m.posicion.z[0]/1000;
              if(alturaBase<.38 || alturaBase>.41)throw Error('Base del asiento: '+id);
              cerca(box.max.y,m.posicion.z[0]/1000+.9255);
              cerca(box.min.z,m.posicion.y[0]/1000);
              cerca(box.max.z,m.posicion.y[1]/1000);
              if(m.sentido===1)cerca(box.min.x,m.posicion.x[0]/1000);
              else cerca(box.max.x,m.posicion.x[1]/1000);
            }
            if(m?.hoja){
              botones++;
              const puerta=individual.limites.get(m.puerta);
              const s=m.lado==='izquierdo'?1:-1;
              const x=puerta.getCenter(new T.Vector3()).x+s*.115;
              const caras=[];
              capas[m.lado].traverse(n=>{
                if(!n.isInstancedMesh || !n.userData.componentes) return;
                n.userData.ids.forEach((valor,i)=>{
                  if(valor!==id || !n.userData.componentes[i]?.endsWith('/tecla')) return;
                  const matrix=new T.Matrix4();
                  n.getMatrixAt(i,matrix);
                  const centro=new T.Vector3().setFromMatrixPosition(matrix);
                  cerca(centro.x,x);
                  cerca(centro.y,2.05);
                  caras.push(s*centro.z);
                });
              });
              if(caras.length!==2 || Math.min(...caras)>=1.3 || Math.max(...caras)<=1.4) throw Error(id);
            }
          }
          cerca(asientos*2,c.interior.plazas);
          cerca(botones,6);
          for(const [nombre,parte] of Object.entries(capas)){
            parte.visible=false;
            for(const id of c.exteriores){
              if(!individual.limites.has(id)) continue;
              const m=cat.montajes.get(id);
              const esperada=m.zona==='cubierta'?'techo':m.zona==='caja'?m.lado:'base';
              if(individual.visible(id)!==(nombre!==esperada)) throw Error(id+' en capa incorrecta');
            }
            parte.visible=true;
          }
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
