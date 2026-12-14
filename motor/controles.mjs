import {medirDedos, giroDedos} from './gestos.mjs';

// Una sesión posee todos los eventos. Cada vista traduce los gestos a su cámara.
export function controlarCamara({canvas, eventos}, acciones) {
  const puntos = new Map();
  let inicio, anterior, pareja, ultimoTap;
  let arrastre = false;
  let multiple = false;
  let ultimoFinTactil = -Infinity;
  const opciones = {signal:eventos.signal, passive:false};
  const escuchar = (tipo, fn) => canvas.addEventListener(tipo, e=>{
    if(acciones.habilitada && !acciones.habilitada())return limpiar();
    fn(e);
  }, opciones);

  function comenzar(punto) {
    inicio = anterior = punto;
    arrastre = false;
    acciones.iniciar?.();
  }

  function mover(punto, desplazar) {
    if (!anterior || multiple) return;
    const recorrido = Math.hypot(punto.clientX-inicio.clientX, punto.clientY-inicio.clientY);
    if (!arrastre && recorrido < 5) return;
    arrastre = true;
    ultimoTap = null;
    const dx = punto.clientX-anterior.clientX;
    const dy = punto.clientY-anterior.clientY;
    anterior = punto;
    if (acciones.arrastrar?.(inicio,punto)) return;
    if (desplazar) acciones.desplazar(dx,dy);
    else acciones.girar(dx,dy);
  }

  function comenzarPareja(a,b) {
    multiple = true;
    ultimoTap = null;
    acciones.cancelarPulsacion?.();
    pareja = {...medirDedos(canvas,a,b), angAcum:0, girando:false};
  }

  function ampliar(a,b) {
    if (!pareja) return comenzarPareja(a,b);
    const medida = medirDedos(canvas,a,b);
    const giro = giroDedos(pareja,medida);
    acciones.pellizco(medida.dist/pareja.dist, pareja.mx, pareja.my,
      medida.mx-pareja.mx, medida.my-pareja.my, giro);
    Object.assign(pareja,medida);
  }

  function limpiar() {
    puntos.clear();
    inicio = anterior = pareja = null;
    multiple = false;
  }

  escuchar('pointerdown', e => {
    if (e.pointerType === 'touch') return;
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    puntos.set(e.pointerId,e);
    if (puntos.size === 1) comenzar(e);
    else if (puntos.size === 2) comenzarPareja(...puntos.values());
  });
  escuchar('pointermove', e => {
    if (!puntos.has(e.pointerId)) return;
    puntos.set(e.pointerId,e);
    if (puntos.size === 2) ampliar(...puntos.values());
    else mover(e,e.shiftKey || e.buttons === 2);
  });
  function finPuntero(e) {
    if (!puntos.delete(e.pointerId)) return;
    if (e.type === 'pointerup' && !multiple && e.button === 0) {
      if(arrastre)acciones.finArrastre?.();
      else acciones.pulsar?.(e);
    }
    if (!puntos.size) limpiar();
  }
  for (const tipo of ['pointerup','pointercancel','lostpointercapture']) escuchar(tipo,finPuntero);
  escuchar('dblclick', e => {
    if (!arrastre && performance.now()-ultimoFinTactil > 400) acciones.doble(e);
  });
  escuchar('touchstart', e => {
    if (e.touches.length === 1) comenzar(e.touches[0]);
    else {
      e.preventDefault();
      comenzarPareja(e.touches[0],e.touches[1]);
    }
  });
  escuchar('touchmove', e => {
    e.preventDefault();
    if (e.touches.length === 2) ampliar(e.touches[0],e.touches[1]);
    else if (e.touches.length === 1) mover(e.touches[0],false);
  });
  escuchar('touchend', e => {
    if (e.touches.length === 2) comenzarPareja(e.touches[0],e.touches[1]);
    if (e.touches.length) return;
    ultimoFinTactil = performance.now();
    if(inicio && arrastre && !multiple)acciones.finArrastre?.();
    if (inicio && !arrastre && !multiple) {
      const t = e.changedTouches[0];
      const doble = ultimoTap && ultimoFinTactil-ultimoTap.tiempo < 320 &&
        Math.hypot(t.clientX-ultimoTap.x,t.clientY-ultimoTap.y) < 36;
      if (doble) acciones.doble(t);
      else acciones.pulsar?.(t);
      ultimoTap = doble ? null : {tiempo:ultimoFinTactil,x:t.clientX,y:t.clientY};
    }
    limpiar();
  });
  function cancelar() {
    limpiar();
    ultimoTap = null;
    acciones.cancelarPulsacion?.();
  }
  escuchar('touchcancel',cancelar);
  window.addEventListener('blur',cancelar,opciones);
  escuchar('contextmenu', e => e.preventDefault());
  escuchar('wheel', e => {
    e.preventDefault();
    const {mx,my} = medirDedos(canvas,e,e);
    const paso = acciones.paso ?? 1.15;
    const factor = e.deltaY < 0 ? paso : 1/paso;
    if (acciones.rueda) acciones.rueda(factor,mx,my);
    else acciones.pellizco(factor,mx,my,0,0,0);
  });
  escuchar('keydown', e => {
    const tecla = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if (tecla) {
      e.preventDefault();
      if (acciones.flecha) acciones.flecha(...tecla);
      else acciones.girar(tecla[0]*12,tecla[1]*12);
    } else if (e.key === '+' || e.key === '-') {
      e.preventDefault();
      const paso = acciones.pasoTecla ?? 1.25;
      const factor = e.key === '+' ? paso : 1/paso;
      if (acciones.rueda) acciones.rueda(factor,0,0);
      else acciones.pellizco(factor,0,0,0,0,0);
    }
  });
}
