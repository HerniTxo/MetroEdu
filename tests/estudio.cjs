const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {mkdtemp,rm,readdir}=require('node:fs/promises');
const {tmpdir}=require('node:os');
const {join}=require('node:path');

(async()=>{
  const data=await mkdtemp(join(tmpdir(),'metroedu-prueba-'));
  const server=spawn('python',['-B','-c',`
import estudio.servidor as s
with s.ThreadingHTTPServer(('127.0.0.1',0),s.Handler) as http:
    s.HOST='127.0.0.1:'+str(http.server_port)
    print(s.HOST,flush=True)
    http.serve_forever()
`],{env:{...process.env,METROEDU_ESTUDIO:data}});
  let browser;
  try{
    const [host]=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Servidor no disponible')})]);
    browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
    const p=await browser.newPage();
    p.setDefaultTimeout(5000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto('http://'+host.toString().trim());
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
    await p.click('article button:text("Comparar")');
    await p.waitForSelector('dialog img');
    assert.equal(await p.locator('dialog img').count(),2);
    assert.equal(await p.inputValue('#time'),'42');
    await p.click('#close');
    await p.selectOption('article select','Aprobado');
    await p.waitForSelector('#pending:text("Pendientes · 0")');
    await p.selectOption('#source','Trenes');
    await p.fill('#search','ut500-m1-p1');
    await p.click('#items button');
    await p.waitForSelector('#image canvas');
    await p.goto('http://'+host.toString().trim()+'/#ut500-m1-p1/3D');
    await p.reload();
    await p.waitForSelector('#track:text("Pulsador")');
    await p.selectOption('#side','interior');
    await p.fill('#time','65');
    const key=await p.locator('#part option').filter({hasText:'pulsador interior tecla'}).getAttribute('value');
    await p.selectOption('#part',key);
    await p.click('#general');
    await p.fill('#text','Revisar tecla interior');
    await p.click('.primary');
    await p.waitForSelector('article:has-text("Revisar tecla interior")');
    await p.reload();
    await p.click('article:has-text("Revisar tecla interior") button:text("Comparar")');
    await p.waitForSelector('dialog img');
    assert.equal(await p.inputValue('#side'),'interior');
    assert.equal(await p.inputValue('#time'),'65');
    assert.equal(await p.inputValue('#part'),key);
    await p.click('#close');
    await p.click('#views button:text("2D")');
    await p.waitForSelector('#image svg');
    await p.click('#views button:text("Coche")');
    await p.waitForSelector('#image canvas');
    const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    await mobile.goto(p.url().split('#')[0]+'#ut500-m1-p1/3D');
    await mobile.tap('#point',{timeout:5000});
    await mobile.tap('#stage');
    await mobile.fill('#text','Revisar hoja');
    await mobile.tap('.primary');
    await mobile.waitForSelector('article:has-text("Revisar hoja")',{timeout:5000});
    assert.equal((await readdir(data)).length,3);
    assert.deepEqual(errors,[]);
  }finally{
    await browser?.close();
    server.kill();
    await rm(data,{recursive:true,force:true});
  }
})();
