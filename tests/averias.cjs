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
   await p.locator('#contexto summary').click();
   if(serie==='500')await click('size:'+size);
   await click('car:N2');await click('door:P3');await click('reverse');
   assert.match(await p.locator('#contexto summary').innerText(),/N2 · P3/);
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
   else assert.match(await p.locator('article').innerText(),/AV-25/);
   await fits();
   await click('inicio');await click('start:rearme');await route('desbloqueo');
   if(serie==='600')await route('exterior');
   await route('resumen');
   await click('retPuertas');assert.equal(await p.locator('.criterion').count(),5);
   await click('back');await p.locator('h1').filter({hasText:'Resumen'}).waitFor();
   console.log('UT',serie,size,'coches OK');
  }
  await p.setViewportSize({width:360,height:800});
  await click('docs');await p.fill('#biblioteca','nota 2');await click('buscarRet');
  assert.equal(await p.locator('.criterion').count(),1);
  await p.locator('.nota summary').click();assert.match(await p.locator('.nota').innerText(),/andén/);await fits();
  await click('clear');assert.equal(await p.locator('.criterion').count(),40);
  await p.selectOption('[data-filter=extra]','nota');assert.equal(await p.locator('.criterion').count(),4);
  await click('clear');await p.selectOption('[data-filter=ut]','2');
  await p.selectOption('[data-filter=tipo]','RFJ');assert.equal(await p.locator('.criterion').count(),2);
  await click('clear');await p.selectOption('[data-filter=orden]','tipo');
  const codes=await p.locator('.criterion').evaluateAll(els=>els.map(el=>Math.min(...Array.from(el.querySelectorAll('b.badge'),x=>['RI','RFT','RFJ','Valorar','-'].indexOf(x.innerText)))));
  assert.deepEqual(codes,[...codes].sort((a,b)=>a-b));
  assert.deepEqual(errors,[]);
  console.log('Documentos, notas, filtros y orden OK');
 } finally {await browser?.close();server.kill()}
})().catch(err=>{console.error(err);process.exitCode=1});
