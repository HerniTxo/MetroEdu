const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const url = new URL('planos.html',process.env.CATALOGO_URL || 'http://127.0.0.1:3000/');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']});
  try {
    const p=await browser.newPage();
    p.setDefaultTimeout(7500);
    const errores=[];
    p.on('pageerror',e=>errores.push(e.message));
    await p.goto(url.href);
    const id='ut500-m1-p1';
    await p.locator('[data-component="'+id+'"]').click();
    assert.ok(!await p.evaluate(()=>performance.getEntriesByType('resource').some(r=>r.name.includes('three.module'))));
    await p.click('#mas');
    await p.click('#ficha button');
    const canvas=p.locator('dialog canvas');
    await canvas.waitFor();
    await p.check('#cotas-pieza');
    await p.waitForSelector('.escena svg text');
    await p.uncheck('#cotas-pieza');
    const antes=await canvas.screenshot();
    await canvas.press('ArrowRight');
    assert.ok(!antes.equals(await canvas.screenshot()));
    const lienzoInicial=await canvas.elementHandle();
    await p.keyboard.press('Escape');
    await p.waitForSelector('dialog canvas',{state:'detached'});
    assert.equal(await p.getAttribute('#ajustar','data-zoom'),'150 %');
    assert.equal(await p.getAttribute('.activo','data-component'),id);

    await p.click('#trenes');
    await p.waitForSelector('#lienzo canvas');
    assert.ok(await lienzoInicial.evaluate(n=>n===document.querySelector('#lienzo canvas')));
    await p.click('#dibujos');
    await p.waitForSelector('#papel svg');
    await p.click('#ficha button');
    await canvas.waitFor();
    assert.ok(await lienzoInicial.evaluate(n=>n===document.querySelector('dialog canvas')));
    await p.keyboard.press('Escape');
    await p.waitForSelector('dialog canvas',{state:'detached'});
    await lienzoInicial.dispose();

    const resultado=await p.evaluate(async()=>{
      const T=await import('./vendor/three/three.module.min.js');
      const {crearGenerador}=await import('./planos/generador.mjs');
      const {crearCatalogo}=await import('./planos/catalogo.mjs');
      const datos=await (await fetch('./Planos_3D_coches/cotas_maestras.json')).json();
      const cat=crearCatalogo(datos,[]);
      const original=JSON.stringify([...cat.montajes]);
      const comprobar=(ok,msg)=>{if(!ok) throw Error(msg);};
      const g=datos.shared_geometry;
      const conteo=[];
      for(const simple of [false,true]) {
        const motor=crearGenerador(T,datos,cat,{simple});
        let max=0, total=0;
        for(const c of cat.coches.values()) {
          let triangulos=0;
          const cuerpo=motor.perfil(g.cross_section_half_profile_yz,c.longitud);
          const tam=new T.Box3().setFromObject(cuerpo).getSize(new T.Vector3());
          comprobar(Math.abs(tam.x-c.longitud/1000)<1e-5 && Math.abs(tam.z-2.8)<1e-5,c.id);
          for(const id of c.exteriores) {
            const grupo=motor.conjunto(id);
            if (!grupo) {
              comprobar(id.includes('pna-z') || cat.montajes.get(id).objeto==='tren-scharfenberg',id);
              continue;
            }
            grupo.traverse(o=>{
              if (!o.isMesh) return;
              triangulos+=(o.geometry.index?.count ?? o.geometry.attributes.position.count)/3;
              comprobar(o.scale.toArray().every(n=>Number.isFinite(n)&&n>0),id);
            });
            total+=grupo.children.length;
          }
          max=Math.max(max,triangulos);
        }
        comprobar(max<50000,'Exceso de triángulos');
        conteo.push({simple,max,total});
        motor.liberar();
      }
      comprobar(conteo[1].max<conteo[0].max,'Sin simplificación');
      const variantes=new Map();
      const motor=crearGenerador(T,datos,cat,{variantes});
      const {indexarComponentes}=await import('/motor/componentes.mjs');
      for(const m of cat.montajes.values()){
        if(!m.cuadroBT)continue;
        const indices=indexarComponentes(motor.pieza(m.id));
        comprobar(indices.has('puerta-armario/tirador'),m.id);
        const cuadro=cat.montajes.get(m.cuadroBT);
        for(const id of cuadro.filas.flat()){
          comprobar(indices.has('cuadro/'+id.slice(cuadro.id.length+1)+'/palanca'),id);
        }
      }
      const a=motor.pieza('ut500-m1-p1');
      const b=motor.pieza('ut500-m1-p2');
      comprobar(a.position.distanceTo(new T.Vector3(3.55,2.075,1.4))<1e-6,'Ejes incorrectos');
      comprobar(b.position.z===-1.4 && b.rotation.y===Math.PI && a.rotation.y===0,'Costados');
      const {accionesPuerta}=await import('/planos/modelos-puerta.mjs');
      const primera=accionesPuerta(a),segunda=accionesPuerta(b);
      const otra=accionesPuerta(motor.pieza('ut600-m1-p1'));
      const tecla=(obj,cara='exterior')=>obj.componentes.get('pulsador/'+cara+'/tecla').position.z;
      const z=tecla(primera),otroZ=tecla(segunda),interior=tecla(otra,'interior');
      comprobar(a.userData.objeto==='tren-puerta-faiveley'&&b.userData.objeto===a.userData.objeto &&
        motor.pieza('ut600-m1-p1').userData.objeto==='tren-puerta-ife','Familias');
      primera.pulsar('exterior',1);
      otra.pulsar('interior',.5);
      comprobar(tecla(primera)<z&&tecla(segunda)===otroZ&&tecla(otra,'interior')>interior,'Pulsadores independientes');
      primera.pulsar('exterior',0);
      comprobar(tecla(primera)===z&&tecla(otra,'interior')>interior,'Restaurar una sola puerta');
      const mesh=a.children[0].children[0];
      comprobar(mesh.geometry===b.children[0].children[0].geometry,'Sin reutilización');
      const construir=({caja})=>caja(0xffffff,0,0,0,50,50,50);
      variantes.set(a.userData.objeto,{construir,estado:'Revisión de tipo'});
      variantes.set(a.name,{construir,estado:'Revisión individual'});
      const revisada=motor.pieza(a.name);
      comprobar(revisada.userData.geometria==='Revisión individual' &&
        motor.pieza(b.name).userData.geometria==='Revisión de tipo','Prioridad');
      comprobar(motor.pieza('ut600-m1-p1').userData.geometria==='Aproximada','Cambio entre series');
      comprobar(a.name===revisada.name && a.position.equals(revisada.position) &&
        a.quaternion.equals(revisada.quaternion),'Se desplazó el montaje');
      comprobar(original===JSON.stringify([...cat.montajes]),'Mutación del catálogo');
      let liberado=0;
      mesh.geometry.addEventListener('dispose',()=>liberado++);
      motor.liberar();
      comprobar(liberado===1,'Liberación incorrecta');
      return conteo;
    });
    console.log('Presupuesto de piezas por coche',resultado);
    await p.setViewportSize({width:375,height:812});
    await p.click('#ficha button');
    await canvas.waitFor();
    await p.click('[data-tecla="+"]');
    await p.click('dialog form button');
    assert.deepEqual(errores,[]);
  } finally {await browser.close();}
})();
