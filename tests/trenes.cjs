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
      const fotograma=trenes.map(g=>({
        coches:g.children.length,x:g.position.x,z:g.position.z,
        xs:g.children.map(c=>c.position.x)
      }));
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
    assert.equal(await p.locator('#camara,#abrir-coche,#ver-cabina,[data-parte="izquierdo"],[data-parte="derecho"],#unidad,#acercar,#alejar').count(),0);
    assert.deepEqual(await p.locator('#series button:visible').allInnerTexts(),['500','550','600']);
    assert.equal(await p.getAttribute('#series [data-serie="600"]','aria-pressed'),'true');
    assert.equal(await p.locator('#panel-lista').evaluate(e=>e.open),false);
    await p.click('#resumen-lista');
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
    await p.waitForTimeout(950);
    const cambioCoche=await p.evaluate(()=>window.escalas);
    assert.ok(cambioCoche.length>3 && Math.max(...cambioCoche)>escalaCoche && Math.abs(cambioCoche.at(-1)-escalaCoche)<1e-6);
    const desfileCoche=await p.evaluate(()=>window.desfiles.splice(0));
    assert.ok(desfileCoche.some(([sale,entra])=>sale.coches===1 && entra.coches===1 &&
      sale.x>0 && entra.x<0 && sale.z===0 && entra.z===0));
    await p.click('#completa');
    await p.waitForTimeout(750);
    assert.deepEqual(await p.locator('#etiquetas-coches .etiqueta-coche').allInnerTexts(),['M1','N2','R5','N4','M3']);
    const anchuraUnidad=await p.evaluate(()=>window.escalas.at(-1));
    assert.ok(anchuraUnidad>escalaCoche);
    const cambioModo=await p.evaluate(()=>window.desfiles.splice(0));
    const inicioAcople=cambioModo.find(([,entra])=>entra.coches===5);
    const finAcople=cambioModo.findLast(([,entra])=>entra.coches===5);
    assert.ok(inicioAcople && finAcople && inicioAcople[1].xs.some((x,i)=>Math.abs(x-finAcople[1].xs[i])>1));
    assert.ok(cambioModo.some(([,entra,anchura])=>entra.coches===5 && anchura>escalaCoche && anchura<anchuraUnidad));
    assert.ok(await lienzoInicial.evaluate(c=>c===document.querySelector('#lienzo canvas')));
    await p.goto(url.href+'?elemento=ut600-r5-bf-r&vista=2d');
    await p.waitForSelector('[data-id="ut600-r5-bf-r"][aria-pressed="true"]',{state:'attached'});
    await p.click('#resumen-lista');
    assert.match(await p.innerText('#seleccion3d'),/Bloque neumático/);
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.evaluate(async()=>{
      window.escalas=[];
      const { OrthographicCamera }=await import('./vendor/three/three.module.min.js');
      const actualizar=OrthographicCamera.prototype.updateProjectionMatrix;
      OrthographicCamera.prototype.updateProjectionMatrix=function(){
        if(document.querySelector('#lienzo canvas')) window.escalas.push(this.right-this.left);
        return actualizar.call(this);
      };
    });
    await p.click('[data-id="ut600-r5-p1"]');
    const antesAprox=await canvas.screenshot();
    await p.evaluate(()=>{window.escalas=[];});
    await p.click('#aproximar');
    await p.waitForTimeout(950);
    const transicionReducida=await p.evaluate(()=>window.escalas);
    assert.ok(transicionReducida.length>=3 && new Set(transicionReducida.map(v=>v.toFixed(6))).size>=3,
      'Aproximar debe animar varios fotogramas incluso con movimiento reducido');
    assert.ok(!antesAprox.equals(await canvas.screenshot()));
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
    assert.equal(await p.locator('#composicion button:visible').count(),2);
    assert.equal(await p.getAttribute('#composicion [data-coches="5"]','aria-pressed'),'true');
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
    assert.ok(await p.isVisible('#composicion'));
    assert.deepEqual(await p.locator('#semis button').allInnerTexts(),['M1','N2','N4','M3']);
    await p.click('#composicion [data-coches="5"]');
    await canvas.waitFor();
    assert.deepEqual(await p.locator('#semis button').allInnerTexts(),['M1','N2','R5','N4','M3']);
    await p.click('#composicion [data-coches="4"]');
    await canvas.waitFor();
    await p.click('#completa');
    await canvas.waitFor();
    assert.equal(await p.locator('#lista button').count(),4);
    // Doble clic en unidad completa abre la vista individual del coche pulsado.
    await p.waitForTimeout(750);
    await canvas.dblclick();
    await p.waitForSelector('#individual[aria-pressed="true"]');
    assert.match(await p.innerText('#seleccion3d'),/Coche /);
    const antes=await canvas.screenshot();
    await canvas.press('ArrowDown');
    assert.ok(!antes.equals(await canvas.screenshot()));
    // Comprobar la fila compacta en móvil sin desbordamiento ni saltos de línea.
    for(const ancho of [360,375]){
      await p.setViewportSize({width:ancho,height:812});
      if(await p.getAttribute('#individual','aria-pressed')!=='true') await p.click('#individual');
      await canvas.waitFor();
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      const [lienzoBox,techoBox]=await Promise.all([p.locator('#lienzo').boundingBox(),p.locator('#techo').boundingBox()]);
      assert.ok(techoBox.x>=lienzoBox.x && techoBox.y>=lienzoBox.y && techoBox.x<lienzoBox.x+40 && techoBox.y<lienzoBox.y+40);
      assert.deepEqual(await p.locator('#semis [role="group"]').evaluateAll(gs=>gs.map(g=>g.getAttribute('aria-label'))),
        ['Semiunidad 1','Semiunidad 2']);
      const ok=await p.locator('#barra-principal button:visible').evaluateAll(btns=>{
        const tops=btns.map(b=>b.getBoundingClientRect().top);
        return btns.length>0 && Math.max(...tops)-Math.min(...tops)<=6;
      });
      assert.ok(ok,'La barra debe caber en una línea en ancho '+ancho);
      await p.click('#completa');
      await canvas.waitFor();
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    for(const [serie,hoja] of [[500,'e1'],[550,'e1'],[600,'e2']]){
      const id='ut'+serie+'-m1-apertura-p1-'+hoja;
      await p.goto(url.href+'?elemento='+id+'&vista=2d');
      await p.waitForSelector('[data-id="'+id+'"][aria-pressed="true"]',{state:'attached'});
      assert.equal(await p.getAttribute('#techo','aria-pressed'),'false');
      await p.click('#resumen-lista');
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
    assert.match(await p.innerText('#seleccion3d'),/Coche /);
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
      const {identidadImpacto,impactoVisible,prepararOclusion}=await import('./planos/oclusion.mjs');
      const {orientar}=await import('./motor/grafica.mjs');
      const {parabrisas,proa}=await import('./planos/frontal-m.mjs');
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
      function cajaDeComponentes(tren,id,filtro){
        const box=new T.Box3(), tmp=new T.Box3(), mat=new T.Matrix4();
        tren.raiz.updateMatrixWorld(true);
        tren.raiz.traverse(n=>{
          if(!n.isMesh)return;
          if(n.isInstancedMesh){
            if(!n.userData.ids||!n.userData.componentes)return;
            for(let i=0;i<n.count;i++){
              if(n.userData.ids[i]!==id||!filtro(n.userData.componentes[i]))continue;
              n.getMatrixAt(i,mat);
              if(!n.geometry.boundingBox)n.geometry.computeBoundingBox();
              tmp.copy(n.geometry.boundingBox).applyMatrix4(mat).applyMatrix4(n.matrixWorld);
              box.union(tmp);
            }
          }else{
            if(identidadImpacto({object:n})!==id||!filtro(n.userData.componente))return;
            tmp.setFromObject(n,true);
            box.union(tmp);
          }
        });
        return box;
      }
      function probarApertura(tren,id){
        const puerta=tren.puertas.get(id), limites=tren.limites.get(id);
        const pulsador=tren.limites.get(cat.montajes.get(id).pulsador);
        const origenTotal=limites.clone(), boton=pulsador.clone();
        const esHoja=c=>Boolean(c&&(c.startsWith('hoja-a/')||c.startsWith('hoja-b/')));
        const esModulo=c=>Boolean(c&&c.startsWith('modulo/'));
        const hojas=()=>cajaDeComponentes(tren,id,esHoja);
        const modulo=()=>cajaDeComponentes(tren,id,esModulo);
        const origen=hojas(), moduloOrigen=modulo();
        const centro=origen.getCenter(new T.Vector3()), lado=Math.sign(centro.z);
        const medirSalida=box=>lado>0?box.min.z-origen.min.z:origen.max.z-box.max.z;
        const exigirModuloQuieto=()=>{
          const actual=modulo();
          cerca(actual.min.distanceTo(moduloOrigen.min),0);
          cerca(actual.max.distanceTo(moduloOrigen.max),0);
        };
        puerta.aplicar(.16);
        let box=hojas();
        cerca(box.min.x,origen.min.x);
        cerca(box.max.x,origen.max.x);
        cerca(medirSalida(box),.09);
        exigirModuloQuieto();
        puerta.aplicar(.32);
        box=hojas();
        cerca(box.min.x,origen.min.x);
        cerca(box.max.x,origen.max.x);
        cerca(medirSalida(box),.18);
        exigirModuloQuieto();
        for(const avance of [.5,.75,1]){
          puerta.aplicar(avance);
          box=hojas();
          cerca(medirSalida(box),.18);
          const caraInterior=lado>0?box.min.z:-box.max.z;
          if(caraInterior<=1.44)throw Error('La hoja invade el costado: '+id);
          exigirModuloQuieto();
        }
        cerca(box.min.x,origen.min.x-.6);
        cerca(box.max.x,origen.max.x+.6);
        cerca(Math.abs(pulsador.min.x-boton.min.x),.6);
        for(const y of [1.65,2.4]){
          const rayo=new T.Raycaster(new T.Vector3(centro.x,y,lado*2),new T.Vector3(0,0,-lado),0,.8);
          if(rayo.intersectObject(tren.raiz,true).length)throw Error('Vano obstruido: '+id);
        }
        puerta.aplicar(.32);
        box=hojas();
        cerca(box.min.x,origen.min.x);
        cerca(medirSalida(box),.18);
        exigirModuloQuieto();
        puerta.aplicar(0);
        box=hojas();
        cerca(box.min.distanceTo(origen.min),0);
        cerca(box.max.distanceTo(origen.max),0);
        cerca(limites.min.distanceTo(origenTotal.min),0);
        cerca(limites.max.distanceTo(origenTotal.max),0);
        cerca(pulsador.min.distanceTo(boton.min),0);
        exigirModuloQuieto();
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
        for(const techo of tren.techos) techo.visible=false;
        let fin=0;
        for(const [i,pos] of u.coches.entries()){
          const c=cat.coches.get(pos.id);
          const raiz=tren.raiz.children[i];
          const suelo=raiz.getObjectByName('Suelo del salón');
          const bancos=c.zonas.salon.filter(id=>cat.montajes.get(id).objeto==='tren-interior-asiento-doble');
          const visibles=new Set();
          raiz.traverse(n=>{
            if(n.isMesh&&impactoVisible({object:n})){
              if(n.isInstancedMesh) for(const id of n.userData.ids??[]) visibles.add(id);
              else visibles.add(identidadImpacto({object:n}));
            }
          });
          if(!suelo||!impactoVisible({object:suelo})||bancos.some(id=>!visibles.has(id)))
            throw Error('Interior incompleto al ocultar el techo de '+c.id);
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
          const esperado=({
            M1:[[2,'N2']],M3:[[2,'N4']],
            N2:[[1,'M1'],[2,u.coches.length===5?'R5':'N4']],
            N4:[[1,'M3'],[2,u.coches.length===5?'R5':'N2']],
            R5:[[1,'N2'],[2,'N4']]
          })[c.numero];
          for(const [extremo,texto] of esperado){
            const caras=marcas.filter(n=>n.userData.marcaExtremo===extremo);
            cerca(caras.length,4);
            cerca(caras.filter(n=>n.userData.interior).length,2);
            for(const cara of caras){
              if(cara.userData.texto!==texto) throw Error(c.id+' · '+cara.userData.texto);
              const izquierda=(extremo===1)!==(cara.rotation.y===Math.PI);
              if(cara.userData.rotulo!==(izquierda?'← '+texto:texto+' →')) throw Error('Flecha invertida en '+c.id);
              cerca(cara.position.x,extremo===1?1.18:c.longitud/1000-1.18);
            }
          }
          cerca(marcas.length,4*esperado.length);
          const propias=[];
          raiz.traverse(n=>{if(n.userData.marcaExtremo) propias.push(n);});
          cerca(propias.length,(c.letra==='M'?1:2)*2);
          if(propias.some(n=>n.userData.rotulo!==c.numero)) throw Error(c.id);
          if(tren.capas) throw Error('Capas interiores en composición');
          const capas=individual.capas;
          const cocheNodo=individual.raiz.children[0];
          const invCoche=Math.abs(cocheNodo.rotation.y)>.1?cocheNodo.matrixWorld.clone().invert():null;
          const enLocal=b=>invCoche?b.clone().applyMatrix4(invCoche):b;
          const enLocalPt=v=>invCoche?v.clone().applyMatrix4(invCoche):v;
          if(c.letra==='M'){
            const pupitre=enLocal(individual.limites.get(c.id+'-pupitre'));
            if(c.serie===500){
              cerca(pupitre.min.x,(proa(parabrisas.abajo)+20)/1000);
              cerca(pupitre.min.z,-1.26);
              cerca(pupitre.max.z,1.26);
              if(pupitre.max.x>1.10||pupitre.max.y>1.95)throw Error('Pupitre fuera de la cabina '+c.id);
            }else{
              cerca(pupitre.min.z,-1.3);
              cerca(pupitre.max.z,1.3);
              cerca(pupitre.min.x,.46);
              cerca(pupitre.max.x,1.09);
              cerca(pupitre.max.y,1.98);
            }
            const paso=enLocal(individual.limites.get(c.id+'-paso'));
            cerca(paso.min.z,-.35);
            cerca(paso.max.z,.35);
          }
          for(const id of c.zonas.armarios){
            const m=cat.montajes.get(id),box=enLocal(individual.limites.get(id));
            const desplazamiento=m.armarioModular.desplazamientoX;
            if(m.armarioModular?.frente==='E1'){
              const puerta=individual.puertasArmario.get(id);
              const eje=enLocalPt(puerta.getWorldPosition(new T.Vector3()));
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
              const eje=enLocalPt(puerta.getWorldPosition(new T.Vector3()));
              const derecha=['cab_bt','cab_esc'].includes(m.armarioModular.tipo);
              const lado=derecha?-1:1;
              const signo=m.lado==='derecho'?-1:1;
              const {ancho,chaflan}=m.armarioModular;
              const centro=(m.posicion.x[0]+m.posicion.x[1])/2;
              cerca(eje.x,(centro+desplazamiento+signo*(chaflan/2+lado*((ancho-chaflan)/2-18)))/1000);
              for(let paso=0;paso<=10;paso++){
                puerta.rotation.y=puerta.userData.anguloAbierto*paso/10;
                const giro=enLocal(new T.Box3().setFromObject(puerta,true));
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
              const b=enLocal(box);
              const alturaBase=b.min.y-m.posicion.z[0]/1000;
              if(alturaBase<.38 || alturaBase>.41)throw Error('Base del asiento: '+id);
              cerca(b.max.y,m.posicion.z[0]/1000+.9255);
              cerca(b.min.z,m.posicion.y[0]/1000);
              cerca(b.max.z,m.posicion.y[1]/1000);
              if(m.sentido===1)cerca(b.min.x,m.posicion.x[0]/1000);
              else cerca(b.max.x,m.posicion.x[1]/1000);
            }
            if(m?.hoja){
              botones++;
              const puerta=enLocal(individual.limites.get(m.puerta));
              const s=m.lado==='izquierdo'?1:-1;
              const serie600=m.serie===600;
              const x=puerta.getCenter(new T.Vector3()).x+s*(serie600?.141:-.049);
              const yEsperado=serie600?2.05:2.135;
              const caras=[];
              capas[m.lado].traverse(n=>{
                if(!n.isInstancedMesh || !n.userData.componentes) return;
                n.userData.ids.forEach((valor,i)=>{
                  if(valor!==id || !n.userData.componentes[i]?.endsWith('/tecla')) return;
                  const matrix=new T.Matrix4();
                  n.getMatrixAt(i,matrix);
                  const centro=new T.Vector3().setFromMatrixPosition(matrix);
                  cerca(centro.x,x);
                  cerca(centro.y,yEsperado);
                  caras.push(s*centro.z);
                });
              });
              const corte=serie600?[1.351,1.351]:[1.3,1.4];
              if(caras.length!==2 || Math.min(...caras)>=corte[0] || Math.max(...caras)<=corte[1]) throw Error(id);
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
      {
        const u600=cat.unidades.get('ut600-5');
        const ind=montarTren(T,datos,cat,u600,'ut600-m1');
        const ocl=prepararOclusion(T,ind,cat);
        const cam=new T.OrthographicCamera(-1,1,1,-1,.1,500);
        const capas=ind.capas;
        const nombresCapa=new Map(Object.entries(capas).map(([k,v])=>[v,k]));
        const mat=new T.Matrix4();
        const esNula=m=>m.elements[0]===0&&m.elements[5]===0&&m.elements[10]===0;
        function medirOclusion(id,az,alt,abrir=false){
          if(abrir)ind.puertas.get(id).aplicar(1);
          const box=ind.limites.get(id);
          const centro=box.getCenter(new T.Vector3());
          orientar(cam,centro,180,az,alt);
          cam.updateMatrixWorld(true);
          let estado=null;
          ocl.dibujar(cam,id,()=>{
            const capasOcultas=Object.entries(capas).filter(([,g])=>!g.visible).map(([k])=>k);
            const ocultosIzq=[], idsOcultos=new Map(), idsVisibles=new Map();
            const anotar=(mapa,clave)=>mapa.set(clave,(mapa.get(clave)||0)+1);
            ind.raiz.traverse(n=>{
              if(!n.isMesh)return;
              let c=n;while(c&&!nombresCapa.has(c))c=c.parent;
              const nombreCapa=nombresCapa.get(c);
              if(n.isInstancedMesh){
                for(let i=0;i<n.count;i++){
                  const mid=identidadImpacto({object:n,instanceId:i});
                  n.getMatrixAt(i,mat);
                  const oculto=!n.visible||esNula(mat);
                  anotar(oculto?idsOcultos:idsVisibles,mid);
                  if(oculto&&nombreCapa==='izquierdo')ocultosIzq.push(mid);
                }
              }else{
                const mid=identidadImpacto({object:n});
                anotar(!n.visible?idsOcultos:idsVisibles,mid);
                if(!n.visible&&nombreCapa==='izquierdo')ocultosIzq.push(mid);
              }
            });
            estado={capasOcultas,ocultosIzq,idsOcultos,idsVisibles};
          });
          if(abrir)ind.puertas.get(id).aplicar(0);
          for(const [k,g] of Object.entries(capas)){
            if(!g.visible)throw Error('Capa no restaurada tras oclusión: '+k);
          }
          return estado;
        }
        const exigir=(cond,msg)=>{if(!cond)throw Error(msg);};
        for(const abrir of [false,true]){
          const e=medirOclusion('ut600-m1-p1',Math.PI,0,abrir);
          exigir(e.capasOcultas.includes('derecho'),'p1 dentro debe ocultar derecho');
          exigir(!e.capasOcultas.includes('izquierdo'),'p1 dentro no debe ocultar izquierdo');
          exigir(e.ocultosIzq.length===0,'p1 dentro no debe ocultar mallas de izquierdo (abrir='+abrir+')');
        }
        {
          const e=medirOclusion('ut600-m1-p1',Math.PI+.5,.25,false);
          exigir(e.capasOcultas.includes('derecho')&&e.capasOcultas.includes('techo'),'p1 ángulo debe ocultar derecho y techo');
          exigir(!e.capasOcultas.includes('izquierdo'),'p1 ángulo no debe ocultar izquierdo');
          exigir(e.ocultosIzq.length===0,'p1 ángulo no debe ocultar mallas de izquierdo');
          exigir(!e.idsOcultos.has('ut600-m1-p1'),'p1 ángulo no debe ocultar p1');
          for(const obst of ['ut600-m1-arm-aux-m','ut600-m1-tabique','ut600-m1-paso']){
            exigir(e.idsOcultos.has(obst)&&!e.idsVisibles.has(obst),'Debe ocultar por completo '+obst);
          }
        }
        for(const [az,alt,abrir] of [[-.63,.32,false],[-.63,.32,true],[-1.2,.2,false]]){
          const e=medirOclusion('ut600-m1-p1',az,alt,abrir);
          exigir(e.capasOcultas.length===0,'p1 exterior no debe ocultar capas');
          exigir(e.ocultosIzq.length===0,'p1 exterior no debe ocultar mallas de izquierdo');
        }
        {
          const e=medirOclusion('ut600-m1-apertura-p1-e2',Math.PI,0,false);
          exigir(e.capasOcultas.includes('derecho'),'pulsador dentro debe ocultar derecho');
          exigir(!e.capasOcultas.includes('izquierdo'),'pulsador dentro no debe ocultar izquierdo');
          exigir(!e.idsOcultos.has('ut600-m1-p1'),'pulsador dentro no debe ocultar p1');
        }
        {
          const e=medirOclusion('ut600-m1-apertura-p1-e2',-1.2,.2,false);
          exigir(!e.capasOcultas.includes('izquierdo'),'pulsador exterior no debe ocultar izquierdo');
          exigir(!e.idsOcultos.has('ut600-m1-p1'),'pulsador exterior no debe ocultar p1');
        }
        {
          const cab=ind.raiz.getObjectByName('ut600-m1-cabina');
          let yManilla=null,zManilla=null,yBombin=null,zBombin=null;
          cab.traverse(n=>{
            if(!n.isMesh)return;
            if(n.userData.componente==='cabina/manilla'&&n.name==='Roseta'){
              const wp=n.getWorldPosition(new T.Vector3());
              yManilla=wp.y;zManilla=wp.z;
            }
            if(n.userData.componente==='cabina/bombin-llave-t'&&n.name==='Escudo fijo'){
              const wp=n.getWorldPosition(new T.Vector3());
              yBombin=wp.y;zBombin=wp.z;
            }
          });
          exigir(yManilla!==null&&yBombin!==null,'Falta manilla o bombín en cabina');
          exigir(Math.abs(yManilla-yBombin)<.005,'Manilla y bombín de cabina deben estar a la misma altura');
          exigir(zManilla<zBombin,'Manilla debe ir en interior y bombín en exterior de cabina');
          const origLim=ind.limites.get('ut600-m1-cabina').clone();
          const puertaCab=ind.puertas.get('ut600-m1-cabina');
          exigir(Boolean(puertaCab),'Puerta de cabina sin animación');
          puertaCab.aplicar(1);
          const abiertaLim=ind.limites.get('ut600-m1-cabina');
          exigir(abiertaLim.min.z<.7&&abiertaLim.min.z>.25,'Hoja de cabina debe abrir hacia dentro sin tocar butaca');
          exigir(abiertaLim.min.x>1.09,'Hoja de cabina no debe invadir pupitre');
          const rayoVano=new T.Raycaster(new T.Vector3(1.495,1.65,1.55),new T.Vector3(0,0,-1),0,.4);
          exigir(rayoVano.intersectObject(ind.raiz,true).length===0,'Vano de cabina obstruido al abrir');
          puertaCab.aplicar(0);
          const cerrLim=ind.limites.get('ut600-m1-cabina');
          exigir(cerrLim.min.distanceTo(origLim.min)<1e-5&&cerrLim.max.distanceTo(origLim.max)<1e-5,'Límites de cabina no restaurados');
        }
        for(const abrir of [false,true]){
          const e=medirOclusion('ut600-m1-cabina',Math.PI,0,abrir);
          exigir(e.capasOcultas.includes('derecho')&&e.capasOcultas.includes('cabina'),'cabina dentro debe ocultar derecho y cabina');
          exigir(!e.capasOcultas.includes('izquierdo')&&e.ocultosIzq.length===0,'cabina dentro no debe ocultar izquierdo (abrir='+abrir+')');
        }
        for(const [az,alt,abrir,sinCapas] of [[-.63,.32,false,true],[-.63,.32,true,false],[0,0,true,true]]){
          const e=medirOclusion('ut600-m1-cabina',az,alt,abrir);
          exigir(!e.capasOcultas.includes('izquierdo')&&e.ocultosIzq.length===0,'cabina exterior no debe ocultar izquierdo (abrir='+abrir+')');
          if(sinCapas)exigir(e.capasOcultas.length===0,'cabina exterior no debe ocultar capas (az='+az+', abrir='+abrir+')');
        }
        ind.liberar();
      }
      return {maxCoche,maxUnidad,modelos:modelos.size};
    });
    console.log(medidas);
    assert.equal(medidas.modelos,6);
    assert.ok(medidas.maxCoche<56000);
    await p.goto(url.href+'?elemento=ut600-m1&unidad=ut600-5');
    await canvas.waitFor();
    await p.waitForSelector('[data-id="ut600-m1-p2"]',{state:'attached'});
    await p.click('#resumen-lista');
    const estadoEscenaPuerta=await p.evaluate(async()=>{
      const {Scene}=await import('./vendor/three/three.module.min.js');
      const {identidadImpacto}=await import('./planos/oclusion.mjs');
      const orig=Scene.prototype.updateMatrixWorld;
      const muestras=[];
      const contiene=(grupo,objetivo)=>{
        let hallado=false;
        grupo.traverse(n=>{
          if(!n.isMesh||hallado)return;
          if(n.isInstancedMesh){
            for(let i=0;i<n.count;i++){
              if(identidadImpacto({object:n,instanceId:i})===objetivo){hallado=true;return;}
            }
          }else if(identidadImpacto({object:n})===objetivo)hallado=true;
        });
        return hallado;
      };
      Scene.prototype.updateMatrixWorld=function(...args){
        const coche=this.children.find(g=>g.isGroup&&g.children[0]?.name==='ut600-m1')?.children[0];
        if(coche&&coche.children.length>=6){
          const izq=coche.children.find(g=>contiene(g,'ut600-m1-p1'));
          const der=coche.children.find(g=>contiene(g,'ut600-m1-p2'));
          if(izq&&der)muestras.push({izq:izq.visible,der:der.visible,izqGrupo:izq,derGrupo:der});
        }
        return orig.apply(this,args);
      };
      try{
        document.querySelector('[data-id="ut600-m1-p2"]').click();
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        const ultima=muestras.at(-1);
        return ultima?{izq:ultima.izq,der:ultima.der,restauradoIzq:ultima.izqGrupo.visible,restauradoDer:ultima.derGrupo.visible}:null;
      }finally{
        Scene.prototype.updateMatrixWorld=orig;
      }
    });
    assert.deepEqual(estadoEscenaPuerta,{izq:false,der:true,restauradoIzq:true,restauradoDer:true});
    await p.click('#limpiar-lienzo');
    assert.ok(await p.isHidden('#cambiar-lado'));
    assert.ok(await p.isVisible('#voltear-coche'));
    assert.equal(await p.getAttribute('#voltear-coche','aria-label'),'Ver el otro lado del coche');
    await p.click('[data-id="ut600-m1-bf-m"]');
    assert.ok(await p.isHidden('#cambiar-lado'));
    assert.ok(await p.isVisible('#voltear-coche'));
    await p.click('[data-id="ut600-m1-cabina"]');
    assert.ok(await p.isHidden('#voltear-coche'));
    assert.ok(await p.isVisible('#cambiar-lado'));
    assert.equal(await p.getAttribute('#cambiar-lado','aria-label'),'Ver el otro lado de la puerta');
    assert.ok(await p.isVisible('#accion-puerta'));
    assert.equal(await p.getAttribute('#accion-puerta','aria-label'),'Abrir puerta');
    await p.evaluate(async()=>{
      const {OrthographicCamera,Vector3}=await import('./vendor/three/three.module.min.js');
      const orig=OrthographicCamera.prototype.updateMatrixWorld;
      window.dirsCam=[];
      const v=new Vector3();
      OrthographicCamera.prototype.updateMatrixWorld=function(...args){
        const r=orig.apply(this,args);
        if(document.querySelector('#lienzo canvas')){
          this.getWorldDirection(v);
          window.dirsCam.push(v.y);
        }
        return r;
      };
      window.restaurarDirsCam=()=>{OrthographicCamera.prototype.updateMatrixWorld=orig;};
    });
    try{
      for(const id of ['ut600-m1-p1','ut600-m1-paso','ut600-m1-cabina']){
        await p.click('[data-id="'+id+'"]');
        assert.ok(await p.isVisible('#cambiar-lado'),id+' debe mostrar #cambiar-lado');
        await p.click('#aproximar');
        await p.waitForTimeout(950);
        const y1=await p.evaluate(()=>window.dirsCam.at(-1));
        assert.ok(Math.abs(y1+Math.sin(.17))<1e-3,'Inclinación vertical incorrecta al aproximar '+id+': '+y1);
        const cara1=await canvas.screenshot();
        if(id==='ut600-m1-p1')assert.ok(await p.isHidden('#accion-capota'),'Capota oculta desde el exterior');
        else assert.ok(await p.isHidden('#accion-capota'),id+' no debe mostrar #accion-capota');
        await p.click('#cambiar-lado');
        await p.waitForTimeout(950);
        const y2=await p.evaluate(()=>window.dirsCam.at(-1));
        assert.ok(Math.abs(y2+Math.sin(.17))<1e-3,'Inclinación vertical incorrecta al voltear '+id+': '+y2);
        const cara2=await canvas.screenshot();
        assert.ok(!cara1.equals(cara2),'#cambiar-lado debe mover la cámara al otro lado en '+id);
        if(id==='ut600-m1-p1'){
          assert.ok(await p.isVisible('#accion-capota'),'Capota visible desde el interior');
          assert.equal(await p.getAttribute('#accion-capota','aria-label'),'Abrir capota');
          assert.equal(await p.getAttribute('#accion-capota','aria-pressed'),'false');
          await p.click('#accion-capota');
          assert.equal(await p.getAttribute('#accion-capota','aria-label'),'Cerrar capota');
          assert.equal(await p.getAttribute('#accion-capota','aria-pressed'),'true');
          await p.waitForTimeout(700);
          const capotaAbierta=await canvas.screenshot();
          assert.ok(!cara2.equals(capotaAbierta),'Abrir capota debe actualizar la escena');
          await p.click('#accion-capota');
          assert.equal(await p.getAttribute('#accion-capota','aria-label'),'Abrir capota');
          assert.equal(await p.getAttribute('#accion-capota','aria-pressed'),'false');
          await p.waitForTimeout(700);
        }else{
          assert.ok(await p.isHidden('#accion-capota'),id+' no debe mostrar #accion-capota');
        }
      }
    }finally{
      await p.evaluate(()=>window.restaurarDirsCam?.());
    }
    assert.deepEqual(errores,[]);
    // Comprobar que el clic atraviesa ventanas de salón y cabina, pero sigue seleccionando puertas.
    const resultadoVentanas=await p.evaluate(async()=>{
      const T=await import('./vendor/three/three.module.min.js');
      const {crearCatalogo}=await import('./planos/catalogo.mjs');
      const {montarTren}=await import('./planos/trenes.mjs');
      const {identidadImpacto,impactoVisible}=await import('./planos/oclusion.mjs');
      const datos=await (await fetch('./Planos_3D_coches/cotas_maestras.json')).json();
      const fichas=await (await fetch('./models/elementos.json')).json();
      const cat=crearCatalogo(datos,fichas);
      const tren=montarTren(T,datos,cat,cat.unidades.get('ut600-5'),'ut600-m1');
      tren.raiz.updateMatrixWorld(true);
      const atraviesa=h=>h.object.material?.userData?.ventana && !cat.montajes.has(identidadImpacto(h));
      let cristalesSalon=0, cristalesPuerta=0, muestraVentana=null;
      tren.raiz.traverse(n=>{
        if(!n.isMesh||!n.material?.userData?.ventana)return;
        const total=n.isInstancedMesh?n.count:1;
        for(let i=0;i<total;i++){
          const instanceId=n.isInstancedMesh?i:undefined;
          const id=identidadImpacto({object:n,instanceId});
          if(cat.montajes.has(id))cristalesPuerta++;
          else{
            cristalesSalon++;
            if(!muestraVentana){
              const c=new T.Box3();
              if(n.isInstancedMesh){
                const m=new T.Matrix4();
                n.getMatrixAt(i,m);
                n.geometry.computeBoundingBox();
                c.copy(n.geometry.boundingBox).applyMatrix4(m).applyMatrix4(n.matrixWorld);
              }else c.setFromObject(n);
              if(c.getSize(new T.Vector3()).z<.1) muestraVentana=c.getCenter(new T.Vector3());
            }
          }
        }
      });
      const dirZ=-Math.sign(muestraVentana.z||1);
      const origen=new T.Vector3(muestraVentana.x,muestraVentana.y+1.4,muestraVentana.z-dirZ*3);
      const objetivoRayo=muestraVentana.clone();
      const ray=new T.Raycaster(origen,objetivoRayo.sub(origen).normalize());
      const hits=ray.intersectObject(tren.raiz,true).filter(impactoVisible);
      const primero=hits.find(h=>!atraviesa(h));
      const hayVentanaAntes=hits.length>0 && hits.some(atraviesa) && (!primero || hits.indexOf(primero)>0);
      tren.liberar();
      return {cristalesSalon,cristalesPuerta,hayVentanaAntes,destino:primero?identidadImpacto(primero):null};
    });
    assert.ok(resultadoVentanas.cristalesSalon>0 && resultadoVentanas.cristalesPuerta>0);
    assert.ok(resultadoVentanas.hayVentanaAntes,'El rayo debe atravesar una ventana de salón');
  } finally {await browser.close();}
})();
