const id = nombre => document.getElementById(nombre);
const svg = id('terminal');
function crear(padre, tipo, atributos, texto) {
  const nodo = document.createElementNS(svg.namespaceURI, tipo);
  for (const [clave, valor] of Object.entries(atributos)) nodo.setAttribute(clave, valor);
  if (texto !== undefined) nodo.textContent = texto;
  padre.append(nodo);
  return nodo;
}
function activar(nodo, accion) {
  nodo.setAttribute('tabindex', '0');
  nodo.addEventListener('click', accion);
  nodo.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      accion();
    }
  });
}
function tecla(padre, x, y, ancho, alto, nombre, accion, opciones = {}) {
  const grupo = crear(padre, 'g', {transform: `translate(${x} ${y})`, role:'button', 'aria-label':nombre});
  if (accion) activar(grupo, accion);
  else grupo.setAttribute('aria-disabled', 'true');
  crear(grupo, 'rect', {width:ancho, height:alto, class: opciones.marco ? 'tecla marco' : 'tecla'});
  if (!opciones.icono) {
    const lineas = nombre.split('|');
    const tam = opciones.tam || 16;
    lineas.forEach((texto, i) => crear(grupo, 'text', {
      x: ancho/2, y: alto/2 + tam*.35 + (i-(lineas.length-1)/2)*tam*1.14,
      'text-anchor':'middle', 'font-size':tam, 'font-weight':opciones.normal ? 400 : 700
    }, texto));
    grupo.setAttribute('aria-label', lineas.join(' '));
  }
  return grupo;
}

const inicio = id('inicio');
for (const n of [1,2]) {
  const peticion = tecla(inicio, 630, 10+(n-1)*86, 150, 72, 'Petición de llamada operador '+n, null, {icono:true});
  ['PETICIÓN','DE LLAMADA','OPERADOR'].forEach((linea,i) =>
    crear(peticion,'text',{x:5,y:21+18*i,'font-size':14},linea));
  crear(peticion,'text',{x:110,y:53,fill:'#c83335','font-size':46,'font-weight':700},n);
  const conforme = tecla(inicio,630,411+(n-1)*82,150,71,'Conforme operador '+n,null,{icono:true});
  conforme.setAttribute('opacity','.61');
  crear(conforme,'text',{x:5,y:32,'font-size':14,'font-weight':700},'CONFORME');
  crear(conforme,'text',{x:5,y:51,'font-size':14,'font-weight':700},'OPERADOR');
  crear(conforme,'text',{x:112,y:51,fill:'#938595','font-size':42,'font-weight':700},n);
}
tecla(inicio,630,211,154,73,'MENSAJES|DE TEXTO',()=>ir('avisos'));
tecla(inicio,630,294,154,73,'MENSAJES|PREDEFINIDOS',null,{tam:15});

const pie = id('pie');
const icono = {icono:true,marco:true};
const atras = tecla(pie,20,514,65,65,'Atrás',()=>ir(historial.pop() || 'inicio',true),{icono:true});
crear(atras,'use',{href:'#flecha',x:13,y:16,fill:'#276977'});
const casa = tecla(pie,107,514,65,65,'Inicio',()=>ir('inicio'),icono);
crear(casa,'path',{d:'M11 30L32 10 43 20V14H49V25L55 31 51 35 32 18 14 35ZM17 34L32 21 48 34V51H17ZM28 49V36H37V49Z','fill-rule':'evenodd'});
tecla(pie,190,514,65,65,'IDC',()=>ir('IDC'),{tam:20,marco:true});
tecla(pie,274,514,136,68,'EMERGENCIA',null,{marco:true,tam:15});
tecla(pie,431,514,65,65,'KM',()=>ir('KM'),{marco:true});
const telefono = tecla(pie,514,514,66,65,'Teléfono',()=>ir('telefono'),icono);
crear(telefono,'path',{fill:'#124871',stroke:'#182c47','stroke-width':2,
  d:'M7 29Q3 14 33 14T59 29L49 28 46 21H20L17 28ZM12 48V39L23 28V24H28V28H38V24H43V28L54 39V48Q54 51 50 51H16Q12 51 12 48Z'});
crear(telefono,'circle',{cx:33,cy:39,r:4,fill:'#a6acad'});

const teclado = id('teclado');
const campos = {IDC:'',KM:'',telefono:''};
let vista = 'inicio';
const historial = [];
function escribir(digito) {
  const valor = campos[vista];
  if (valor === undefined) return;
  campos[vista] = digito === 'borrar' ? valor.slice(0,-1) : valor+digito;
  pintarEntrada();
}
function pintarEntrada() {
  const entrada = id('entrada');
  entrada.textContent = campos[vista];
  entrada.setAttribute('font-size', Math.min(22,290/Math.max(1,campos[vista].length)));
}
for (let i=0;i<10;i++) {
  const numero = String((i+1)%10);
  tecla(teclado,275+i%3*60,229+Math.floor(i/3)*60,48,48,numero,()=>escribir(numero),{normal:true,tam:23});
}
const borrar = tecla(teclado,455,229,48,48,'Borrar',()=>escribir('borrar'),{icono:true});
crear(borrar,'use',{href:'#flecha',x:5,y:8});
const confirmar = tecla(teclado,335,409,108,48,'PMC',null,{normal:true,tam:19});
const contactos = ['SUPERVISOR','TRÁFICO 1','TRÁFICO 2','SEGURIDAD','COMUNICACIONES','ENERGÍA','JEFATURA|OPERACIONES'];
contactos.forEach((texto,i)=>tecla(id('contactos'),614,175+49*i,178,i===6?66:47,texto,null,{tam:i===4?15:16}));
document.addEventListener('keydown', e=>{
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (/^[0-9]$/.test(e.key)) escribir(e.key);
  if (e.key === 'Backspace' && vista in campos) {
    e.preventDefault();
    escribir('borrar');
  }
});

// Solo la primera fila tiene el mensaje completo visible en la referencia.
const mensajes = [
  ['26/12/2026','16:25','3502','3502-ETX'],
  ['25/12/2026','08:24','3826'],
  ['25/12/2026','06:22','3820'],
  ['25/12/2026','04:22','3814'],
  ['25/12/2026','02:23','3808'],
  ['25/12/2026','00:30','3802']
];
let seleccionado = 0;
const filas = mensajes.map(([fecha,hora,codigo],i)=>{
  const fila = crear(id('lista'),'g',{role:'option',transform:'translate(0 '+(167+i*22)+')'});
  crear(fila,'rect',{x:64,width:357,height:22});
  crear(fila,'text',{x:67,y:17,'font-size':16,textLength:347,lengthAdjust:'spacingAndGlyphs'},
    fecha+' '+hora+' OPERADOR PMC '+codigo);
  activar(fila,()=>seleccionar(i));
  return fila;
});
function seleccionar(i) {
  seleccionado = Math.min(filas.length-1,Math.max(0,i));
  filas.forEach((fila,j)=>{
    const activa = j === seleccionado;
    fila.setAttribute('aria-selected',activa);
    fila.firstChild.setAttribute('fill',activa?'#559db1':'transparent');
    fila.lastChild.setAttribute('fill',activa?'white':'#302a2b');
  });
  const [fecha,hora,codigo,contenido] = mensajes[seleccionado];
  id('detalle').textContent = 'Mensaje enviado '+fecha+' a las '+hora+' de OPERADOR';
  id('cuerpo').textContent = contenido ?? codigo;
}
const avisos = id('avisos');
const arriba = tecla(avisos,459,164,68,68,'Anterior',()=>seleccionar(seleccionado-1),icono);
crear(arriba,'use',{href:'#subir',x:15,y:16});
const abajo = tecla(avisos,459,240,68,68,'Siguiente',()=>seleccionar(seleccionado+1),icono);
crear(abajo,'use',{href:'#subir',transform:'translate(53 52) rotate(180)'});
tecla(avisos,594,203,126,63,'Nuevo SDS',null,{marco:true,tam:15});
seleccionar(0);

function mostrar(nodo,visible) {
  nodo.toggleAttribute('hidden',!visible);
}
function ir(destino,volver=false) {
  if (destino==='inicio') historial.length=0;
  else if (!volver && destino!==vista) historial.push(vista);
  vista=destino;
  mostrar(inicio,vista==='inicio');
  mostrar(avisos,vista==='avisos');
  mostrar(teclado,vista in campos);
  mostrar(id('aviso'),vista==='KM'||vista==='telefono');
  mostrar(id('contactos'),vista==='telefono');
  atras.setAttribute('aria-disabled',String(!historial.length));
  atras.setAttribute('opacity',historial.length?'1':'.55');
  if (vista in campos) {
    const llamada = vista==='telefono';
    id('unidad').textContent = llamada?'':vista==='KM'?'Km':'ID';
    pintarEntrada();
    const texto = llamada?'Llamada':'PMC';
    confirmar.lastChild.textContent = texto;
    confirmar.lastChild.setAttribute('fill',llamada?'#19151a':'#bc2431');
    confirmar.setAttribute('aria-label',texto);
  }
}
activar(svg.querySelector('[data-destino]'),()=>ir('avisos'));
ir('inicio');
let escala = 100;
function ampliar(valor) {
  escala = Math.min(250,Math.max(100,valor));
  svg.style.width = escala+'%';
  id('zoom').textContent = escala+' %';
  id('menos').disabled = escala===100;
  id('mas').disabled = escala===250;
  id('visor').classList.toggle('ampliado',escala>100);
}
id('menos').onclick=()=>ampliar(escala-25);
id('mas').onclick=()=>ampliar(escala+25);
id('zoom').onclick=()=>ampliar(100);
ampliar(100);
