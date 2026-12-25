const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const {once}=require('node:events');

(async()=>{
 const server=spawn('python',['-u','-m','http.server','0','--bind','127.0.0.1']);
 server.stderr.resume();
 let browser;
 try{
  const [msg]=await once(server.stdout,'data');
  const url='http://127.0.0.1:'+String(msg).match(/port (\d+)/)[1]+'/averias.html';
  browser=await chromium.launch();
  const p=await browser.newPage();
  const errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  p.setDefaultTimeout(3000);
  const click=a=>p.locator('[data-act="'+a+'"]').first().click();
  const route=async (...steps)=>{for(const t of steps)await click('next:'+t)};
  const fits=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Desbordamiento horizontal');
  for(const [serie,size,width,height] of [['500',4,390,844],['500',5,1280,800],['550',4,360,760],['600',5,844,390]]){
   await p.setViewportSize({width,height});
   await p.goto(url+'?serie='+serie+'&prueba='+size);
   await click('start:estado');
   assert.equal(await p.locator('#panel [data-act^="car:"], #panel [data-act^="door:"]').count(),0);
   await click('loc');await click('tren');
   if(serie==='500')await click('size:'+size);
   await click('car:N2');await click('door:P3');
   assert.match(await p.locator('#ubicacion a').getAttribute('href'),new RegExp('unidad=ut'+serie+'-'+size+'&elemento=ut'+serie+'-n2-p3$'));
   await click('close');
   assert.match(await p.locator('h1').innerText(),/Qué ocurre/);
   await route('lazo','desbloquear','electrico');
   if(serie==='600')await route('manual','estabilidad','interruptor','mando','rojo');
   else await route('electricaManual','comprobar','mecanica');
   await route('senal','posterior');
   await click('classic');await fits();await click('guided');
   assert.match(await p.locator('h1').innerText(),/lazo tras/);
   await route('sinlazo');await click('undo:0');
   assert.equal(await p.locator('.crumb').count(),0);
   await click('inicio');await click('start:rearme');await route('origen','previa','rearmec');
   if(serie==='600')await route('rext');
   else assert.match(await p.locator('article').innerText(),/Detalle pendiente/);
   await fits();
   await click('inicio');await click('start:rearme');await route('desbloqueo');
   if(serie==='600')await route('exterior');
   await route('resumen');
   await click('retPuertas');assert.equal(await p.locator('#tabla').inputValue(),'puertas');
   await click('back');await p.locator('h1').filter({hasText:'Resumen'}).waitFor();
   console.log('UT',serie,size,'coches OK');
  }
  await p.setViewportSize({width:360,height:800});
  await click('docs');await p.fill('#biblioteca','nota 2');await click('buscarRet');
  assert.equal(await p.locator('.criterion').count(),1);
  await p.locator('.nota summary').click();assert.match(await p.locator('.nota').innerText(),/andén/);await fits();
  await p.fill('#tabla','');assert.equal(await p.locator('.criterion').count(),40);
  await p.fill('#tabla','RFJ');assert.equal(await p.locator('.criterion').count(),3);
  assert.equal(await p.locator('#panel select, #panel .intro').count(),0);
  assert.doesNotMatch(await p.locator('#panel').innerText(),/· p\. \d/);
  assert.deepEqual(errors,[]);
  console.log('Documentos, notas y búsqueda instantánea OK');
 } finally {await browser?.close();server.kill()}
})().catch(err=>{console.error(err);process.exitCode=1});
