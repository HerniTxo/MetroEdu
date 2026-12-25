import * as T from './vendor/three/three.module.min.js';
import { abrirSesion } from './motor/sesion.mjs';
import { ajustarResolucion, iluminarPieza, orientar, proyectarFrontal } from './motor/grafica.mjs';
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
  }
};

const ease = f => {
  const t = Math.max(0, Math.min(1, f));
  return t * t * (3 - 2 * t);
};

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

  const zona = pupitre.getObjectByName(cfg.zona);
  const centroLocal = new T.Vector3(...cfg.local);
  const centroDetalle = zona ? zona.localToWorld(centroLocal.clone()) : centroLocal.clone();

  // Resaltado intenso (mismo lenguaje visual que en puertas y cuadro)
  const geoBox = new T.BoxGeometry(...cfg.tam);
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
  resalte.position.copy(centroLocal);
  if (zona) zona.add(resalte);
  else escena.add(resalte);

  const boxGeneral = new T.Box3(new T.Vector3(-1240, 420, -420), new T.Vector3(1240, 920, 320));
  const centroGeneral = boxGeneral.getCenter(new T.Vector3());
  const angGeneral = { azimut: 0.08, altura: 0.34 };

  function escalaParaCaja(box, az, al, margen = 1.12) {
    const w = marco.clientWidth || 1;
    const h = marco.clientHeight || 1;
    const mat = new T.Matrix4().lookAt(
      new T.Vector3().setFromSphericalCoords(1, Math.PI / 2 - al, az),
      new T.Vector3(), cam.up
    );
    const tam = box.clone().applyMatrix4(mat.invert()).getSize(new T.Vector3());
    return Math.max(tam.x / w, tam.y / h) * margen;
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

    const escalaGeneral = escalaParaCaja(boxGeneral, angGeneral.azimut, angGeneral.altura, 1.12);
    const escalaDetalle = Math.max(cfg.zoomAncho / w, (cfg.zoomAncho * 0.45) / h);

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
      }
    }

    orientar(cam, centro, 3600, azimut, altura);
    proyectarFrontal(cam, w * escala / 2, h * escala / 2, 0, 0);
    matRelleno.opacity = 0.24 + 0.24 * (0.5 + 0.5 * Math.sin(t * 0.006));
    renderer.render(escena, cam);
    sesion.solicitarDibujo(dibujar);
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
