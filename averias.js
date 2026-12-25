(() => {
const panel=document.querySelector('#panel'),dialog=document.querySelector('#visor');
try{document.documentElement.dataset.theme=localStorage.getItem('metroedu.theme')||'light'}catch{}
const norm=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const escape=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const match=(v,q)=>norm(q).trim().split(/\s+/).every(t=>norm(v).includes(t));
const btn=(a,t,c='option')=>'<button class="'+c+'" data-act="'+a+'">'+t+'</button>';
const link=(a,t)=>btn(a,t,'link');
const option=(a,t,d)=>btn(a,'<span>'+t+(d?'<small>'+d+'</small>':'')+'</span>');
const notice=x=>x?'<div class="notice">'+x+'</div>':'';
const tag=x=>'<div class="tag">'+x+'</div>';
const search=(id,text,q='')=>'<input type="search" autocomplete="off" id="'+id+'" aria-label="'+text+'" placeholder="'+text+'" value="'+escape(q)+'">';
const doc=s=>s==='600'?'13-MM-PR-121 · v5':'98-MM-PR-083 · v12';
const configs=['500/550 · 4 coches','500 · 5 coches','600 · 5 coches'];
const series=['500','550','600'];
const fresh=serie=>({serie,view:'inicio',step:'estado',trail:[],car:'',door:'',size:serie==='500'?0:serie==='550'?4:5,reverse:false,anchor:'',query:'',filters:{}});
let s=fresh('500');
const initial=new URLSearchParams(location.search);
if(series.includes(initial.get('serie')))s=fresh(initial.get('serie'));
if(['docs','retirada','clasica','guiada'].includes(initial.get('vista'))) s.view=initial.get('vista');
if(initial.get('caso')==='rearme')s.step='rearme';
const recuperada=history.state?.f01;
if(recuperada)s=recuperada;
history.scrollRestoration='manual';
const save=()=>history.replaceState({f01:s,y:scrollY,depth:history.state?.depth||0},'');
const push=()=>{save();history.pushState({depth:history.state.depth+1},'','');};
function show(view,anchor=''){
 s.view=view;s.anchor=anchor;s.query='';render();
}
function tabs(vals,active){return '<div class="tabs">'+vals.map(([a,t,k])=>'<button data-act="'+a+'" aria-pressed="'+(k===active)+'" class="'+(k===active?'on':'')+'">'+t+'</button>').join('')+'</div>'}
function seriesTabs(){return tabs(series.map(t=>['ut:'+t,'UT '+t,t]),s.serie)}
function doors(kind='puerta'){
 const red=kind==='rojo',top=kind==='capota',lock=kind==='llave'||kind==='desbloqueo';
 return '<svg viewBox="0 0 170 128" role="img" aria-label="Esquema ilustrativo de puerta de viajeros"><rect x="7" y="3" width="156" height="122" rx="14" fill="#173f50"/><rect x="16" y="11" width="138" height="10" rx="4" fill="'+(top?'#ffbf57':'#638391')+'"/>'+[18,87].map(x=>'<rect x="'+x+'" y="26" width="65" height="92" rx="5" fill="#bad5d8"/><rect x="'+(x+6)+'" y="33" width="53" height="50" rx="6" fill="#255365"/><path d="M'+(x+10)+' 69l30 -30h10l-30 30" fill="#47788a"/>').join('')+'<circle cx="103" cy="94" r="8" fill="'+(red?'#c83232':'#14796b')+'" stroke="white" stroke-width="2"/>'+(lock?'<rect x="5" y="43" width="27" height="55" rx="4" fill="#fbfcfc" stroke="#173f50"/><circle cx="18" cy="55" r="9" fill="#fabc4c"/><path d="M13 53h10M18 53v8" stroke="#173f50" stroke-width="3"/><circle cx="18" cy="82" r="8" fill="#ba3838"/>':'')+'</svg>'
}
const entryList=[
 ['start:estado','Consultar una avería','Cierre, fallo de puerta o pérdida de comunicación','lazo no abre no cierra desconectada'],
 ['loc','Localizar la condena','Mandos interiores, exteriores y capota','llave t trampilla mecanismo'],
 ['start:rearme','Rearme de puertas','Condena o desbloqueo','rearmar normalizar'],
 ['classic','Consulta clásica','Procedimiento completo del piloto F01','guia indice'],
 ['retirada','Criterios de retirada','40 supuestos · Tabla, observaciones y notas','talleres fosa 08-mm-pr-136 pmr']
];
function results(q){
 let list=entryList.filter(x=>match(x.join(' '),q)).map(([a,t,d])=>option(a,t,d));
 if(q.trim()){
  for(const b of Object.values(fichaPuertas(s.serie)))if(!['aux','electricaManual'].includes(b.id)&&match([b.titulo,b.texto,b.aviso].join(' '),q))list.push(option('read:'+b.id,b.titulo,b.grupo));
  const n=criteriosRetirada.filter(r=>checkRow(r,q)).length;
  if(n)list.unshift(option('buscarRet','Tabla de retirada',n+' coincidencias en filas y notas'));
 }
 return list.join('')||'<p>Sin resultados. Prueba otro término.</p>';
}
function home(){
 return '<div class="grid"><article><div class="hero"><div>'+tag('F01 · Puertas de viajeros')+'<h1>Condena y rearme</h1><span>Consulta por serie</span></div>'+doors()+'</div>'+seriesTabs()+'<p>'+search('buscar','Buscar por síntoma, equipo o documento',s.query)+'</p><div id="resultados">'+results(s.query)+'</div></article><aside>'+tag('Biblioteca')+'<h2>Consulta directa</h2><p>Busca un criterio o una nota sin iniciar una avería.</p>'+option('docs','Documentos','Índice y tablas por sistema')+'<div class="source">'+tag('Alcance del piloto')+'<p class="sub">Puertas de viajeros · Series 500, 550 y 600. Gráficos provisionales y contenido en revisión.</p></div></aside></div>';
}
function library(){
 return '<div class="tools">'+link('back','‹ Volver')+tag('Biblioteca independiente')+'</div><h1>Documentos</h1><div class="grid"><article>'+search('biblioteca','Buscar en documentos, apartados y notas',s.query)+'<div id="resultados">'+libraryResults(s.query)+'</div></article><aside>'+tag('Cómo consultar')+'<h2>Sin abrir una avería</h2><p>La tabla de retirada compara las composiciones. Los procedimientos de puertas están organizados por temas.</p><p class="sub">Se indexa el contenido de F01. Otros capítulos y anexos siguen pendientes.</p></aside></div>';
}
function libraryResults(q){
 let out='';
 let n=criteriosRetirada.filter(r=>checkRow(r,q)).length;
 if(n||match('criterios retirada talleres 08-MM-PR-136',q))out+=option(n?'buscarRet':'retirada','Criterios para la retirada a talleres','08-MM-PR-136 · '+(n||40)+' filas · 4 notas');
 for(const t of series){
  const blocks=Object.values(fichaPuertas(t)).filter(b=>!['aux','electricaManual'].includes(b.id)&&match([b.titulo,b.texto,b.aviso,b.grupo].join(' '),q));
  if(!q||match(t+' puertas condena rearme '+doc(t),q))out+=option('book:'+t,'Puertas de viajeros · UT '+t,doc(t)+' · Selección F01');
  else if(blocks.length)out+='<details><summary>UT '+t+' · '+blocks.length+' apartados</summary>'+blocks.map(b=>option('book:'+t+':'+b.id,b.titulo,b.grupo)).join('')+'</details>';
 }
 return out||'<p>No hay coincidencias en el contenido indexado.</p>';
}
const checkRow=(r,q,cols=[0,1,2])=>match([r.sistema,r.averia,r.detalle,r.nota?'nota '+r.nota+' '+notasRetirada[r.nota]:'',r.fosa?'fosa':'',...cols.map(i=>r.valores[i]+' '+tiposRetirada[r.valores[i]])].join(' '),q);
function select(key,label,opts){
 return '<label>'+label+'<select data-filter="'+key+'">'+opts.map(([k,t])=>'<option value="'+k+'" '+(String(s.filters[key])===String(k)?'selected':'')+'>'+t+'</option>').join('')+'</select></label>';
}
function retirement(){
 const systems=[...new Set(criteriosRetirada.map(r=>r.sistema))].sort();
 return '<div class="tools">'+link('back','‹ Volver')+tag('08-MM-PR-136 · Consulta indexada')+'</div><h1>Criterios de retirada a talleres</h1>'+notice('Edición en revisión · Portada v13 (04/09/2025), tabla y notas v12 (19/10/2023). Consulta documental, sin decisión automática.')+
 '<details class="sheet intro"><summary>Objeto, categorías y destino · p. 5</summary><p>La clasificación distingue el momento de retirada. Algunos casos prevén un reset previo del equipo o la UT. En taller la unidad permanece inmovilizada hasta resolver las averías.</p><p><b>RI · Inmediata.</b> Evacuación en la primera estación y retirada sin servicio a taller.</p><p><b>RFT · Fin de trayecto.</b> Fin del trayecto con servicio y traslado sin servicio al taller.</p><p><b>RFJ · Fin de jornada.</b> Se prevé la retirada al terminar el servicio de la jornada.</p><p>La columna Fosa identifica las vías con pilarillos (Ariz 14–16, Sopelana 8–10). El documento distingue estas vías de cochera o taller sin fosa. Un guion conserva el valor impreso.</p></details>'+
 '<div class="sheet filters">'+search('tabla','Buscar avería, nota, sistema o texto…',s.query)+
 select('ut','Composición',[['','Comparar todas'],...configs.map((v,i)=>[i,v])])+
 select('sis','Sistema',[['','Todos'],...systems.map(v=>[v,v])])+
 select('tipo','Tipo de la tabla',[['','Todos'],...Object.entries(tiposRetirada).map(([v,t])=>[v,v+' · '+t])])+
 select('orden','Orden',[['','Documento'],['tipo','Tipo · RI a RFJ'],['sistema','Sistema A–Z'],['averia','Avería A–Z']])+
 select('extra','Mostrar',[['','Todas las filas'],['nota','Con notas'],['fosa','Con fosa']])+link('clear','Limpiar filtros')+'</div><div id="filas">'+rows()+'</div>';
}
function rows(){
 const {ut='',sis,tipo,orden,extra}=s.filters;
 const cols=ut===''?[0,1,2]:[+ut];
 const codes=r=>cols.map(i=>r.valores[i]);
 const rank=r=>Math.min(...codes(r).map(v=>['RI','RFT','RFJ','?','-'].indexOf(v)));
 const lista=criteriosRetirada.filter(r=>checkRow(r,s.query,cols)&&(!sis||r.sistema===sis)&&(!tipo||codes(r).includes(tipo))&&(!extra||r[extra]));
 if(orden)lista.sort((a,b)=>orden==='tipo'?rank(a)-rank(b):a[orden].localeCompare(b[orden],'es'));
 return '<div class="tools"><b>'+lista.length+' de 40 supuestos</b>'+link('notes','Notas 1–4')+'</div><p class="sub">RI inmediata · RFT fin de trayecto · RFJ fin de jornada. '+(cols.length>1?'Filtro por cualquier columna. Orden por el primer tipo presente (RI, RFT, RFJ). ':'')+'Las excepciones figuran en las observaciones.</p>'+
 (lista.map(r=>'<article class="criterion"><div>'+tag(r.sistema+' · p. '+r.pagina+(r.fosa?' · FOSA':''))+'<h3>'+r.averia+'</h3>'+(r.detalle?'<div>'+r.detalle+'</div>':'')+
 (r.nota?'<details class="nota"><summary>Nota '+r.nota+' · Ver condiciones</summary>'+notasRetirada[r.nota]+'</details>':'')+'</div><div class="codes">'+cols.map(i=>'<div><small>'+configs[i]+'</small><b class="badge '+r.valores[i]+'">'+(r.valores[i]==='?'?'Valorar':r.valores[i])+'</b></div>').join('')+'</div></article>').join('')||'<p>Sin coincidencias. Cambia o limpia los filtros.</p>');
}
function context(){
 const cars=s.size===5?['M1','N2','R5','N4','M3']:['M1','N2','N4','M3'];
 if(s.reverse)cars.reverse();
 return '<details id="contexto"><summary>UT '+s.serie+' · '+(s.car||'Elegir coche')+(s.door?' · '+s.door:'')+'</summary>'+seriesTabs()+
 (s.serie==='500'?tabs([['size:4','4 coches',4],['size:5','5 coches',5]],s.size):'')+
 (s.size?'<div class="train">'+cars.map(c=>btn('car:'+c,c,c===s.car?'on':'')).join('')+'</div>'+link('reverse','↔ Invertir vista'):'')+
 (s.car?'<div class="train">'+[1,2,3,4,5,6].map(n=>btn('door:P'+n,'P'+n,'P'+n===s.door?'on':'')).join('')+'</div>':'')+'<small>Al cambiar de serie, coche o puerta se reinicia la consulta. La orientación no cambia la numeración.</small></details>';
}
function help(kind){
 if(!kind)return '';
 if(kind==='stop')return '<img class="stop" src="models/pegatinas/stop-provisional.webp" alt="STOP provisional">';
 const id=kind==='llave'||kind==='desbloqueo'?'desbloqueo-puertas'+(s.serie==='600'?'-600':''):'';
 return '<div class="hero"><div>'+tag('Esquema provisional')+'<b>'+({llave:'Llave T superior',capota:'Bajo capota',desbloqueo:'Desbloqueo',rojo:'Pulsador',puerta:'Puerta de viajeros'}[kind])+'</b>'+(id&&location.protocol!=='file:'?'<p><a class="btn" target="_blank" rel="noopener" href="catalogo/?modo=Prueba&ficha='+id+'#'+id+'/Prueba">Ver cuadro 3D ↗</a></p>':'')+'</div>'+doors(kind)+'</div>';
}
function trail(){
 return s.trail.map(([id,text],i)=>link('undo:'+i,'<span class="crumb">'+(i+1)+' · '+text+'</span>')).join('')||'<p class="sub">Todavía no hay respuestas.</p>';
}
function guided(b){
 let options=b.opciones;
 if(b.id==='senal'&&s.trail.some(([id])=>id==='noabre'))options=[['Volver al caso particular','resumen']];
 if(['interior','exterior'].includes(b.id)&&s.trail.some(([id])=>id==='aux'))options=[['Volver al cierre eléctrico','electrico']];
 const prev=s.trail.some(([id])=>id==='previa');
 const warning=prev&&!b.aviso.includes('autorización')?notice('Rearme de condena previa · Se mantiene el requisito de autorización del PMC.'):'';
 return '<article>'+tag(b.grupo)+'<h1>'+b.titulo+'</h1>'+warning+notice(b.aviso)+help(b.ayuda)+'<p>'+b.texto+'</p>'+
 options.map(([label,to])=>btn('next:'+to,label)).join('')+
 (options.length&&!options.some(o=>o[1]==='pendiente')?link('next:pendiente','No puedo comprobarlo'):'')+
 (!options.length?btn('inicio','Cerrar consulta'):'')+
 '<div class="source"><small>'+doc(s.serie)+' · pág. '+b.paginas+'</small><br>'+link('classic','Ver apartado en consulta clásica')+'</div></article>';
}
function classic(blocks){
 const entries=Object.values(blocks).filter(b=>!['aux','electricaManual'].includes(b.id));
 return '<article>'+tag(doc(s.serie)+' · 19/10/2023')+'<h1>Puertas de viajeros</h1><p class="sub">Selección F01 · Condena y rearme · UT '+s.serie+'</p>'+notice('Puerta previamente condenada · El rearme requiere autorización del PMC.')+
 search('apartados','Buscar en el procedimiento')+'<details><summary>Índice de apartados</summary>'+entries.map(b=>link('anchor:'+b.id,b.titulo)).join('<br>')+'</details><p id="sin" hidden>Sin coincidencias.</p>'+
 entries.map(b=>'<section id="sec-'+b.id+'" class="group">'+tag(b.grupo+' · p. '+b.paginas)+'<h2>'+b.titulo+'</h2>'+notice(b.aviso)+help(b.ayuda)+'<p>'+b.texto+'</p>'+
 b.opciones.map(([t,d])=>link('anchor:'+d,t+' ›')).join(' ')+
 '<div>'+link('guided:'+b.id,'Abrir en guiada')+'</div></section>').join('')+'</article>';
}
function procedure(){
 const blocks=fichaPuertas(s.serie);
 return '<div class="tools modebar">'+link('back','‹ Atrás')+tabs([['guided','Guiada','guiada'],['classic','Clásica','clasica']],s.view)+'</div>'+context()+
 '<div class="grid"><div>'+ (s.view==='clasica'?classic(blocks):guided(blocks[s.step]))+'</div><aside>'+tag('Esta consulta')+'<h2>Recorrido</h2>'+trail()+link('inicio','Nueva consulta')+'<div class="source">'+option('retPuertas','Criterios de retirada','Filtrar por puertas')+link('read:excepcion','Acceso o cierre no asegurado')+link('loc','Localización de mandos')+'</div></aside></div>';
}
function render(y){
 panel.innerHTML=s.view==='inicio'?home():s.view==='docs'?library():s.view==='retirada'?retirement():procedure();
 panel.focus({preventScroll:true});
 window.scrollTo(0,y??(s.view==='inicio'?0:document.querySelector('#av').offsetTop));
 if(y===undefined&&s.anchor)anchor(s.anchor);
 save();
}
function anchor(id){
 const sec=document.getElementById('sec-'+({aux:'desbloqueo',electricaManual:'electrica'}[id]||id));
 if(sec){sec.hidden=false;sec.scrollIntoView();sec.tabIndex=-1;sec.focus({preventScroll:true})}
}
function modal(title,content){
 document.querySelector('#lectura').innerHTML='<div class="reader"><div class="tools"><b>'+title+'</b>'+btn('close','Cerrar ×','')+'</div>'+content+'</div>';
 dialog.showModal();
}
panel.oninput=e=>{
 const {id,value}=e.target;
 if(id==='apartados'){
  let count=0;
  panel.querySelectorAll('.group').forEach(el=>{el.hidden=!match(el.textContent,value);if(!el.hidden)count++});
  document.querySelector('#sin').hidden=count>0;
 }else if(['tabla','buscar','biblioteca'].includes(id)){
  s.query=value;
  document.querySelector(id==='tabla'?'#filas':'#resultados').innerHTML=id==='tabla'?rows():id==='buscar'?results(value):libraryResults(value);save();
 }
};
panel.onchange=e=>{
 if(!e.target.dataset.filter)return;
 s.filters[e.target.dataset.filter]=e.target.value;
 document.querySelector('#filas').innerHTML=rows();save();
};
document.querySelector('#av').onclick=e=>{
 const target=e.target.closest('button[data-act]');if(!target)return;
 const [act,v,w]=target.dataset.act.split(':');
 if(act==='tema'){const theme=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=theme;try{localStorage.setItem('metroedu.theme',theme)}catch{}return}
 if(act==='close')return dialog.close();
 if(act==='notes')return modal('Notas · p. 8',notasRetirada.slice(1).map((n,i)=>'<h3>Nota '+(i+1)+'</h3><p>'+n+'</p>').join(''));
 if(act==='loc')return modal('Mandos · UT '+s.serie,help(s.serie==='600'?'puerta':'llave')+option('read:'+(s.serie==='600'?'mando':'electrica'),'Interior y exterior')+option('read:'+(s.serie==='600'?'interruptor':'mecanica'),'Bajo capota')+option('read:senal','Señalización'));
 if(dialog.open)dialog.close();
 if(act==='back'){if(history.state?.depth)return history.back();s=fresh(s.serie);return show('inicio')}
 if(act==='anchor')return anchor(v);
 if(act==='classic'&&s.view==='clasica'||act==='guided'&&!v&&s.view==='guiada'||act==='ut'&&v===s.serie)return;
 if(act==='clear'){s.filters={};return show('retirada')}
 push();
 switch(act){
 case 'inicio':s=fresh(s.serie);return show('inicio');
 case 'docs':return show('docs');
 case 'retirada':case 'retPuertas':case 'buscarRet':
  s.filters=act==='retPuertas'?{sis:'PUERTAS'}:{};if(act!=='buscarRet')s.query='';s.view='retirada';s.anchor='';return render();
 case 'ut':case 'size':case 'car':case 'door':case 'reverse':{
  const open=s.view!=='inicio';
  if(act==='reverse')s.reverse=!s.reverse;
  else{
   if(act==='ut')s={...fresh(v),view:s.view};
   if(act==='size'){s.size=Number(v);s.car='';s.door=''}
   if(act==='car'){s.car=v;s.door=''}
   if(act==='door')s.door=v;
   s.step='estado';s.trail=[];s.anchor='';
  }
  render();if(open)document.querySelector('#contexto').open=true;return;
 }
 case 'book':s=fresh(v);if(w&&fichaPuertas(v)[w].grupo.startsWith('03'))s.step='rearme';return show('clasica',w);
 case 'classic':return show('clasica',s.view==='guiada'?s.step:'');
 case 'read':if(s.view==='inicio'&&fichaPuertas(s.serie)[v].grupo.startsWith('03'))s.step='rearme';return show('clasica',v);
 case 'guided':case 'start':case 'anchor':
  if(v&&v!==s.step){
   s.trail=[];
   const section=fichaPuertas(s.serie)[v].grupo;
   s.step=act==='guided'?(section.startsWith('03')?'rearme':'estado'):v;
  }
  return show('guiada');
 case 'next':
  s.trail.push([s.step,target.textContent,v]);s.step=v;return show('guiada');
 case 'undo':s.step=s.trail[+v][0];s.trail=s.trail.slice(0,+v);return show('guiada');
 }
};
window.onpopstate=e=>{if(dialog.open)dialog.close();s=e.state?.f01||fresh('500');render(e.state?.y||0)};
render(history.state?.y);
if(recuperada?.trail?.length){
 modal('Consulta anterior · UT '+s.serie,notice('Revisa la puerta, el lazo y las respuestas antes de retomar el recorrido.')+btn('close','Revisar la consulta anterior')+btn('inicio','Nueva consulta'));
}
})();
