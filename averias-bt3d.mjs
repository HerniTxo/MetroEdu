import * as T from './vendor/three/three.module.min.js';
import { abrirEscena } from './planos/escena.mjs';
import { altoFila, crearEtiquetaBT, distribuirPanel, montarPanelBT } from './planos/panel-bt-3d.mjs';
import { estadoAccesoriosBT, montarAccesoriosBT } from './planos/accesorios-bt.mjs';
import { navegarPanel } from './planos/panel-navegable.mjs';
import { abrirSesion } from './motor/sesion.mjs';
import { ajustarResolucion, iluminarPieza, liberarPieza } from './motor/grafica.mjs';

const UNIDAD_DE = { '500': 'ut500-5', '550': 'ut550-4', '600': 'ut600-5' };
const COCHE_DE = { M: 'm1', N: 'n2', R: 'r5' };

function crear(tag, texto, clase) {
  const nodo = document.createElement(tag);
  if (texto) nodo.textContent = texto;
  if (clase) nodo.className = clase;
  return nodo;
}

function buscarArmario(catalogo, serie, cocheTipo) {
  const sufijo = COCHE_DE[cocheTipo];
  if (!sufijo) return null;
  const cocheId = 'ut' + serie + '-' + sufijo;
  for (const m of catalogo.montajes.values()) {
    if (m.cuadroBT && m.coche === cocheId) return m;
  }
  return null;
}

export function cochesConTermicos(catalogo, serie, codigos) {
  const set = new Set(codigos);
  const encontrados = [];
  for (const tipo of ['M', 'N', 'R']) {
    const armario = buscarArmario(catalogo, serie, tipo);
    if (!armario) continue;
    const cuadro = catalogo.montajes.get(armario.cuadroBT);
    if (!cuadro) continue;
    const tiene = cuadro.filas.some(fila =>
      fila.some(id => set.has(catalogo.montajes.get(id)?.codigo))
    );
    if (tiene) encontrados.push(tipo);
  }
  return encontrados;
}

export function abrirArmarioBTRapido({
  datos,
  catalogo,
  serie,
  cocheTipo = 'M',
  codigos = [],
  marco,
  btnAjustar,
  onEstado = () => {},
  onFase = () => {},
  sigueVigente = () => true
}) {
  const unidadId = UNIDAD_DE[serie] || 'ut500-5';
  const unidad = catalogo.unidades.get(unidadId);
  const armario = buscarArmario(catalogo, serie, cocheTipo);
  if (!unidad || !armario) {
    marco.textContent = 'No se encontró el armario BT para este coche.';
    return { cerrar() {} };
  }
  const cuadro = catalogo.montajes.get(armario.cuadroBT);
  const objetivos = new Set(codigos);

  let cerrado = false;
  let faseActual = 0;
  let timerPuerta = null;
  let escenaCoche = null;
  let navegador = null;
  let panelSesion = null;
  let panelEscena = null;
  let panelLiberar = null;
  let panelDibujo = null;
  let prep = null;

  function cerrarFase1() {
    if (timerPuerta) { clearTimeout(timerPuerta); timerPuerta = null; }
    if (escenaCoche) {
      try { escenaCoche.cancelarRecorrido?.(); } catch {}
      try { escenaCoche.cerrar(); } catch {}
      escenaCoche = null;
    }
  }

  function liberarPrep() {
    if (!prep) return;
    const p = prep;
    prep = null;
    if (p.accesoriosPromesa) {
      p.accesoriosPromesa.then(({ grupo }) => {
        try { liberarPieza(grupo); } catch {}
      }).catch(() => {});
    }
    try { p.liberar?.(); } catch {}
    if (p.escena) {
      try { liberarPieza(p.escena); } catch {}
    }
  }

  function cerrarFase2() {
    if (navegador) {
      try { navegador.cancelar(); } catch {}
      navegador = null;
    }
    if (panelLiberar) {
      try { panelLiberar(); } catch {}
      panelLiberar = null;
    }
    if (panelEscena) {
      try { liberarPieza(panelEscena); } catch {}
      panelEscena = null;
    }
    if (panelSesion) {
      try { panelSesion.cerrarSesion(); } catch {}
      panelSesion = null;
    }
    if (panelDibujo) {
      panelDibujo.remove();
      panelDibujo = null;
    }
    liberarPrep();
  }

  function prepararPanel() {
    if (prep || cerrado) return prep;
    const distribucion = distribuirPanel(cuadro, catalogo);
    const estado = distribucion.accesorios ? estadoAccesoriosBT(cuadro) : null;

    const dibujo = crear('div', null, 'av2-bt-dibujo');
    dibujo.tabIndex = 0;
    const panel = crear('div', null, 'panel-bt');
    panel.style.width = distribucion.ancho + 'px';
    panel.style.height = distribucion.alto + 'px';
    dibujo.append(panel);

    const filasHits = [];
    let rectObjetivos = null;

    distribucion.filas.forEach((huecos, i) => {
      const fila = crear('div', null, 'fila-bt');
      fila.style.height = altoFila + 'px';
      if (huecos.length) {
        fila.setAttribute('role', 'group');
        fila.setAttribute('aria-label', 'Fila ' + (i + 1));
      }
      let grupoInicio = null;
      let grupoFin = null;
      const cerrarGrupo = () => {
        if (!grupoInicio || !grupoFin) return;
        const left = grupoInicio.izquierda - 4;
        const top = i * altoFila + 2;
        const width = (grupoFin.izquierda + grupoFin.ancho) - grupoInicio.izquierda + 8;
        const height = 228;
        const marcoRojo = crear('div', null, 'av2-bt-marco');
        marcoRojo.setAttribute('aria-hidden', 'true');
        Object.assign(marcoRojo.style, {
          left: left + 'px',
          top: top + 'px',
          width: width + 'px',
          height: height + 'px'
        });
        panel.append(marcoRojo);
        if (!rectObjetivos) {
          rectObjetivos = { minX: left, minY: top, maxX: left + width, maxY: top + height };
        } else {
          rectObjetivos.minX = Math.min(rectObjetivos.minX, left);
          rectObjetivos.minY = Math.min(rectObjetivos.minY, top);
          rectObjetivos.maxX = Math.max(rectObjetivos.maxX, left + width);
          rectObjetivos.maxY = Math.max(rectObjetivos.maxY, top + height);
        }
        grupoInicio = null;
        grupoFin = null;
      };
      for (const hueco of huecos) {
        const { termico, ancho } = hueco;
        const esObj = objetivos.has(termico.codigo);
        const pieza = crear('button', null, 'termico-bt' + (esObj ? ' av2-bt-objetivo' : ''));
        pieza.type = 'button';
        pieza.style.width = ancho + 'px';
        pieza.style.setProperty('--polos', termico.polos);
        pieza.setAttribute('aria-label', [termico.codigo, termico.detalle].filter(Boolean).join(' · '));
        const cuerpo = crear('span', null, 'cuerpo-bt');
        cuerpo.setAttribute('aria-hidden', 'true');
        pieza.append(
          crearEtiquetaBT(termico.placaRoja, 'cartel-bt', ancho),
          crearEtiquetaBT(termico.placaSuperior, 'placa-bt', ancho),
          cuerpo,
          crearEtiquetaBT(termico.placaInferior, 'placa-bt', ancho)
        );
        fila.append(pieza);
        if (esObj) {
          if (!grupoInicio) grupoInicio = hueco;
          grupoFin = hueco;
          filasHits.push(`${termico.codigo} (fila ${i + 1})`);
        } else {
          cerrarGrupo();
        }
      }
      cerrarGrupo();
      panel.append(fila);
    });

    if (distribucion.accesorios) {
      const base = crear('div', null, 'accesorios-bt');
      base.style.height = distribucion.accesorios.alto + 'px';
      for (const accesorio of distribucion.accesorios.piezas) {
        const placa = crear('span', accesorio.lineas.join('\n'), 'placa-accesorio-bt');
        placa.setAttribute('aria-hidden', 'true');
        Object.assign(placa.style, {
          left: accesorio.x - accesorio.ancho / 2 + 'px',
          bottom: accesorio.placaY - accesorio.placaAlto / 2 + 'px',
          width: accesorio.ancho + 'px',
          height: accesorio.placaAlto + 'px'
        });
        base.append(placa);
      }
      panel.append(base);
    }

    let escena = null;
    let actualizar = null;
    let liberar = null;
    try {
      escena = new T.Scene();
      iluminarPieza(T, escena);
      const montado = montarPanelBT(T, distribucion, { detalle: true });
      actualizar = montado.actualizar;
      liberar = montado.liberar;
      escena.add(montado.grupo);
    } catch (err) {
      console.error(err);
      if (escena) {
        try { liberarPieza(escena); } catch {}
      }
      escena = null;
      actualizar = null;
      liberar = null;
    }

    const accesoriosPromesa = distribucion.accesorios
      ? montarAccesoriosBT(T, distribucion).catch(err => {
        console.error(err);
        return null;
      })
      : null;

    const zona = rectObjetivos ? {
      x: rectObjetivos.minX,
      y: rectObjetivos.minY,
      ancho: rectObjetivos.maxX - rectObjetivos.minX,
      alto: rectObjetivos.maxY - rectObjetivos.minY
    } : null;

    prep = { distribucion, estado, dibujo, panel, filasHits, zona, escena, actualizar, liberar, accesoriosPromesa };
    return prep;
  }

  function mostrarPanel() {
    if (cerrado || faseActual === 2 || !sigueVigente()) return;
    faseActual = 2;
    cerrarFase1();
    onFase('panel');
    if (btnAjustar) btnAjustar.hidden = false;

    const p = prepararPanel();
    if (!p) return;
    prep = null;
    const { distribucion, estado, dibujo, panel, filasHits, zona, escena, actualizar, liberar, accesoriosPromesa } = p;
    panelEscena = escena;
    panelLiberar = liberar;
    panelDibujo = dibujo;
    marco.replaceChildren(dibujo);

    onEstado(`Coche ${cocheTipo}${filasHits.length ? ' · ' + filasHits.join(', ') : ''}`);

    if (escena && actualizar) {
      try {
        const { ancho, alto } = distribucion;
        const dpr = Math.min(2, devicePixelRatio || 1, Math.sqrt(2_400_000 / Math.max(1, ancho * alto)));
        const sesion = abrirSesion(T, dpr);
        panelSesion = sesion;
        const camara = new T.OrthographicCamera(0, ancho, alto, 0, 1, 600);
        camara.position.z = 300;
        sesion.canvas.tabIndex = -1;
        sesion.canvas.setAttribute('aria-label', 'Cuadro de térmicos en 3D');
        panel.append(sesion.canvas);
        ajustarResolucion(sesion.renderer, ancho, alto);
        const dibujar = () => {
          actualizar();
          sesion.renderer.render(escena, camara);
        };
        dibujar();
        if (accesoriosPromesa) {
          accesoriosPromesa.then(res => {
            if (!res) return;
            const { grupo: inferior, errores, transicion } = res;
            if (cerrado || panelEscena !== escena) {
              liberarPieza(inferior);
              return;
            }
            escena.add(inferior);
            transicion(estado)(1);
            panel.classList.toggle('accesorios-bt-3d', errores.length === 0);
            dibujar();
          }).catch(err => console.error(err));
        }
      } catch (err) {
        console.error(err);
      }
    }

    navegador = navegarPanel(dibujo, panel, { ajustar: btnAjustar || crear('button') });
    navegador.encajar(false);
    if (zona) {
      requestAnimationFrame(() => {
        if (!cerrado && navegador) navegador.enfocarZona(zona, { duracion: 680 });
      });
    }
  }

  // Fase 1: mostrar coche completo, preparar panel antes de volar y solapar apertura de puerta (100 ms) con el panel
  onFase('armario');
  onEstado(`Armario BT · Coche ${cocheTipo} · localizando…`);
  if (btnAjustar) btnAjustar.hidden = true;
  marco.textContent = '';

  try {
    escenaCoche = abrirEscena({
      datos,
      catalogo,
      unidad,
      aislado: armario.coche,
      marco
    });
    escenaCoche.mostrar('techo', false);
    escenaCoche.destacar(armario.id);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (cerrado || !sigueVigente() || !escenaCoche) return;
      // Preparar panel y accesorios antes del recorrido para no robar tiempo a la animación
      prepararPanel();
      if (cerrado || !sigueVigente() || !escenaCoche) return;
      timerPuerta = setTimeout(() => {
        timerPuerta = null;
        if (cerrado || !sigueVigente() || !escenaCoche) return;
        onEstado(`Coche ${cocheTipo} · abriendo puerta…`);
        escenaCoche.abrirArmario(armario.id, true, 500);
      }, 650);
      escenaCoche.recorrerArmario(armario.id, mostrarPanel, {
        duracion: 1050,
        espera: 0,
        abrirAlFinal: false
      });
    }));
  } catch (err) {
    console.error(err);
    mostrarPanel();
  }

  return {
    cerrar() {
      if (cerrado) return;
      cerrado = true;
      cerrarFase1();
      cerrarFase2();
    },
    irAPanel() {
      if (cerrado) return;
      mostrarPanel();
    }
  };
}
