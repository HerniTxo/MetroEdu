import * as T from './vendor/three/three.module.min.js';
import { abrirSesion } from './motor/sesion.mjs';
import { ajustarResolucion, iluminarPieza, liberarPieza, orientar, proyectarFrontal } from './motor/grafica.mjs';
import { controlarCamara } from './motor/controles.mjs';
import { modelo as modeloPupitre } from './models/pupitre-ut500.js';

const ELEMENTOS_PUPITRE = {
  'piloto-puertas': {
    titulo: 'Piloto PUERTAS',
    zona: 'Frontal de instrumentos',
    // Franja 3 (i=2 -> x=360), piloto j=2 de 9 -> centroPiloto(2,9) = -79.333 => x = 280.67
    local: [280.67, 136, 39],
    tam: [40, 38, 16],
    zoomAncho: 440,
    azimutFinal: 0.04,
    alturaFinal: 0.14,
    estadosPilotos: { puertas: 'encendido', 'freno-mano': 'encendido' }
  },
  'bypass-traccion': {
    titulo: 'By-Pass de Tracción',
    objeto: 'bypass-traccion',
    zoomAncho: 560,
    azimutFinal: 0.36,
    alturaFinal: 0.56,
    estadosPilotos: { puertas: 'apagado', 'freno-mano': 'encendido' }
  }
};

const ease = f => {
  const t = Math.max(0, Math.min(1, f));
  return t * t * (3 - 2 * t);
};
const PULSO_FIN_MS = 3200;
const tmpMat = new T.Matrix4();
const tmpDir = new T.Vector3();
const tmpZero = new T.Vector3();
const tmpBox = new T.Box3();
const tmpSize = new T.Vector3();
function escalaCaja(box, up, w, h, az, al, margen) {
  tmpDir.setFromSphericalCoords(1, Math.PI / 2 - al, az);
  tmpMat.lookAt(tmpDir, tmpZero, up).invert();
  tmpBox.copy(box).applyMatrix4(tmpMat).getSize(tmpSize);
  return Math.max(tmpSize.x / w, tmpSize.y / h) * margen;
}

// Reutilizar el pupitre cargado en memoria para que aperturas sucesivas sean instantáneas
let pupitrePromesa = null;
function obtenerPupitre() {
  if (!pupitrePromesa) {
    pupitrePromesa = modeloPupitre(T).catch(err => {
      pupitrePromesa = null;
      throw err;
    });
  }
  return pupitrePromesa;
}

export async function abrirPupitreRapido({ marco, elementoId = 'piloto-puertas', sigueVigente = () => true }) {
  const cfg = ELEMENTOS_PUPITRE[elementoId] || ELEMENTOS_PUPITRE['piloto-puertas'];
  const pupitre = await obtenerPupitre();
  if (!sigueVigente()) return null;

  pupitre.userData.actualizarPilotos?.({
    estados: cfg.estadosPilotos ?? {},
    pruebaLamparas: false
  }, true);

  const sesion = abrirSesion(T);
  const { canvas, renderer } = sesion;
  canvas.setAttribute('aria-label', cfg.titulo + ' en el pupitre de cabina');
  marco.replaceChildren(canvas);

  const escena = new T.Scene();
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 10, 12000);
  iluminarPieza(T, escena);
  escena.add(pupitre);
  pupitre.updateMatrixWorld(true);

  const zona = cfg.zona ? pupitre.getObjectByName(cfg.zona) : null;
  let objDestino = null;
  if (cfg.objeto) {
    pupitre.traverse(n => {
      if (!objDestino && n.userData?.elementoPupitre === cfg.objeto) objDestino = n;
    });
    if (!objDestino) objDestino = pupitre.getObjectByName(cfg.objeto);
  }
  let centroDetalle;
  let tamResalte;
  if (objDestino) {
    const bObj = new T.Box3().setFromObject(objDestino);
    centroDetalle = bObj.getCenter(new T.Vector3());
    const sz = bObj.getSize(new T.Vector3());
    tamResalte = [Math.max(sz.x, 42) + 22, Math.max(sz.y, 42) + 22, Math.max(sz.z, 36) + 22];
  } else {
    const centroLocal = new T.Vector3(...cfg.local);
    centroDetalle = zona ? zona.localToWorld(centroLocal.clone()) : centroLocal.clone();
    tamResalte = cfg.tam;
  }

  // Resaltado intenso (mismo lenguaje visual que en puertas y cuadro)
  const geoBox = new T.BoxGeometry(...tamResalte);
  const geoEdges = new T.EdgesGeometry(geoBox);
  const matRelleno = new T.MeshBasicMaterial({
    color: 0xff5a00, transparent: true, opacity: 0.36, depthTest: false, depthWrite: false
  });
  const matBorde = new T.LineBasicMaterial({
    color: 0xffd500, transparent: true, opacity: 1, depthTest: false, depthWrite: false
  });
  const resalte = new T.Group();
  const relleno = new T.Mesh(geoBox, matRelleno);
  relleno.renderOrder = 20;
  const borde = new T.LineSegments(geoEdges, matBorde);
  borde.renderOrder = 21;
  resalte.add(relleno, borde);
  if (objDestino) {
    resalte.position.copy(centroDetalle);
    escena.add(resalte);
  } else {
    resalte.position.set(...cfg.local);
    if (zona) zona.add(resalte);
    else escena.add(resalte);
  }

  const boxGeneral = new T.Box3(new T.Vector3(-1240, 420, -420), new T.Vector3(1240, 920, 320));
  const centroGeneral = boxGeneral.getCenter(new T.Vector3());
  const angGeneral = { azimut: 0.08, altura: 0.34 };

  let cacheW = 0, cacheH = 0, cacheEscalaGeneral = 0;
  function escalaGeneralActual(w, h) {
    if (w !== cacheW || h !== cacheH) {
      cacheW = w;
      cacheH = h;
      cacheEscalaGeneral = escalaCaja(boxGeneral, cam.up, w, h, angGeneral.azimut, angGeneral.altura, 1.12);
    }
    return cacheEscalaGeneral;
  }

  let fase = 'calentar';
  let inicioFase = null;
  let cerrado = false;

  const centro = centroGeneral.clone();
  let azimut = angGeneral.azimut;
  let altura = angGeneral.altura;
  let escala = null;

  function dibujar(t) {
    if (cerrado) return;
    const w = marco.clientWidth;
    const h = marco.clientHeight;
    if (!w || !h) return;
    ajustarResolucion(renderer, w, h);

    const escalaGeneral = escalaGeneralActual(w, h);
    const escalaDetalle = Math.max(cfg.zoomAncho / w, (cfg.zoomAncho * 0.45) / h);
    let seguir = true;

    if (fase === 'calentar') {
      escala = escalaGeneral;
      fase = 'pausa';
      inicioFase = null;
    } else {
      if (inicioFase == null) inicioFase = t;
      const dt = t - inicioFase;
      if (fase === 'pausa') {
        centro.copy(centroGeneral);
        azimut = angGeneral.azimut;
        altura = angGeneral.altura;
        escala = escalaGeneral;
        if (dt >= 650) {
          fase = 'zoom';
          inicioFase = t;
        }
      } else if (fase === 'zoom') {
        const k = ease(dt / 850);
        centro.copy(centroGeneral).lerp(centroDetalle, k);
        azimut = T.MathUtils.lerp(angGeneral.azimut, cfg.azimutFinal, k);
        altura = T.MathUtils.lerp(angGeneral.altura, cfg.alturaFinal, k);
        escala = T.MathUtils.lerp(escalaGeneral, escalaDetalle, k);
        if (dt >= 850) {
          fase = 'fin';
          inicioFase = t;
        }
      } else {
        centro.copy(centroDetalle);
        azimut = cfg.azimutFinal;
        altura = cfg.alturaFinal;
        escala = escalaDetalle;
        if (dt >= PULSO_FIN_MS) seguir = false;
      }
    }

    orientar(cam, centro, 3600, azimut, altura);
    proyectarFrontal(cam, w * escala / 2, h * escala / 2, 0, 0);
    matRelleno.opacity = seguir ? 0.24 + 0.24 * (0.5 + 0.5 * Math.sin(t * 0.006)) : 0.40;
    renderer.render(escena, cam);
    if (seguir) sesion.solicitarDibujo(dibujar);
  }

  const pedir = () => { if (!cerrado) sesion.solicitarDibujo(dibujar); };
  const observador = new ResizeObserver(pedir);
  observador.observe(marco);
  pedir();

  return {
    cerrar() {
      if (cerrado) return;
      cerrado = true;
      observador.disconnect();
      resalte.removeFromParent();
      geoBox.dispose();
      geoEdges.dispose();
      matRelleno.dispose();
      matBorde.dispose();
      pupitre.removeFromParent();
      sesion.cerrarSesion();
    }
  };
}

export async function abrirPiezaRapida({ marco, modeloUrl, opciones = {}, titulo = 'Pieza 3D', sigueVigente = () => true }) {
  const mod = await import(modeloUrl);
  if (!sigueVigente()) return null;
  const pieza = mod.modelo(T, opciones);
  const sesion = abrirSesion(T);
  const { canvas, renderer } = sesion;
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label', titulo);
  marco.replaceChildren(canvas);

  const escena = new T.Scene();
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.05, 100);
  iluminarPieza(T, escena);
  escena.add(pieza);
  pieza.updateMatrixWorld(true);

  const box = new T.Box3().setFromObject(pieza);
  const centro = box.getCenter(new T.Vector3());
  const radio = Math.max(box.getSize(new T.Vector3()).length() / 2, 0.5);

  let az = 0;
  let al = 0.22;
  let zoom = 1;
  const pan = new T.Vector2();
  let animarIntro = true;
  let inicioIntro = null;
  let cerrado = false;

  const pedir = () => { if (!cerrado) sesion.solicitarDibujo(dibujar); };

  function dibujar(t) {
    if (cerrado) return;
    const w = marco.clientWidth;
    const h = marco.clientHeight;
    if (!w || !h) return;
    ajustarResolucion(renderer, w, h);
    let seguir = false;
    if (animarIntro) {
      if (inicioIntro == null) inicioIntro = t;
      const dt = t - inicioIntro;
      if (dt < PULSO_FIN_MS) {
        az = Math.sin(dt * 0.0012) * 0.35;
        seguir = true;
      } else {
        animarIntro = false;
      }
    }
    const escala = escalaCaja(box, cam.up, w, h, az, al, 1.35) / zoom;
    orientar(cam, centro, radio * 6 + 2, az, al);
    proyectarFrontal(cam, w * escala / 2, h * escala / 2, pan.x, pan.y);
    renderer.render(escena, cam);
    if (seguir) sesion.solicitarDibujo(dibujar);
  }

  controlarCamara(sesion, {
    iniciar() {
      animarIntro = false;
    },
    girar(dx, dy) {
      az -= dx * 0.008;
      al = Math.max(-1.2, Math.min(1.2, al + dy * 0.008));
      pedir();
    },
    desplazar(dx, dy) {
      const w = marco.clientWidth || 1;
      const h = marco.clientHeight || 1;
      const escala = escalaCaja(box, cam.up, w, h, az, al, 1.35) / zoom;
      pan.x -= dx * escala;
      pan.y += dy * escala;
      pedir();
    },
    pellizco(factor, _mx, _my, mdx, mdy) {
      const w = marco.clientWidth || 1;
      const h = marco.clientHeight || 1;
      const escala = escalaCaja(box, cam.up, w, h, az, al, 1.35) / zoom;
      zoom = Math.max(0.5, Math.min(6, zoom * factor));
      pan.x -= mdx * escala;
      pan.y += mdy * escala;
      pedir();
    },
    rueda(factor) {
      animarIntro = false;
      zoom = Math.max(0.5, Math.min(6, zoom * factor));
      pedir();
    },
    doble() {
      animarIntro = false;
      az = 0;
      al = 0.22;
      zoom = 1;
      pan.set(0, 0);
      pedir();
    },
    flecha(dx, dy) {
      animarIntro = false;
      az += dx * 0.14;
      al = Math.max(-1.2, Math.min(1.2, al - dy * 0.14));
      pedir();
    }
  });

  const observador = new ResizeObserver(pedir);
  observador.observe(marco);
  pedir();

  return {
    cerrar() {
      if (cerrado) return;
      cerrado = true;
      observador.disconnect();
      pieza.removeFromParent();
      liberarPieza(pieza);
      sesion.cerrarSesion();
    }
  };
}
