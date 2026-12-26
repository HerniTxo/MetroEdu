import {createHash} from 'node:crypto';
import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {documentos} from '../datos/documentos.mjs';
const raiz=new URL('../',import.meta.url);
const leer=r=>readFileSync(new URL(r,raiz));
const hash=b=>createHash('sha256').update(b).digest('hex');
const guia=JSON.parse(leer('manual/guia.json'));
const archivos=new Set(['Aula Técnica.html','manifest.webmanifest','metro-192.png','metro-512.png',
  'vendor/three/three.module.min.js','models/elementos.json','planos/encuadres.json',
  'Planos_3D_coches/cotas_maestras.json','Planos_Interiores_3D/cotas_interiores_maestras.json',
  'docs/referencias-simuladores/ikusi/cctv-mosaico-m1-m2-ut602.webp',
  'manual/guia.json','manual/referencias.json']);
for(const carpeta of ['','manual/','catalogo/','planos/','models/','motor/','datos/']){
  for(const nombre of readdirSync(new URL(carpeta,raiz))){
    if(/\.(html|m?js|css)$/.test(nombre)&&!['sw.js','edicion.js'].includes(nombre))archivos.add(carpeta+nombre);
  }
}
for(const nombre of readdirSync(new URL('models/pegatinas/',raiz))){
  if(nombre.endsWith('.webp'))archivos.add('models/pegatinas/'+nombre);
}
for(const nombre of readdirSync(new URL('manual/figuras/',raiz))){
  if(nombre.endsWith('.webp'))archivos.add('manual/figuras/'+nombre);
}
const fotos=['1.webp','34.webp',...guia.chapters.flatMap(c=>c.content.filter(b=>b.kind==='image').map(b=>b.value))];
for(const foto of fotos)archivos.add('manual/'+guia.edition+'/'+foto);
const opcionales=[...documentos.map(d=>d.ruta),...Array.from({length:33},(_,i)=>
  'planos/laminas/'+(i<17?i+1:'interior-'+(i-16))+'.webp')];

function recurso(ruta){
  const texto=/\.(?:html|css|m?js|json|webmanifest)$/.test(ruta)&&!ruta.startsWith('Planos_');
  const bytes=texto?Buffer.from(leer(ruta).toString().replaceAll('\r\n','\n')):leer(ruta);
  const deps=[];
  if(texto){
    const base=new URL(ruta,raiz);
    for(const [,ref] of bytes.toString().matchAll(/(?:from\s*|import\(\s*|(?:src|href)=)["']([^"']+\.(?:m?js|css|webmanifest))(?:\?[^"']*)?["']/g)){
      const destino=new URL(ref,base);
      if(!destino.href.startsWith(raiz.href))throw Error('Ruta externa en '+ruta+' · '+ref);
      const dep=decodeURIComponent(destino.href.slice(raiz.href.length));
      if(archivos.has(dep)&&!deps.includes(dep))deps.push(dep);
    }
  }
  return {ruta,bytes:bytes.length,sha:hash(bytes),texto,deps};
}
const datos={motor:hash(leer('sw.js').toString().replaceAll('\r\n','\n')),
  base:[...archivos].sort().map(recurso),opcionales:opcionales.map(recurso)};
const version=hash(JSON.stringify(datos)).slice(0,20);
const salida='self.EDICION='+JSON.stringify({version,...datos})+';\n';
if(process.argv.includes('--check')){
  if(leer('edicion.js').toString().trim()!==salida.trim())throw Error('Ejecuta npm run edicion antes de publicar');
}else writeFileSync(new URL('edicion.js',raiz),salida);
console.log(version,datos.base.length,'recursos básicos',datos.base.reduce((n,r)=>n+r.bytes,0),'bytes');
