const el = id => document.getElementById(id);
const lista = el('lista'), vista = el('vista');
let datos, ficha, modulo, activo3D = false, revision = 0;
let T, renderer, escena, camara, pieza, x, y;

function dibujar() {
  if (!pieza) return;
  pieza.rotation.set(x, y, 0, 'YXZ');
  renderer.render(escena, camara);
}

function liberar(obj) {
  obj?.traverse(m => {
    m.geometry?.dispose();
    m.material?.map?.dispose();
    m.material?.dispose();
  });
}

function preparar() {
  renderer = new T.WebGLRenderer({alpha:true, antialias:true});
  renderer.setSize(1440, 900, false);
  escena = new T.Scene();
  camara = new T.PerspectiveCamera(29, 1.6, .1, 100);
  camara.position.z = 12;
  const sol = new T.DirectionalLight(0xffffff, 2.4);
  sol.position.set(-4, 7, 3);
  escena.add(sol, new T.HemisphereLight(0xffffff, 0x818499, 1.3));
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label', 'Girar con las flechas');
  canvas.onpointerdown = e => canvas.setPointerCapture(e.pointerId);
  canvas.onpointermove = e => {
    if (!canvas.hasPointerCapture(e.pointerId)) return;
    x += e.movementY * .01;
    y += e.movementX * .01;
    dibujar();
  };
  canvas.onkeydown = e => {
    if (!e.key.startsWith('Arrow')) return;
    e.preventDefault();
    x += (Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp')) * .12;
    y += (Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft')) * .12;
    dibujar();
  };
}

async function mostrar(error = '', reutilizarLlave = false) {
  const turno = ++revision;
  if (ficha.visor) {
    const marco = document.createElement('iframe');
    marco.src = './models/' + ficha.visor + new URL(import.meta.url).search;
    marco.title = ficha.nombre;
    marco.style.cssText = 'display:block;width:100%;height:clamp(470px,76vw,750px);border:0';
    vista.removeAttribute('role');
    vista.removeAttribute('aria-label');
    vista.replaceChildren(marco);
    el('aviso').textContent = ficha.escala;
    return;
  }
  if (ficha.teclasActivas) {
    const desplazamiento = vista.scrollLeft;
    vista.removeAttribute('role');
    vista.removeAttribute('aria-label');
    vista.innerHTML = modulo.svg(ficha.teclasActivas);
    vista.scrollLeft = desplazamiento;
    el('aviso').textContent = 'Toca una tecla para probar su iluminación';
    return;
  }
  if (ficha.presiones) {
    const {tdp, freno} = ficha.presiones;
    for (const id of ['tdp','freno']) {
      el(id+'-valor').value = ficha.presiones[id].toLocaleString('es-ES') + ' kg/cm²';
    }
    vista.removeAttribute('aria-label');
    vista.removeAttribute('role');
    vista.innerHTML = modulo.svg(tdp, freno);
    el('aviso').textContent = 'Vista frontal';
    return;
  }
  vista.setAttribute('role', 'img');
  if (ficha.medida) {
    const {valor, unidad, etiqueta} = ficha.medida;
    const sentido = unidad === 'kN' && valor !== 0 ? (valor < 0 ? ' · Frenado' : ' · Tracción') : '';
    const lectura = Math.abs(valor).toLocaleString('es-ES') + ' ' + unidad + sentido;
    el('lectura-medida').value = lectura;
    vista.setAttribute('aria-label', etiqueta + ' · ' + lectura);
    vista.innerHTML = modulo.svg(valor);
    el('aviso').textContent = ficha.escala;
    return;
  }
  if (typeof ficha.actual === 'number') {
    for (const id of ['actual','objetivo']) el(id+'-valor').value = ficha[id] + ' km/h';
    vista.setAttribute('aria-label', 'Velocidad actual ' + ficha.actual + ' km/h. Objetivo ' + ficha.objetivo + ' km/h.');
    vista.innerHTML = modulo.svg(ficha.actual, ficha.objetivo);
    const aviso = ficha.actual > ficha.objetivo ? 'Sobrevelocidad' : 'Escala de 0 a 100 km/h';
    if (el('aviso').textContent !== aviso) el('aviso').textContent = aviso;
    return;
  }
  if (ficha.tapa) {
    el('tapa').value = ficha.tapa;
    el('mantener').disabled = el('pulsar').disabled = ficha.tapa === 'cerrada';
    el('pulsar').ariaPressed = String(ficha.pulsado);
    el('pulsar').textContent = ficha.pulsado ? 'Soltar' : 'Pulsar';
  }
  el('palanca').textContent = ficha.subido ? 'Bajar palanca' : 'Subir palanca';
  if (ficha.placa) {
    const cilindroSolo = ficha.proteccion === 'sin';
    el('presion-redondo').disabled = ficha.proteccion === 'cerrada';
    el('presion-redondo').ariaPressed = String(ficha.pulsado);
    el('presion-redondo').textContent = ficha.pulsado ? 'Soltar' : 'Pulsar';
    el('placa').disabled = cilindroSolo;
    el('texto-placa').disabled = cilindroSolo || ficha.placa === 'sin';
  }
  if (ficha.seta) {
    const enclavada = ficha.seta === 'enclavada';
    el('activar-seta').disabled = enclavada && ficha.pulsado;
    el('activar-seta').ariaPressed = String(ficha.pulsado);
    el('restablecer-seta').disabled = !ficha.pulsado;
    const estado = ficha.pulsado ? (enclavada ? 'Pulsada · Base iluminada' : 'Pulsada') : 'En reposo';
    if (el('estado-seta').value !== estado) el('estado-seta').value = estado;
  }
  if (ficha.selector) {
    el('agua-selector').ariaPressed = String(ficha.agua);
    const estados = ficha.selector === 'limpia'
      ? ['Parado','Velocidad 1','Velocidad 2','Velocidad 3']
      : ['Normal','Maniobra','Acoplamiento'];
    el('estado-selector').value = estados[ficha.posicion] + (ficha.agua ? ' · Agua' : '');
  }
  if (ficha.mando) {
    const abrir = el('abrir-retrovisor');
    abrir.disabled = ficha.posicion === 'abajo';
    abrir.ariaPressed = String(Boolean(ficha.mantener));
    el('silbato').ariaPressed = String(ficha.mando === 'acusticas' && ficha.posicion === -1);
    el('bocina').ariaPressed = String(ficha.mando === 'acusticas' && ficha.posicion === 1);
    const estado = ficha.mando === 'retrovisor'
      ? (ficha.mantener ? 'Retrovisor ' + ficha.posicion + ' abierto · 45°' : 'Ambos retrovisores cerrados')
      : ficha.mando === 'acusticas' ? ['Silbato','Reposo','Bocina'][ficha.posicion+1] : '';
    if (el('estado-mando').value !== estado) el('estado-mando').value = estado;
  }
  if (ficha.llave) {
    const solo = ficha.llave === 'individual';
    const estado = ficha.estadoLlave || 0;
    el('accion-llave').textContent = solo
      ? (ficha.reverso ? 'Ver anverso' : 'Ver reverso')
      : ['Insertar llave', 'Girar 90° y activar', 'Desactivar'][estado];
    el('retirar-llave').hidden = solo;
    el('retirar-llave').disabled = estado !== 1 || ficha.moviendoLlave;
    el('accion-llave').disabled = Boolean(ficha.moviendoLlave);
    el('estado-llave').value = solo
      ? (ficha.reverso ? 'Reverso' : 'Anverso')
      : ['Sin llave', 'Llave insertada · Cabina deshabilitada', 'Cabina habilitada'][estado];
  }
  el('frente').ariaPressed = String(!activo3D);
  el('giro').ariaPressed = String(activo3D);
  el('luz').ariaPressed = String(ficha.encendido);
  el('luz').textContent = ficha.encendido ? 'Apagar piloto' : 'Encender piloto';
  vista.setAttribute('aria-label', [ficha.nombre,...[ficha.texto || []].flat(),ficha.mando || ficha.selector || ficha.seta || ficha.ondas !== undefined ? "" : ficha.encendido?'Encendido':'Apagado'].join(' '));
  if (!activo3D) {
    vista.innerHTML = (modulo.vistaFrontal || modulo.svg)(ficha);
    el('aviso').textContent = error || 'Vista frontal · ' + ficha.escala;
    return;
  }
  if (reutilizarLlave && pieza?.userData.moverLlave && vista.contains(renderer.domElement)) {
    pieza.userData.moverLlave(ficha.angulo, ficha.insercion);
    dibujar();
    return;
  }
  try {
    T = await import('./vendor/three/three.module.min.js');
    if (revision !== turno) return;
    if (!renderer) preparar();
    const nueva = await modulo.modelo(T, ficha);
    if (revision !== turno) return liberar(nueva);
    const anterior = pieza?.getObjectByName('metacrilato');
    const tapa = nueva.getObjectByName('metacrilato');
    if (anterior?.parent.visible && tapa?.parent.visible && vista.contains(renderer.domElement)) {
      const fin = tapa.rotation.x;
      tapa.rotation.x = anterior.rotation.x;
      function animar() {
        if (turno !== revision) return;
        tapa.rotation.x += Math.max(-.12, Math.min(.12, fin - tapa.rotation.x));
        dibujar();
        if (Math.abs(fin - tapa.rotation.x) > .001) requestAnimationFrame(animar);
      }
      requestAnimationFrame(animar);
    }
    if (pieza) escena.remove(pieza);
    liberar(pieza);
    pieza = nueva;
    escena.add(pieza);
    if (!vista.contains(renderer.domElement)) vista.replaceChildren(renderer.domElement);
    camara.position.z = ficha.tapa ? 17 : ficha.mando ? 12 : ficha.placa || ficha.seta || ficha.selector ? 9 : 12;
    dibujar();
    el('aviso').textContent = 'Arrastra o usa las flechas para girar · ' + ficha.escala;
  } catch {
    if (revision !== turno) return;
    activo3D = false;
    mostrar('No se pudo cargar el 3D. La vista 2D sigue disponible.');
  }
}

async function cargar() {
  pararAudio();
  const turno = ++revision;
  const base = datos[lista.selectedIndex];
  const nuevo = base.visor ? null : await import('./models/' + base.modulo + new URL(import.meta.url).search);
  if (turno !== revision) return;
  modulo = nuevo;
  const fichaAnterior = ficha;
  ficha = {...base};
  el('controles-llave').hidden = !base.llave;
  const zumbador = typeof base.ondas === 'boolean';
  for (const id of ['luz','rotulo','ejemplo','pulsar','mantener']) el(id).hidden = zumbador;
  const velocimetro = typeof base.actual === 'number';
  el('controles-velocidad').hidden = !velocimetro;
  const instrumento = velocimetro || Boolean(base.medida || base.presiones || base.teclasActivas);
  vista.classList.toggle('botonera', Boolean(base.teclasActivas));
  el('apagar-botonera').hidden = !base.teclasActivas;
  if (base.teclasActivas) ficha.teclasActivas = [...base.teclasActivas];
  el('controles-presion').hidden = !base.presiones;
  if (base.presiones) {
    ficha.presiones = {...base.presiones};
    for (const id of ['tdp','freno']) el(id).value = base.presiones[id];
  }
  vista.classList.toggle('instrumento', instrumento);
  el('control-medida').hidden = !base.medida;
  if (base.medida) {
    ficha.medida = {...base.medida};
    const {min,max,paso,valor,etiqueta} = ficha.medida;
    Object.assign(el('medida'), {min,max,step:paso,value:valor});
    el('etiqueta-medida').textContent = etiqueta;
  }
  if (instrumento) el('luz').hidden = true;
  for (const id of ['frente','giro']) el(id).hidden = instrumento;
  if (velocimetro) {
    for (const id of ['actual','objetivo']) el(id).value = base[id];
    el('luz').hidden = true;
  }
  const redondo = Boolean(base.placa);
  vista.classList.toggle('mando-cabina', Boolean(base.mando));
  el('controles-mando').hidden = !base.mando;
  el('posicion-mando-control').hidden = base.mando === 'acusticas';
  el('abrir-retrovisor').hidden = base.mando !== 'retrovisor';
  el('silbato').hidden = el('bocina').hidden = base.mando !== 'acusticas';
  el('pilotos-puertas').hidden = base.mando !== 'puertas';
  if (base.mando) {
    el('luz').hidden = true;
    const posiciones = base.mando === 'puertas'
      ? [['↑ AMBAS','AMBAS'],['← PI','PI'],['PD →','PD'],['↓ NEUTRO','NEUTRO']]
      : [['← Izquierdo','izquierdo'],['↓ Abajo','abajo'],['Derecho →','derecho']];
    el('posicion-mando').replaceChildren(...posiciones.map(([texto,valor]) => new Option(texto,valor)));
    el('posicion-mando').value = base.posicion;
    if (base.pilotos) {
      ficha.pilotos = [...base.pilotos];
      ficha.pilotos.forEach((v,i) => el('piloto-puerta-'+i).checked = v);
    }
  }
  el('controles-selector').hidden = !base.selector;
  el('agua-selector').hidden = base.selector !== 'limpia';
  if (base.selector) {
    el('luz').hidden = true;
    el('posicion-selector').replaceChildren(...modulo.rotulos[base.selector].map((r,i) => new Option(r,i)));
    el('posicion-selector').value = base.posicion;
  }
  el('controles-seta').hidden = !base.seta;
  el('restablecer-seta').hidden = base.seta !== 'enclavada';
  el('activar-seta').textContent = base.seta === 'momentanea' ? 'Mantén pulsado' : 'Pulsar seta';
  if (base.seta) el('luz').hidden = true;
  el('controles-redondo').hidden = !redondo;
  el('proteccion-control').hidden = !base.proteccion;
  if (redondo) {
    el('placa').value = base.placa;
    el('proteccion').value = base.proteccion || 'sin';
    el('texto-placa').value = base.texto;
  }
  el('termico').hidden = !base.polos;
  el('rotulo').hidden = zumbador || instrumento || redondo || Boolean(base.mando) || Boolean(base.selector) || Boolean(base.seta) || Boolean(base.polos);
  if (base.polos) {
    for (const id of ['polos','piloto','superior','inferior']) el(id).value = base[id];
  }
  if (!base.visor && fichaAnterior?.visor) el('abajo').hidden = false;
  if (base.visor) {
    for (const id of ['luz','rotulo','ejemplo','pulsar','mantener','frente','giro','abajo']) el(id).hidden = true;
  }
  if (base.llave) {
    for (const id of ['luz','rotulo','ejemplo','pulsar','mantener']) el(id).hidden = true;
  }
  el('ondas-control').hidden = !zumbador;
  el('ondas').checked = Boolean(base.ondas);
  el('tapa').querySelector('[value=sin]').hidden = zumbador;
  el('tecla').hidden = !base.tapa;
  el('ejemplo').replaceChildren(...(base.ejemplos || []).map((e,i) => new Option(e.texto.join(''),i)));
  x = base.mando ? -.67 : base.selector ? -.68 : base.seta ? -.83 : redondo ? .65 : base.tapa ? -.09 : .27;
  y = base.mando ? -.38 : base.selector ? -.44 : base.seta ? -.44 : redondo ? -.55 : base.tapa ? -.54 : .48;
  el('lugar').textContent = ficha.ubicacion;
  el('series').textContent = ficha.series.map(n => 'UT ' + n).join(' · ');
  campos();
}

function campos() {
  if (ficha.visor || ficha.llave || ficha.mando || ficha.selector || ficha.teclasActivas || ficha.presiones || ficha.seta || ficha.placa || ficha.medida || typeof ficha.actual === 'number' || ficha.polos || typeof ficha.ondas === 'boolean') return mostrar();
  el('color').value = ficha.color;
  el('a').value = ficha.texto[0] || '';
  el('b').value = ficha.texto[1] || '';
  el('c').value = ficha.texto[2] || '';
  mostrar();
}

let ctx, sonido, turno = 0;
function silencio(){
 if(!sonido)return;
 const {osciladores,volumen}=sonido,t=ctx.currentTime;
 volumen.gain.cancelScheduledValues(t);volumen.gain.setTargetAtTime(0,t,.008);
 for(const o of osciladores)o.stop(t+.045);
 sonido=null;
}
async function sonar(v,n){
 try{
 ctx ||= new (window.AudioContext||window.webkitAudioContext)();
 await ctx.resume();
 if(n!==turno||ficha?.mando !== 'acusticas' || ficha.posicion !== v)return;
 const volumen=ctx.createGain(),t=ctx.currentTime;
 volumen.gain.setValueAtTime(0,t);volumen.gain.setTargetAtTime(v<0?.075:.11,t,.024);volumen.connect(ctx.destination);
 const osciladores=(v<0?[[1040,'sine',1],[1091,'sine',.26],[2080,'sine',.13]]:[[190,'triangle',1],[242,'triangle',.65],[380,'sine',.20]]).map(([f,tipo,nivel])=>{
 const o=ctx.createOscillator(),ag=ctx.createGain();o.frequency.value=f;o.type=tipo;ag.gain.value=nivel;o.connect(ag);ag.connect(volumen);o.start();return o;
 });sonido={osciladores,volumen};
 }catch{el('aviso').textContent='El navegador no ha podido activar el sonido.'}
}
function pararAudio() { turno++; silencio(); }

try {
  datos = await (await fetch('./models/elementos.json?v=15')).json();
  for (const item of datos) lista.add(new Option(item.nombre, item.id));
  if (datos.some(d => d.id === location.hash.slice(1))) lista.value = location.hash.slice(1);
  await cargar();
  el('ejemplo').onchange = () => {
    Object.assign(ficha, ficha.ejemplos[el('ejemplo').selectedIndex], {pulsado:false, encendido:false});
    campos();
  };
  const activarSeta = el('activar-seta');
  function moverSeta(pulsado) {
    if (!ficha.seta || ficha.pulsado === pulsado) return;
    ficha.pulsado = pulsado;
    mostrar();
  }
  function soltarSeta() {
    if (ficha.seta === 'momentanea') moverSeta(false);
  }
  activarSeta.onclick = () => {
    if (ficha.seta === 'enclavada') moverSeta(true);
  };
  activarSeta.onpointerdown = e => {
    if (ficha.seta !== 'momentanea' || e.button !== 0) return;
    activarSeta.setPointerCapture(e.pointerId);
    moverSeta(true);
  };
  activarSeta.onpointerup = activarSeta.onpointercancel = activarSeta.onlostpointercapture = activarSeta.onblur = soltarSeta;
  activarSeta.onkeydown = e => {
    if (ficha.seta === 'momentanea' && [' ', 'Enter'].includes(e.key)) {
      e.preventDefault();
      moverSeta(true);
    }
  };
  activarSeta.onkeyup = e => {
    if (ficha.seta === 'momentanea' && [' ', 'Enter'].includes(e.key)) soltarSeta();
  };
  window.addEventListener('blur', soltarSeta);
  el('restablecer-seta').onclick = () => moverSeta(false);
  el('presion-redondo').onclick = () => {
    if (ficha.proteccion === 'cerrada') return;
    ficha.pulsado = !ficha.pulsado;
    mostrar();
  };
  el('proteccion').onchange = () => {
    ficha.proteccion = el('proteccion').value;
    if (ficha.proteccion === 'cerrada') ficha.pulsado = false;
    mostrar();
  };
  el('placa').onchange = () => {
    ficha.placa = el('placa').value;
    mostrar();
  };
  el('texto-placa').oninput = () => {
    ficha.texto = el('texto-placa').value;
    mostrar();
  };
  for (const id of ['tdp','freno']) el(id).oninput = () => {
    ficha.presiones[id] = Number(el(id).value);
    mostrar();
  };
  function alternarTecla(tecla, recuperarFoco) {
    if (!ficha.teclasActivas || !tecla) return;
    const id = tecla.dataset.id;
    const activas = new Set(ficha.teclasActivas);
    if (activas.has(id)) activas.delete(id);
    else activas.add(id);
    ficha.teclasActivas = [...activas];
    mostrar();
    if (recuperarFoco) vista.querySelector('[data-id="' + id + '"]').focus({preventScroll:true});
  }
  vista.addEventListener('click', e => alternarTecla(e.target.closest('.tecla[data-id]'), false));
  vista.addEventListener('keydown', e => {
    const tecla = e.target.closest('.tecla[data-id]');
    if (!tecla || e.repeat || !['Enter',' '].includes(e.key)) return;
    e.preventDefault();
    alternarTecla(tecla, true);
  });
  el('apagar-botonera').onclick = () => {
    ficha.teclasActivas = [];
    mostrar();
  };
  el('posicion-selector').onchange = () => {
    ficha.posicion = Number(el('posicion-selector').value);
    mostrar();
  };
  const agua = el('agua-selector');
  function cambiarAgua(valor) {
    if (ficha.selector !== 'limpia' || ficha.agua === valor) return;
    ficha.agua = valor;
    mostrar();
  }
  const soltarAgua = () => cambiarAgua(false);
  agua.onpointerdown = e => {
    if (e.button !== 0) return;
    agua.setPointerCapture(e.pointerId);
    cambiarAgua(true);
  };
  agua.onpointerup = agua.onpointercancel = agua.onlostpointercapture = agua.onblur = soltarAgua;
  agua.onkeydown = e => {
    if ([' ', 'Enter'].includes(e.key)) {
      e.preventDefault();
      cambiarAgua(true);
    }
  };
  agua.onkeyup = e => {
    if ([' ', 'Enter'].includes(e.key)) soltarAgua();
  };
  window.addEventListener('blur', soltarAgua);
  el('posicion-mando').onchange = () => {
    ficha.posicion = el('posicion-mando').value;
    ficha.mantener = false;
    mostrar();
  };
  for (let i=0;i<4;i++) el('piloto-puerta-'+i).onchange = e => {
    ficha.pilotos[i] = e.target.checked;
    mostrar();
  };
  function mantenerBoton(id, cambiar) {
    const boton = el(id);
    const soltar = () => cambiar(false);
    boton.onpointerdown = e => {
      if (e.button !== 0) return;
      boton.setPointerCapture(e.pointerId);
      cambiar(true);
    };
    boton.onpointerup = boton.onpointercancel = boton.onlostpointercapture = boton.onblur = soltar;
    boton.onkeydown = e => {
      if ([' ', 'Enter'].includes(e.key)) { e.preventDefault(); cambiar(true); }
    };
    boton.onkeyup = e => { if ([' ', 'Enter'].includes(e.key)) soltar(); };
    window.addEventListener('blur', soltar);
    document.addEventListener('visibilitychange', () => { if (document.hidden) soltar(); });
  }
  mantenerBoton('abrir-retrovisor', valor => {
    if (ficha.mando !== 'retrovisor' || ficha.posicion === 'abajo' || ficha.mantener === valor) return;
    ficha.mantener = valor;
    mostrar();
  });
  for (const [id, direccion] of [['silbato',-1],['bocina',1]]) mantenerBoton(id, valor => {
    if (ficha.mando !== 'acusticas' || (valor ? ficha.posicion === direccion : ficha.posicion !== direccion)) return;
    ficha.posicion = valor ? direccion : 0;
    pararAudio();
    mostrar();
    if (valor) sonar(direccion, turno);
  });
  el('medida').oninput = () => {
    ficha.medida.valor = Number(el('medida').value);
    mostrar();
  };
  for (const id of ['actual','objetivo']) el(id).oninput = () => {
    ficha[id] = Number(el(id).value);
    mostrar();
  };
  el('palanca').onclick = () => {
    ficha.subido = !ficha.subido;
    mostrar();
  };
  for (const id of ['polos','piloto','superior','inferior']) el(id).oninput = () => {
    ficha[id] = id === 'polos' ? Number(el(id).value) : el(id).value;
    mostrar();
  };
  el('ondas').onchange = () => {
    ficha.ondas = el('ondas').checked;
    mostrar();
  };
  el('tapa').onchange = () => {
    ficha.tapa = el('tapa').value;
    ficha.pulsado = false;
    mostrar();
  };
  el('pulsar').onclick = () => {
    if (ficha.tapa !== 'cerrada') ficha.pulsado = !ficha.pulsado;
    mostrar();
  };
  const mantener = el('mantener');
  function presionar(valor) {
    if (!ficha.tapa || ficha.tapa === 'cerrada' || ficha.pulsado === valor) return;
    ficha.pulsado = valor;
    mostrar();
  }
  mantener.onpointerdown = e => {
    mantener.setPointerCapture(e.pointerId);
    presionar(true);
  };
  mantener.onkeydown = e => {
    if (e.key === ' ' || e.key === 'Enter') presionar(true);
  };
  mantener.onlostpointercapture = mantener.onkeyup = mantener.onblur = () => presionar(false);
  el('abajo').onclick = () => { activo3D = true; x = -.73; y = -.42; mostrar(); };
  lista.onchange = cargar;
  function moverLlave(destino) {
    const actual = ficha;
    if (actual.moviendoLlave) return;
    actual.moviendoLlave = true;
    const inicio = performance.now();
    const angulo = actual.angulo || 0;
    const insercion = actual.insercion || 0;
    function animar(t) {
      if (ficha !== actual) return;
      const progreso = Math.min(1, (t - inicio) / 400);
      const suave = progreso * progreso * (3 - 2 * progreso);
      actual.angulo = angulo + ((destino === 2 ? 90 : 0) - angulo) * suave;
      actual.insercion = insercion + ((destino ? 1 : 0) - insercion) * suave;
      if (progreso < 1) requestAnimationFrame(animar);
      else {
        actual.estadoLlave = destino;
        actual.moviendoLlave = false;
      }
      mostrar(undefined, true);
    }
    requestAnimationFrame(animar);
  }
  el('accion-llave').onclick = () => {
    if (ficha.llave === 'individual') {
      ficha.reverso = !ficha.reverso;
      mostrar();
    } else moverLlave(ficha.estadoLlave === 2 ? 1 : (ficha.estadoLlave || 0) + 1);
  };
  el('retirar-llave').onclick = () => {
    if (ficha.estadoLlave === 1) moverLlave(0);
  };
  el('inicio').onclick = cargar;
  el('frente').onclick = () => { activo3D = false; mostrar(); };
  el('giro').onclick = () => { activo3D = true; mostrar(); };
  el('luz').onclick = () => { ficha.encendido = !ficha.encendido; mostrar(); };
  for (const id of ['color','a','b','c']) el(id).oninput = () => {
    ficha.color = el('color').value;
    ficha.texto = [el('a').value, el('b').value, el('c').value].filter(Boolean);
    mostrar();
  };
} catch {
  el('aviso').textContent = 'No se pudo abrir el catálogo. Vuelve a cargar la página.';
}
