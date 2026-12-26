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
    const id='ut500-m1-p1';
    await p.goto(url.href+'?elemento='+id);
    await p.waitForSelector('#lienzo canvas');
    assert.equal(await p.getAttribute('[data-id="'+id+'"]','aria-pressed'),'true');
    assert.equal(await p.locator('#pieza').count(),0);

    const resultado=await p.evaluate(async()=>{
      const T=await import('./vendor/three/three.module.min.js');
      const {crearGenerador}=await import('./planos/generador.mjs');
      const {crearCatalogo}=await import('./planos/catalogo.mjs');
      const datos=await (await fetch('./Planos_3D_coches/cotas_maestras.json')).json();
      const cat=crearCatalogo(datos,[]);
      const original=JSON.stringify([...cat.montajes]);
      const comprobar=(ok,msg)=>{if(!ok) throw Error(msg);};
      const g=datos.shared_geometry;
      const motorAsientos=crearGenerador(T,datos,cat);
      const geometriasAsientos=new Set();
      const ray=new T.Raycaster();
      for(const id of cat.objetos.get('tren-interior-asiento-doble').instalaciones){
        const pieza=motorAsientos.pieza(id);
        pieza.updateMatrixWorld(true);
        const asiento=pieza.getObjectByName('Asiento doble');
        const centro=asiento.getWorldPosition(new T.Vector3());
        ray.set(new T.Vector3(centro.x,3,centro.z),new T.Vector3(0,-1,0));
        const [impacto]=ray.intersectObjects(asiento.children);
        comprobar(impacto?.object.name==='Tapizado'&&Math.abs(impacto.point.y-1.55)<.001,
          'Altura del tapizado: '+id);
        asiento.children.forEach(malla=>geometriasAsientos.add(malla.geometry));
      }
      comprobar(geometriasAsientos.size===3,'Geometría compartida de marco y dos variantes de tapizado');
      motorAsientos.liberar();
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
            comprobar(Boolean(grupo),id);
            const montaje=cat.montajes.get(id);
            if(montaje.objeto==='tren-bloque-neumatico'){
              grupo.updateMatrixWorld(true);
              const carcasa=new T.Box3().setFromObject(grupo.getObjectByName('Carcasa del panel'));
              const panel=grupo.getObjectByName(montaje.hijos[0]);
              let cajas, mallasPanel=0;
              panel.traverse(nodo=>{
                comprobar(!nodo.userData.componente && !nodo.userData.referenciaPanel,id);
                if(nodo.isMesh){
                  mallasPanel++;
                  comprobar(nodo.isInstancedMesh,id);
                  if(nodo.geometry.type==='BoxGeometry')cajas=nodo;
                }
              });
              comprobar(mallasPanel===2,id+' esperaba 2 mallas y tiene '+mallasPanel);
              const mPlaca=new T.Matrix4();
              cajas.getMatrixAt(0,mPlaca);
              cajas.geometry.computeBoundingBox();
              const placa=cajas.geometry.boundingBox.clone().applyMatrix4(mPlaca).applyMatrix4(cajas.matrixWorld);
              const medidas=placa.getSize(new T.Vector3());
              comprobar(panel.userData.panelSimplificado,id);
              comprobar(Math.abs(medidas.x/medidas.y-880/555)<1e-6&&
                Math.abs(medidas.y-(montaje.posicion.z[1]-montaje.posicion.z[0])*.00105)<1e-6,
              'Ampliación proporcional del panel: '+id);
              comprobar(placa.min.x>carcasa.min.x&&placa.max.x<carcasa.max.x&&
                placa.min.y<carcasa.min.y&&placa.max.y<carcasa.max.y&&
                Math.abs(placa.max.z-carcasa.min.z)<1e-6,'Panel asentado en la cara del bloque: '+id);
              const limites=n=>new T.Box3().setFromObject(grupo.getObjectByName(n));
              const variante=montaje.bomba?'Motor':'Depósito 3';
              comprobar(!grupo.getObjectByName(montaje.bomba?'Depósito 3':'Motor'),'Variante exclusiva: '+id);
              comprobar(limites(variante).max.z<limites('Depósito 2').min.z&&
                limites(variante).min.z>carcasa.max.z,'Variante entre depósitos y carcasa: '+id);
              if(!montaje.bomba){
                const tamDeposito=nombre=>limites(nombre).getSize(new T.Vector3());
                comprobar(tamDeposito('Depósito 3').distanceTo(tamDeposito('Depósito 1'))<1e-6&&
                  tamDeposito('Depósito 3').distanceTo(tamDeposito('Depósito 2'))<1e-6,
                'Tres depósitos del mismo tamaño: '+id);
              }
              const travesano=limites('Travesaño central');
              const equipo=limites(variante);
              for (const profundidad of [(equipo.min.z+travesano.min.z)/2,(equipo.max.z+travesano.max.z)/2]){
                const centro=equipo.getCenter(new T.Vector3());
                ray.set(new T.Vector3(centro.x,0,profundidad),new T.Vector3(0,1,0));
                comprobar(ray.intersectObject(grupo)[0]?.object.name===variante,'Paso abierto por debajo: '+id);
              }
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
      const {conmutarTermico,distribuirPanel,montarPanelBT}=await import('/planos/panel-bt-3d.mjs');
      for(const m of cat.montajes.values()){
        if(!m.cuadroBT)continue;
        const armario=motor.pieza(m.id);
        const indices=indexarComponentes(armario);
        comprobar(indices.has('puerta-armario/tirador'),m.id);
        const cuadro=cat.montajes.get(m.cuadroBT);
        const panel=armario.getObjectByName(cuadro.id);
        comprobar(panel?.userData.panelSimplificado,cuadro.id);
        comprobar(motor.conjunto(cuadro.id)!==null,cuadro.id);
        let mallasPanel=0;
        panel.traverse(nodo=>{
          comprobar(!nodo.userData.componente && (nodo===panel || !nodo.userData.id),cuadro.id);
          if(nodo.isMesh){
            mallasPanel++;
            comprobar(nodo.isInstancedMesh,cuadro.id);
          }
        });
        comprobar(mallasPanel===1,cuadro.id+' esperaba 1 malla y tiene '+mallasPanel);
        const id=cuadro.filas[0][0];
        const termico=cat.montajes.get(id);
        const {grupo:detalle,actualizar}=montarPanelBT(T,distribuirPanel(cuadro,cat),{detalle:true});
        const palanca=detalle.getObjectByName('accion');
        const piloto=detalle.getObjectByName('piloto');
        const pose=palanca.rotation.x;
        comprobar(piloto.material.color.getHex()===0x70231d,'Piloto subido: '+id);
        conmutarTermico(termico);
        actualizar();
        comprobar(palanca.rotation.x===-pose,id);
        comprobar(piloto.material.color.getHex()===0x234731,'Piloto bajado: '+id);
        conmutarTermico(termico);
        actualizar();
        comprobar(piloto.material.color.getHex()===0x70231d,'Piloto restaurado: '+id);
      }
      const a=motor.pieza('ut500-m1-p1');
      const b=motor.pieza('ut500-m1-p2');
      comprobar(a.position.distanceTo(new T.Vector3(3.55,2.075,1.4))<1e-6,'Ejes incorrectos');
      comprobar(b.position.z===-1.4 && b.rotation.y===Math.PI && a.rotation.y===0,'Costados');
      const {controlarPulsador,controlarCapota}=await import('/planos/modelos-puerta.mjs');
      const modelos=[a,b,motor.pieza('ut600-m1-p1'),motor.pieza('ut550-m1-p1')];
      for(const puerta of modelos){
        comprobar(puerta.userData.objeto==='tren-puerta-viajeros','Modelo común');
        const partes=indexarComponentes(puerta);
        for(const hoja of ['hoja-a','hoja-b']){
          const panel=partes.get(hoja+'/panel-inferior');
          comprobar(panel.material.isMeshStandardMaterial && panel.material.color.getHex()===0xd4d8dd,'Gris de carrocería');
          comprobar(partes.get(hoja+'/panel-inferior-interior').material.color.getHex()===0xe7e6df,'Revestimiento');
          comprobar(partes.get(hoja+'/cristal').material.transparent,'Cristal');
        }
        comprobar(partes.has('modulo/pilar-inf-izq') && partes.has('modulo/pilar-inf-der'),'Módulo interior');
        comprobar(partes.has('modulo/carril-mecanismo') && partes.has('modulo/mecanismo-placeholder'),'Carril y caja placeholder');
        comprobar(partes.has('hoja-a/guia-sup-arriba') && partes.has('hoja-b/guia-sup-arriba'),'Guías superiores en hojas');
        comprobar(partes.has('capota/dintel-izq') && partes.has('capota/dintel-der') && partes.has('capota/marco-sup') && partes.has('capota/marco-soffit'),'Marco superior en capota');
        comprobar(partes.has('capota/bombin-izq') && partes.has('capota/bombin-der'),'Bombines en capota');
        const capota=partes.get('capota');
        comprobar(Boolean(capota),'Capota móvil');
        const moverCapota=controlarCapota(puerta);
        moverCapota(1);
        comprobar(Math.abs(capota.rotation.x-capota.userData.anguloAbierto)<1e-6,'Apertura de capota');
        moverCapota(0);
        comprobar(capota.rotation.x===0,'Cierre de capota');
      }
      const partes=indexarComponentes(a), vecina=indexarComponentes(b);
      const exterior=partes.get('pulsador/exterior/tecla'), interior=partes.get('pulsador/interior/tecla');
      const otra=vecina.get('pulsador/exterior/tecla');
      const z=exterior.position.z, zInterior=interior.position.z, zOtra=otra.position.z;
      const pulsar=controlarPulsador(a);
      pulsar('exterior',1);
      pulsar('interior',.5);
      comprobar(exterior.position.z<z && interior.position.z>zInterior && otra.position.z===zOtra,'Pulsación independiente');
      pulsar('exterior',0);
      comprobar(exterior.position.z===z && interior.position.z>zInterior,'Soltar una sola cara');
      const mesh=a.children[0].children[0];
      comprobar(mesh.geometry===b.children[0].children[0].geometry,'Sin reutilización');
      const construir=({caja})=>caja(0xffffff,0,0,0,50,50,50);
      variantes.set(a.userData.objeto,{construir,estado:'Revisión de tipo'});
      variantes.set(a.name,{construir,estado:'Revisión individual'});
      const revisada=motor.pieza(a.name);
      comprobar(revisada.userData.geometria==='Revisión individual' &&
        motor.pieza(b.name).userData.geometria==='Revisión de tipo','Prioridad');
      comprobar(motor.pieza('ut600-m1-p1').userData.geometria==='Revisión de tipo','Revisión compartida entre series');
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
    await p.getByRole('button',{name:'Aislar pieza',exact:true}).click();
    await canvas.waitFor();
    await p.click('[data-tecla="+"]');
    await p.click('dialog form button');
    await p.goto(url.href+'?elemento=ut600-m1-techo-m-pantografo&camara=arriba');
    const seleccionarParte=async (id,nombre)=>{
      await p.locator('#lista [data-id="ut600-m1-techo-m-'+id+'"]').click();
      assert.equal(await p.locator('#seleccion3d').textContent(),nombre);
    };
    await seleccionarParte('antena','Antena delantera');
    await seleccionarParte('resistencia-1','Resistencia de freno 1');
    await seleccionarParte('resistencia-2','Resistencia de freno 2');
    await seleccionarParte('pantografo','Pantógrafo');
    const plegado=await p.locator('#lienzo canvas').screenshot();
    await p.getByRole('button',{name:'Elevar pantógrafo',exact:true}).click();
    await p.waitForTimeout(1250);
    assert.ok(!plegado.equals(await p.locator('#lienzo canvas').screenshot()));
    await p.getByRole('button',{name:'Plegar pantógrafo',exact:true}).click();
    await p.waitForTimeout(1250);
    assert.ok(plegado.equals(await p.locator('#lienzo canvas').screenshot()));
    assert.deepEqual(errores,[]);
  } finally {await browser.close();}
})();
