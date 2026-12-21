import {leerContenido} from './contenidos.mjs';
import {crearCatalogo} from '../planos/catalogo.mjs';
import {documentos,titulosA3} from './documentos.mjs';

export const prioridades={critica:4,alta:3,normal:2,secundaria:1};
const limpio=s=>String(s??'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
  .replace(/[^a-z0-9]+/g,' ').trim();
const clave=s=>limpio(s).replaceAll(' ','');
const enlace=id=>'planos.html?elemento='+encodeURIComponent(id)+'&vista=3d';

export async function crearIndice(){
  const [datos,fichas,guia]=await Promise.all(['trenes','biblioteca','manual'].map(t=>leerContenido(t,{cache:'no-cache'})));
  const {objetos,montajes,coches,unidades}=crearCatalogo(datos,fichas);
  const indice=[];
  function agregar(item,contenido='',alias=[]){
    const nombre=limpio(item.nombre.replace(/^\d+\.\s*/,''));
    const claves=[item.codigo,...alias].filter(Boolean).map(clave);
    const texto=limpio([nombre,item.id,item.info,contenido,...claves,...alias].join(' '));
    indice.push({prioridad:2,grupo:item.id,...item,titulo:nombre,clave:clave(item.id),claves,texto});
  }
  for(const cap of guia.chapters){
    const anexo=cap.series==='Anexos';
    const bloques=cap.content.filter(b=>b.kind!=='image').map(b=>[b.value].flat(Infinity).join(' '));
    agregar({bloques,id:cap.id,nombre:cap.title,tipo:'Manual',info:anexo?'Anexos':'UT '+cap.series,
      series:anexo?[]:cap.series.split('-').map(Number),href:'manual/#'+cap.id,
      prioridad:cap.prioridad??(anexo?prioridades.normal:prioridades.alta)},bloques.join(' '));
  }
  for(const f of fichas){
    agregar({id:f.id,nombre:f.nombre,info:f.ubicacion,series:f.series,tipo:'Catálogo 3D',
      categoria:f.categoria,prioridad:f.prioridad??2,href:'catalogo/#'+f.id+'/Prueba'},
      [f.categoria,[f.texto].flat().join(' ')].filter(Boolean).join(' '));
  }
  for(const u of unidades.values()){
    agregar({id:u.id,nombre:'UT '+u.serie+' · '+u.coches.length+' coches',tipo:'Trenes',
      series:[u.serie],href:'planos.html?unidad='+u.id+'&alcance=unidad'});
  }
  for(const c of coches.values()){
    agregar({id:c.id,nombre:'Coche '+c.numero+' · UT '+c.serie,tipo:'Trenes',serie:c.serie,
      coche:c.numero,href:enlace(c.id),codigo:c.numero});
  }
  for(const m of montajes.values()){
    const o=objetos.get(m.objeto),c=coches.get(m.coche);
    const nombre=m.polos?m.codigo+' · '+m.detalle:o.nombre;
    const grupo=m.polos?m.objeto+'-'+clave(nombre):m.objeto;
    const info=['UT '+m.serie,c.numero,m.codigo,m.orden?'Posición '+m.orden:'',m.lado].filter(Boolean).join(' · ');
    agregar({id:m.id,grupo,nombre,info,tipo:'Trenes',codigo:m.codigo,serie:m.serie,coche:c.numero,
      montaje:true,termico:Boolean(m.polos),href:enlace(m.id),prioridad:m.prioridad??o.prioridad??2},
      [o.nombre,o.categoria,o.funcion,m.detalle,m.cartel,...(m.funciones??[]),...(m.observaciones??[])].join(' '),
      [m.objeto,...(m.nombresAlternativos??[])]);
  }
  for(const doc of documentos){
    agregar({id:doc.id,nombre:doc.nombre,info:doc.ruta.endsWith('.pdf')?'PDF':'Esquema',
      tipo:'Documentación',prioridad:1,href:'documentacion.html#'+doc.id});
  }
  titulosA3(datos).forEach((nombre,i)=>agregar({id:'lamina-'+(i+1),nombre,
    info:'Lámina A3 · '+(i+1),tipo:'Documentación',prioridad:1,href:'documentacion.html?lamina='+(i+1)}));
  return indice;
}

export function buscar(indice,{q='',serie='',coche='',tipo=''}={}){
  const texto=limpio(q),id=clave(q);
  const codigo=/^\d+[a-z]\d+$/.test(id);
  const palabras=codigo?[id]:texto.split(' ').filter(Boolean);
  const intenciones=['averia','averias','fallo','guia','manual','procedimiento'];
  const intencion=palabras.some(p=>intenciones.includes(p));
  const temas=palabras.filter(p=>!intenciones.includes(p)&&!['de','del'].includes(p));
  const grupos=new Map();
  for(const item of indice){
    if(tipo==='Térmicos'?!item.termico:tipo==='Pegatinas'?!(item.tipo==='Catálogo 3D'&&item.categoria==='Pegatinas'):tipo&&item.tipo!==tipo)continue;
    if(coche&&item.coche!==coche)continue;
    if(serie&&!(item.series??[item.serie]).includes(Number(serie)))continue;
    const guia=item.tipo==='Manual';
    const terminos=intencion&&guia?temas:palabras;
    let nivel=0;
    if(id&&item.clave===id)nivel=6;
    else if(id&&item.claves.includes(id))nivel=5;
    else if(texto&&item.titulo===texto)nivel=4;
    else if(terminos.length&&terminos.every(p=>item.titulo.includes(p)))nivel=3;
    else if(id&&item.claves.some(c=>c.startsWith(id)))nivel=2;
    else if(terminos.every(p=>item.texto.includes(p)))nivel=1;
    else continue;
    const contexto=Number(Boolean(serie&&item.serie))+Number(Boolean(coche&&item.coche));
    const puntos=nivel*1000+Number(intencion&&guia)*100+contexto*10+item.prioridad;
    const fila={...item,puntos};
    if(guia&&terminos.length&&nivel===1){
      // Conservar un fragmento literal sin generar recomendaciones técnicas.
      const linea=item.bloques.find(t=>terminos.every(p=>limpio(t).includes(p)))??
        item.bloques.find(t=>terminos.some(p=>limpio(t).includes(p)));
      if(linea){
        const termino=terminos.find(p=>limpio(linea).includes(p));
        const desde=Math.max(0,limpio(linea).indexOf(termino)-50);
        fila.fragmento=(desde?'…':'')+linea.slice(desde,desde+160)+(linea.length>desde+160?'…':'');
        fila.href='manual/?resaltar='+encodeURIComponent(termino)+'#'+item.id;
      }
    }
    if(!grupos.has(item.grupo))grupos.set(item.grupo,[]);
    grupos.get(item.grupo).push(fila);
  }
  const ordenar=(a,b)=>b.puntos-a.puntos||a.id.localeCompare(b.id,'es',{numeric:true});
  return [...grupos.values()].map(filas=>{
    filas.sort(ordenar);
    return {...filas[0],instalaciones:filas[0].montaje?filas:[]};
  }).sort(ordenar);
}
