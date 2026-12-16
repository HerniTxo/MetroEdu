const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {mkdtemp,rm,readdir,readFile,writeFile}=require('node:fs/promises');
const {tmpdir}=require('node:os');
const {join}=require('node:path');

(async()=>{
  const {referencias}=await import('../estudio/referencias.mjs');
  const indice=referencias(new Map([['1.1',{name:'Panel',userData:{componente:'panel'}}],
    ['1.2',{name:'Tapa',userData:{componente:'tapa'}}]]),'3D');
  const v={};
  const nota={parte:'1.1',rutaParte:'tapa',filtros:{hidden:['panel'],ghost:['tapa'],solo:'tapa'}};
  assert.deepEqual(indice.restaurar(nota,v),{seleccion:'1.2',falta:false});
  assert.deepEqual(v,{hidden:['1.1'],ghost:['1.2'],solo:'1.2'});
  assert.equal(indice.restaurar({...nota,rutaParte:'anterior'},v).falta,true);
  assert.deepEqual(v,{hidden:[],ghost:[],solo:''});
  assert.equal(indice.restaurar({parte:'1.2',componente:'Tapa · 1.2'},v).seleccion,'1.2');
  assert.equal(indice.restaurar({parte:'1.2',componente:'Panel · 1.2'},v).falta,true);
  const lote=(ids,partes)=>({name:'lote',userData:{ids,componentes:partes}});
  const coche=referencias(new Map([['1.4',lote(['p2','p1'],['hoja','hoja'])]]),'Coche');
  const impacto={montaje:'p1',rutaParte:'hoja'};
  assert.equal(coche.restaurar({parte:'1.2',impacto},{}).seleccion,'1.4');
  assert.equal(coche.restaurar({parte:'1.4',impacto:{...impacto,rutaParte:'antigua'}},{}).falta,true);
  const loteAnonimo=ids=>({...lote(ids,['hoja','hoja']),name:'',isInstancedMesh:true,count:2,
    type:'Mesh',material:{},position:{toArray:()=>[]},quaternion:{toArray:()=>[]},scale:{toArray:()=>[]}});
  const indiceLote=ids=>referencias(new Map([['1.4',loteAnonimo(ids)]]),'Coche');
  const inicial=indiceLote(['p1','p2']);
  const nuevo=indiceLote(['p2','p1']);
  assert.equal(inicial.ruta('1.4'),nuevo.ruta('1.4'));
  const filtros={solo:'Mesh,2,,p1,p2',hidden:[],ghost:[]};
  const estadoAnterior={};
  assert.equal(inicial.restaurar({filtros},estadoAnterior).falta,false);
  assert.equal(estadoAnterior.solo,'1.4');
  const carpeta=await mkdtemp(join(tmpdir(),'metroedu-prueba-'));
  const data=await mkdtemp(join(carpeta,'notas-'));
  const server=spawn('python',['-B','-c',`
import importlib.util, json
from functools import partial
spec=importlib.util.spec_from_file_location('dev_server','tools/dev-server.py')
s=importlib.util.module_from_spec(spec)
spec.loader.exec_module(s)
s.FRAMES=s.DATA.parent/'encuadres.json'
s.FRAMES.write_text('{}')
class Prueba(s.DevHandler):
    def do_GET(self):
        if s.urlsplit(self.path).path=='/planos/encuadres.json':
            return self.reply_json(json.loads(s.FRAMES.read_text()))
        super().do_GET()
with s.DevServer(('127.0.0.1',0),partial(Prueba,directory=s.ROOT)) as http:
    print('127.0.0.1:'+str(http.server_port),flush=True)
    http.serve_forever()
`],{env:{...process.env,METROEDU_ESTUDIO:data}});
  let browser;
  try{
    const [host]=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Servidor no disponible')})]);
    const base='http://'+host.toString().trim()+'/estudio/';
    browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
    const p=await browser.newPage();
    p.setDefaultTimeout(5000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(base);
    await p.waitForSelector('#editMode:visible');
    assert.ok(await p.isHidden('#review'));
    assert.ok(await p.isHidden('#point'));
    await p.click('#views button:text("Prueba")');
    await p.waitForSelector('#vista canvas');
    assert.equal(await p.locator('iframe').count(),0);
    await p.click('#editMode');
    await p.waitForSelector('#review:visible');
    await p.click('#views button:text("3D")');
    await p.waitForSelector('#motion:visible');
    await p.fill('#time','42');
    await p.click('#point');
    await p.click('#stage');
    await p.fill('#text','Revisar tapa');
    await p.click('.primary');
    await p.waitForSelector('article');
    assert.equal((await readdir(data)).length,1);
    await p.reload();
    await p.click('#editMode');
    await p.click('article button:text("Comparar")');
    await p.waitForSelector('dialog img');
    assert.equal(await p.locator('dialog img').count(),2);
    assert.equal(await p.inputValue('#time'),'42');
    await p.click('#close');
    await p.selectOption('article select','Aprobado');
    await p.waitForSelector('#pending:text("Pendientes · 0")');
    // Simular el contrato anterior solo en el almacén temporal de la prueba.
    const archivo=join(data,(await readdir(data))[0]);
    const legado=JSON.parse(await readFile(archivo,'utf8'));
    assert.equal(legado.estado,'Aprobado');
    for(const campo of ['formato','filtros','rutaParte'])delete legado[campo];
    for(const campo of ['accion','apertura','pulsacion'])delete legado.vista[campo];
    legado.foto=legado.captura;
    const original=JSON.stringify(legado);
    await writeFile(archivo,original);
    await p.reload();
    await p.click('#editMode');
    await p.waitForSelector('#pending:text("Pendientes · 0")');
    assert.equal(await p.inputValue('article select'),'Aprobado');
    await p.click('article button:text("Comparar")');
    await p.waitForSelector('dialog figure:nth-child(3) img');
    assert.equal(await p.inputValue('#time'),'42');
    assert.equal(await p.inputValue('#part'),legado.parte);
    await p.click('#close');
    assert.equal(await readFile(archivo,'utf8'),original);
    const anterior2D=JSON.stringify({...legado,modo:'2D',parte:'',marca:null});
    await writeFile(archivo,anterior2D);
    await p.reload();
    await p.click('#editMode');
    await p.click('article button:text("Comparar")');
    await p.waitForSelector('dialog figure:nth-child(3) img');
    await p.waitForSelector('#image canvas');
    assert.match(await p.innerText('#status'),/Frontal anterior/);
    await p.click('#close');
    assert.equal(await readFile(archivo,'utf8'),anterior2D);
    await p.selectOption('#source','Todos los modelos');
    await p.fill('#search','asientos');
    assert.equal(await p.locator('#items button').count(),1);
    await p.click('#items button');
    await p.waitForSelector('#installation:visible');
    assert.equal(await p.locator('#installation option').count(),200);
    const segundo=await p.locator('#installation option').nth(1).getAttribute('value');
    await p.selectOption('#installation',segundo);
    await p.waitForURL(u=>u.hash==='#'+segundo+'/3D');
    await p.selectOption('#source','Trenes');
    await p.selectOption('#car','ut500-m1');
    await p.fill('#search','ut500-m1-p1');
    await p.click('#items button');
    await p.waitForSelector('#image canvas');
    await p.goto(base+'#ut500-m1-p1/3D');
    await p.reload();
    await p.click('#editMode');
    await p.waitForSelector('#action:visible');
    const otro=await browser.newPage();
    await otro.goto(p.url());
    await otro.click('#editMode');
    await otro.waitForSelector('#action:visible');
    await p.locator('#stage').press('+');
    await p.click('#saveFrame');
    await p.waitForSelector('#status:has-text("Encuadre guardado")');
    const conflicto=otro.waitForResponse(r=>r.url().endsWith('/encuadre'));
    await otro.click('#saveFrame');
    assert.equal((await conflicto).status(),409);
    await otro.close();
    await p.reload();
    await p.click('#editMode');
    await p.waitForSelector('#action:visible');
    const zoom=()=>p.evaluate(async()=>(await import('/estudio/visor.mjs')).view.zoom);
    assert.ok(await zoom()>1);
    await p.selectOption('#side','interior');
    assert.equal(await zoom(),1);
    await p.selectOption('#side','exterior');
    assert.ok(await zoom()>1);
    await p.click('#defaultFrame');
    await p.waitForSelector('#status:has-text("Encuadre original restaurado")');
    assert.equal(await zoom(),1);
    await p.selectOption('#action','abrir');
    await p.fill('#time','48');
    await p.selectOption('#action','pulsar');
    assert.equal(await p.inputValue('#time'),'0');
    await p.selectOption('#action','abrir');
    assert.equal(await p.inputValue('#time'),'48');
    await p.selectOption('#action','pulsar');
    await p.selectOption('#side','interior');
    await p.fill('#time','65');
    const key=await p.locator('#part option').filter({hasText:'pulsador interior tecla'}).getAttribute('value');
    await p.selectOption('#part',key);
    await p.click('#solo');
    await p.click('#general');
    await p.selectOption('#proposal','R09');
    await p.selectOption('#range','modelo');
    await p.selectOption('#kind','Simplificar');
    assert.match(await p.innerText('#impact'),/54 instalaciones/);
    await p.fill('#text','Revisar tecla interior');
    await p.click('.primary');
    await p.waitForSelector('article:has-text("Revisar tecla interior")');
    await p.reload();
    await p.click('#editMode');
    await p.click('article:has-text("Revisar tecla interior") button:text("Comparar")');
    await p.waitForSelector('dialog img');
    assert.equal(await p.inputValue('#side'),'interior');
    assert.equal(await p.inputValue('#time'),'65');
    assert.equal(await p.inputValue('#part'),key);
    await p.click('#close');
    const estado=await p.evaluate(async()=>{
      const {view}=await import('/estudio/visor.mjs');
      return [view.apertura,view.solo];
    });
    assert.deepEqual(estado,[48,key]);
    assert.equal(await p.locator('#views button:text("2D")').count(),0);
    await p.click('#views button:text("Coche")');
    await p.waitForSelector('#image canvas');
    await p.selectOption('#action','abrir');
    const cerrado=await p.locator('#image canvas').screenshot();
    await p.fill('#time','100');
    assert.ok(!cerrado.equals(await p.locator('#image canvas').screenshot()));
    await p.click('#area');
    const rect=await p.locator('#stage').boundingBox();
    await p.mouse.move(rect.x+100,rect.y+100);
    await p.mouse.down();
    await p.mouse.move(rect.x+155,rect.y+155);
    await p.mouse.up();
    await p.waitForSelector('form:visible');
    await p.click('#cancel');
    for(const id of ['velocimetro','presiones','esfuercimetro','voltimetro','botonera-ut500','inversor-individual','alojamiento-inversor']){
      await p.goto(p.url().split('#')[0]+'#'+id+'/3D');
      await p.reload();
      await p.waitForSelector('#image canvas');
      assert.equal(await p.locator('#views button:text("2D")').count(),0);
      assert.ok(await p.locator('#part option').count()>3);
    }
    const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    await mobile.goto(p.url().split('#')[0]+'#ut500-m1-p1/3D');
    await mobile.tap('#editMode');
    await mobile.tap('#point',{timeout:5000});
    await mobile.tap('#stage');
    await mobile.fill('#text','Revisar hoja');
    await mobile.tap('.primary');
    await mobile.waitForSelector('article:has-text("Revisar hoja")',{timeout:5000});
    assert.equal((await readdir(data)).length,3);
    // Simular host estático (GitHub Pages): sin botón de edición ni errores.
    const estatico=await browser.newPage();
    estatico.on('pageerror',e=>errors.push(e.message));
    await estatico.route('**/version',r=>r.fulfill({status:404}));
    await estatico.goto(base);
    await estatico.waitForSelector('#image canvas');
    assert.ok(await estatico.isHidden('#editMode'));
    assert.ok(await estatico.isHidden('#review'));
    await estatico.click('#views button:text("Prueba")');
    await estatico.waitForSelector('#vista canvas');
    await estatico.setViewportSize({width:375,height:812});
    await estatico.goto(base+'#revisiones');
    await estatico.reload();
    await estatico.waitForSelector('#backlog:visible');
    assert.equal(await estatico.locator('#proposals article').count(),13);
    assert.equal(await estatico.locator('#proposals #R03').count(),0);
    assert.equal(await estatico.locator('#proposals #R05').count(),0);
    assert.ok(await estatico.isHidden('#general'));
    assert.equal(await estatico.locator('#proposals #R08').count(),0);
    assert.equal(await estatico.locator('#R14 button,#R14 a').count(),0);
    await estatico.goto(base+'#ut500-m1-tertulia-1-izq-banco-e1/3D');
    await estatico.reload();
    await estatico.waitForURL(/banco-.*\/3D$/);
    await estatico.fill('#upholsteryColor','#b91c1c');
    await estatico.click('#views button:text("Coche")');
    await estatico.waitForURL(/banco-.*\/Coche$/);
    assert.equal(await estatico.inputValue('#upholsteryColor'),'#b91c1c');
    assert.match(await estatico.innerText('#selectedName'),/Banco/);
    await estatico.click('#clearPart');
    assert.ok(await estatico.isHidden('#openPart'));
    await estatico.click('#locate');
    assert.ok(await estatico.isVisible('#openPart'));
    await estatico.click('#inside');
    assert.equal(await estatico.getAttribute('[data-layer=techo]','aria-pressed'),'false');
    assert.match(await estatico.textContent('#cost'),/triángulos/);
    const banco=await estatico.evaluate(async()=>{
      const v=await import('/estudio/visor.mjs');
      for(let y=44;y<56;y++)for(let x=28;x<70;x++){
        const id=v.pick(x/100,y/100).montaje;
        if(id?.includes('banco'))return {id,x,y};
      }
    });
    assert.ok(banco);
    const stage=await estatico.locator('#stage').boundingBox();
    await estatico.mouse.click(stage.x+stage.width*banco.x/100,stage.y+stage.height*banco.y/100);
    assert.ok(estatico.url().endsWith('/Coche'));
    assert.match(await estatico.innerText('#selectedName'),/Banco/);
    await estatico.click('#openPart');
    await estatico.waitForURL(u=>u.hash==='#'+banco.id+'/3D');
    await estatico.click('#views button:text("Volver al coche")');
    assert.equal(await estatico.getAttribute('[data-layer=techo]','aria-pressed'),'false');
    assert.match(await estatico.innerText('#selectedName'),/Banco/);
    await estatico.mouse.dblclick(stage.x+stage.width*banco.x/100,stage.y+stage.height*banco.y/100);
    await estatico.waitForURL(u=>u.hash==='#'+banco.id+'/3D');
    await estatico.click('#views button:text("Volver al coche")');
    await estatico.click('#reset');
    assert.equal(await estatico.getAttribute('[data-layer=techo]','aria-pressed'),'true');
    assert.ok(await estatico.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await estatico.click('#inside');
    const touch=await browser.newPage({hasTouch:true,viewport:{width:375,height:812}});
    await touch.route('**/version',r=>r.fulfill({status:404}));
    await touch.goto(base+'#'+banco.id+'/Coche');
    await touch.tap('#inside');
    const punto=await touch.evaluate(async()=>{
      const v=await import('/estudio/visor.mjs');
      const r=document.getElementById('stage').getBoundingClientRect();
      for(let y=44;y<56;y++)for(let x=28;x<70;x++){
        const px=Math.round(r.x+r.width*x/100),py=Math.round(r.y+r.height*y/100);
        const id=v.pick((px-r.x)/r.width,(py-r.y)/r.height).montaje;
        if(id?.includes('banco'))return {id,px,py};
      }
    });
    assert.ok(punto);
    await touch.touchscreen.tap(punto.px,punto.py);
    assert.ok(touch.url().endsWith('/Coche'));
    await touch.touchscreen.tap(punto.px,punto.py);
    await touch.waitForURL(u=>u.hash==='#'+punto.id+'/3D',{timeout:5000});
    await touch.close();
    const faltan=await estatico.evaluate(async()=>{
      const T=await import('/vendor/three/three.module.min.js');
      const {leerContenido}=await import('/datos/contenidos.mjs');
      const {crearCatalogo}=await import('/planos/catalogo.mjs');
      const {coleccion}=await import('/datos/coleccion.mjs');
      const {montarTren}=await import('/planos/trenes.mjs');
      const d=await leerContenido('trenes'),cat=crearCatalogo(d,await leerContenido('biblioteca'));
      const montajes=coleccion(cat,d).flatMap(f=>f.montajes);
      const sinLimites=[];
      for(const id of cat.coches.keys()){
        const unidad=[...cat.unidades.values()].find(u=>u.coches.some(c=>c.id===id));
        const tren=montarTren(T,d,cat,unidad,id);
        for(const m of montajes.filter(m=>m.coche===id)){
          if(!tren.limites.has(m.id)||tren.limites.get(m.id).isEmpty())sinLimites.push(m.id);
        }
        tren.liberar();
      }
      return sinLimites;
    });
    assert.deepEqual(faltan,[]);
    await estatico.goto(base+'#ut500-n2-bf-n/3D');
    await estatico.reload();
    const encuadre=()=>estatico.evaluate(async()=>{
      const {view}=await import('/estudio/visor.mjs');
      return [view.yaw,view.pitch];
    });
    await estatico.waitForSelector('#views button:text-is("Panel Neumático")');
    await estatico.waitForSelector('#image canvas');
    assert.match(await estatico.locator('#installation option:checked').innerText(),/Con bomba/);
    assert.equal(await estatico.inputValue('#motorVariant'),'con');
    await estatico.selectOption('#motorVariant','sin');
    await estatico.waitForURL(/ut500-.*-bf-[mr]\/3D$/);
    assert.equal(await estatico.inputValue('#motorVariant'),'sin');
    await estatico.selectOption('#motorVariant','con');
    await estatico.waitForURL(/ut500-n2-bf-n\/3D$/);
    const bloque=await encuadre();
    assert.ok(bloque[1]<0);
    await estatico.click('#views button:text-is("Panel Neumático")');
    await estatico.waitForURL(/bf-n-panel\/3D$/);
    const panel=await encuadre();
    assert.equal(panel[1],0);
    assert.ok(Math.abs(bloque[0]-panel[0]-.22)<1e-8);
    await estatico.click('#views button:text-is("Bloque neumático")');
    await estatico.waitForURL(/bf-n\/3D$/);
    await estatico.close();
    assert.deepEqual(errors,[]);
  }finally{
    await browser?.close();
    server.kill();
    await rm(carpeta,{recursive:true,force:true});
  }
})();
