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
    await p.waitForFunction(()=>document.querySelector('#vista').value==='alzado_derecho');
    assert.equal(await p.inputValue('#vista'),'alzado_derecho');
    await p.click('#trenes');
    const canvas=p.locator('#lienzo canvas');
    await canvas.waitFor();
    await p.waitForFunction(()=>document.querySelector('#lienzo canvas').width>300);
    await p.click('[data-id="ut600-n4-p1"]');
    await p.uncheck('[data-parte="derecho"]');
    assert.ok(await p.isVisible('#aproximar'));
    assert.ok(await p.isHidden('[data-id="ut600-n4-p2"]'));
    await p.uncheck('[data-parte="izquierdo"]');
    assert.ok(await p.isHidden('#aproximar'));
    await p.click('#abrir-coche');
    await p.click('#ver-interior');
    assert.ok(!await p.isChecked('[data-parte="techo"]'));
    assert.ok(await p.isChecked('[data-parte="izquierdo"]'));
    await p.click('#abrir-coche');
    await p.click('#encuadrar');
    await p.waitForTimeout(900);
    await p.evaluate(async()=>{
      const { WebGLRenderer }=await import('./vendor/three/three.module.min.js');
      // Three.js define render en cada instancia. Leer la proyección desde la capa de cotas.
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
    await p.selectOption('#camara','frente');
    await p.waitForTimeout(700);
    const escalas=await p.evaluate(()=>window.escalas);
    assert.ok(escalas.length>2 && escalas.every(v=>Math.abs(v-escalas[0])<1e-8));
    await p.locator('[data-id="ut600-n4-bf-n"]').click();
    assert.match(await p.innerText('#seleccion3d'),/Bloque de freno N · BF-N/);
    const fijo=await canvas.screenshot();
    await p.waitForTimeout(350);
    assert.ok(fijo.equals(await canvas.screenshot()));
    assert.equal(await p.locator('#lienzo text').count(),0);
    await p.check('#cotas');
    await p.waitForSelector('#lienzo text');
    // Comprobar fotogramas de la cámara incluso si la captura tarda más que la transición.
    await p.evaluate(()=>{window.escalas=[];});
    await p.click('#aproximar');
    await p.waitForTimeout(1000);
    const zoom=await p.evaluate(()=>window.escalas);
    assert.ok(zoom.some(v=>v<escalas[0] && v>zoom.at(-1)));
    assert.ok(!fijo.equals(await canvas.screenshot()));
    assert.equal(await p.inputValue('#camara'),'abajo');
    await p.getByText('Localizar en 2D').click();
    await p.waitForSelector('[data-component="ut600-n4-bf-n"].activo');
    await p.waitForSelector('.acotacion text');
    await p.uncheck('#cotas');
    assert.equal(await p.locator('.acotacion').count(),0);
    assert.equal(await p.innerText('#seleccion2d'),'Bloque de freno N · BF-N');
    await p.goto(url.href+'?elemento=ut600-r5-bf-r&vista=2d');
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
    for(const [serie,hoja] of [[500,'e1'],[550,'e1'],[600,'e2']]){
      const id='ut'+serie+'-m1-apertura-p1-'+hoja;
      await p.goto(url.href+'?elemento='+id+'&vista=2d');
      await p.waitForSelector('[data-component="'+id+'"].activo');
      await p.click('#trenes');
      await p.waitForSelector('[data-id="'+id+'"][aria-pressed="true"]');
      assert.equal(await p.isChecked('[data-parte="derecho"]'),false);
      await p.click('#ver-cabina');
      await p.click('[data-id="ut'+serie+'-m1-pupitre"]');
      await p.click('[data-id="'+id+'"]');
      await p.click('#dibujos');
      await p.waitForSelector('[data-component="'+id+'"].activo');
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
    await p.selectOption('#vista','planta_bajo_bastidor');
    await p.evaluate(async()=>{
      const m=document.querySelector('#marco');
      const r=m.getBoundingClientRect();
      const x=r.left+r.width/2, y=r.top+r.height/2;
      window.enviarToque(m,'touchstart',[[1,x-30,y]]);
      window.enviarToque(m,'touchstart',[[1,x-30,y],[2,x+30,y]],[[2,x+30,y]]);
      window.enviarToque(m,'touchmove',[[1,x-60,y],[2,x+60,y]]);
      window.enviarToque(m,'touchmove',[[1,x-80,y-15],[2,x+40,y-15]]);
      window.enviarToque(m,'touchend',[],[[1,x-80,y-15],[2,x+40,y-15]]);
      await window.esperarFrame();
    });
    assert.ok(parseInt(await p.getAttribute('#ajustar','data-zoom'))>100,'El plano 2D debe ampliarse al instante con pellizco');
    await p.click('#ajustar');
    await p.waitForTimeout(350);
    await p.evaluate(async()=>{
      const m=document.querySelector('#marco');
      const r=m.getBoundingClientRect();
      const x=r.left+8, y=r.top+8;
      window.enviarToque(m,'touchstart',[[1,x,y]]);
      window.enviarToque(m,'touchend',[],[[1,x,y]]);
      window.enviarToque(m,'touchstart',[[2,x,y]]);
      window.enviarToque(m,'touchend',[],[[2,x,y]]);
    });
    await p.waitForTimeout(350);
    assert.equal(await p.getAttribute('#ajustar','data-zoom'),'250 %');
    await p.evaluate(async()=>{
      const m=document.querySelector('#marco');
      const r=m.getBoundingClientRect();
      const x=r.left+8, y=r.top+8;
      window.enviarToque(m,'touchstart',[[3,x,y]]);
      window.enviarToque(m,'touchend',[],[[3,x,y]]);
      window.enviarToque(m,'touchstart',[[4,x,y]]);
      window.enviarToque(m,'touchend',[],[[4,x,y]]);
    });
    await p.waitForTimeout(350);
    assert.equal(await p.getAttribute('#ajustar','data-zoom'),'100 %');
    await p.locator('[data-component="ut600-m1-bf-m"]').click();
    await p.getByRole('button',{name:'Ver pieza en 3D'}).click();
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
    await p.click('#trenes');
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
      function probarPuerta(tren,id){
        const puerta=tren.puertas.get(id),m=cat.montajes.get(id);
        const tecla=tren.limites.get(m.pulsador);
        const inicio=tecla.getCenter(new T.Vector3());
        const centro=tren.limites.get(id).getCenter(new T.Vector3());
        const signo=Math.sign(inicio.x-centro.x);
        const matriz=new T.Matrix4();
        let lote,indice;
        tren.raiz.traverse(n=>{
          const i=n.userData.ids?.findIndex((valor,j)=>valor===m.pulsador&&n.userData.componentes?.[j]==='pulsador/exterior/tecla');
          if(i>=0){lote=n;indice=i}
        });
        function posicion(){
          lote.getMatrixAt(indice,matriz);
          return new T.Vector3().setFromMatrixPosition(matriz).applyMatrix4(lote.matrixWorld);
        }
        const antes=posicion();
        puerta.abrir(.4);
        puerta.abrir(1);
        const lado=Math.sign(centro.z);
        for(const y of [1.7,2.4]){
          const rayo=new T.Raycaster(new T.Vector3(centro.x+.15,y,lado*2),new T.Vector3(0,0,-lado),0,.8);
          if(rayo.intersectObject(tren.raiz,true).length)throw Error('Paso obstruido en '+id);
        }
        cerca(tecla.getCenter(new T.Vector3()).x,inicio.x+signo*.6);
        cerca(posicion().x,antes.x+signo*.6);
        puerta.pulsar('exterior',1);
        cerca(Math.abs(posicion().z-antes.z),.004);
        puerta.abrir(0);
        puerta.pulsar('exterior',0);
        cerca(posicion().distanceTo(antes),0);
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
          cerca(Math.sign(puerta.z),pos.sentido);
          if(c.letra==='M'){
            const izquierda=new T.Vector3(0,1,0).cross(new T.Vector3(-pos.sentido,0,0));
            const cabina=tren.limites.get(c.id+'-cabina').getCenter(new T.Vector3());
            if(cabina.dot(izquierda)<=0) throw Error('Acceso de cabina invertido en '+c.id);
          }
          const individual=montarTren(T,datos,cat,u,c.id);
          for(const lado of ['-p1','-p2']){
            probarPuerta(tren,c.id+lado);
            probarPuerta(individual,c.id+lado);
          }
          if([...individual.limites.keys()].some(id=>/-eje-\d$/.test(id))) throw Error('Eje seleccionable');
          if(c.letra==='M' && individual.limites.has(c.id+'-enganche-e1')) throw Error('Enganche frontal visible');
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
              cerca(box.min.x,(m.posicion.x[0]-35)/1000); // Saliente del tirador.
            }else{
              cerca(box.min.x,(m.posicion.x[0]+desplazamiento)/1000);
              const puerta=individual.puertasArmario.get(id);
              const eje=puerta.getWorldPosition(new T.Vector3());
              const borde=m.extremo==='E1'?m.posicion.x[0]:m.posicion.x[1];
              cerca(eje.x,(borde+desplazamiento+(m.extremo==='E1'?18:-18))/1000);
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
          let bancos=0, botones=0;
          for(const [id,box] of individual.limites){
            const m=cat.montajes.get(id);
            if(m?.objeto==='tren-interior-banco'){
              bancos++;
              cerca(box.min.y,1.05);
              cerca(box.max.y,1.93);
              cerca(box.min.x,m.posicion.x[0]/1000);
              cerca(box.max.x,m.posicion.x[1]/1000);
            }
            if(m?.hoja){
              botones++;
              const puerta=individual.limites.get(m.puerta);
              const s=m.lado==='izquierdo'?1:-1;
              const x=puerta.getCenter(new T.Vector3()).x+s*(c.serie===600?.1:-.1);
              const caras=[];
              capas[m.lado].traverse(n=>{
                if(!n.isInstancedMesh || n.material.color.getHex()!==0x16c963) return;
                n.userData.ids.forEach((valor,i)=>{
                  if(valor!==id) return;
                  const matrix=new T.Matrix4();
                  n.getMatrixAt(i,matrix);
                  const centro=new T.Vector3().setFromMatrixPosition(matrix);
                  cerca(centro.x,x);
                  cerca(centro.y,1.75);
                  caras.push(s*centro.z);
                });
              });
              if(caras.length!==2 || Math.min(...caras)>=1.3 || Math.max(...caras)<=1.4) throw Error(id);
            }
          }
          cerca(bancos*2,c.interior.plazas);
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
