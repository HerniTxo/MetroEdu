import * as T from './vendor/three/three.module.min.js';
import { abrirSesion } from './motor/sesion.mjs';
import { ajustarResolucion, iluminarPieza, liberarPieza, orientar, proyectarFrontal } from './motor/grafica.mjs';
import { controlarCamara } from './motor/controles.mjs';
import { modelo as modeloCuadro } from './models/desbloqueo-puertas.js';

const ANGULO_TAPA = -115 * Math.PI / 180;
const ease = f => {
  const t = Math.max(0, Math.min(1, f));
  return t * t * (3 - 2 * t);
};

function crearEntornoInterior() {
  const grupo = new T.Group();
  const matPared = new T.MeshStandardMaterial({ color: 0xe7eaee, roughness: 0.72, metalness: 0.05 });
  const matHoja = new T.MeshStandardMaterial({ color: 0xe2e1da, roughness: 0.62, metalness: 0.08 });
  const matMarco = new T.MeshStandardMaterial({ color: 0x3b4956, roughness: 0.55, metalness: 0.25 });
  const matZocalo = new T.MeshStandardMaterial({ color: 0x374855, roughness: 0.75, metalness: 0.1 });
  const matSuelo = new T.MeshStandardMaterial({ color: 0x5f6870, roughness: 0.9, metalness: 0.02 });
  const matCristal = new T.MeshStandardMaterial({ color: 0x243445, roughness: 0.18, metalness: 0.35 });
  const matAcero = new T.MeshStandardMaterial({ color: 0xc2c8ce, roughness: 0.28, metalness: 0.78 });
  const matRojo = new T.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.4, metalness: 0.1 });

  const caja = (w, h, d, x, y, z, mat) => {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    grupo.add(m);
    return m;
  };

  // Z del plano de pared interior detrás del cuadro (fondo = 52 mm)
  const zPared = -0.052;
  const ySuelo = -1.35;
  const altoPared = 2.05;
  const yCentro = ySuelo + altoPared / 2;

  // Paneles laterales izquierdo (donde va el cuadro) y derecho
  caja(0.68, altoPared, 0.04, -0.08, yCentro, zPared - 0.02, matPared);
  caja(0.56, altoPared, 0.04, 1.84, yCentro, zPared - 0.02, matPared);

  // Capota superior y marco de puerta (centro x = 0.91)
  const xPuerta = 0.91;
  caja(1.30, 0.28, 0.08, xPuerta, ySuelo + altoPared - 0.14, zPared + 0.01, matPared);
  caja(1.30, 0.04, 0.05, xPuerta, ySuelo + 0.02, zPared, matMarco);

  // Hojas de puerta de viajeros (interior)
  const altoHoja = altoPared - 0.30;
  const yHoja = ySuelo + 0.04 + altoHoja / 2;
  caja(0.62, altoHoja, 0.03, xPuerta - 0.32, yHoja, zPared - 0.025, matHoja);
  caja(0.62, altoHoja, 0.03, xPuerta + 0.32, yHoja, zPared - 0.025, matHoja);
  // Junta central oscura
  caja(0.028, altoHoja, 0.034, xPuerta, yHoja, zPared - 0.024, matMarco);
  // Cristales de las hojas
  caja(0.42, 0.96, 0.036, xPuerta - 0.32, ySuelo + 1.12, zPared - 0.023, matCristal);
  caja(0.42, 0.96, 0.036, xPuerta + 0.32, ySuelo + 1.12, zPared - 0.023, matCristal);
  // Pulsador interior en la hoja
  caja(0.07, 0.11, 0.02, xPuerta - 0.13, ySuelo + 0.92, zPared - 0.002, matRojo);

  // Zócalos y suelo interior para situar el interior del tren
  caja(0.68, 0.12, 0.045, -0.08, ySuelo + 0.06, zPared - 0.015, matZocalo);
  caja(0.56, 0.12, 0.045, 1.84, ySuelo + 0.06, zPared - 0.015, matZocalo);
  caja(2.60, 0.04, 0.42, 0.85, ySuelo - 0.02, zPared + 0.18, matSuelo);

  // Asideros verticales interiores (referencia clara de salón de viajeros)
  const barraGeo = new T.CylinderGeometry(0.016, 0.016, 1.68, 12);
  for (const bx of [0.22, 1.60]) {
    const barra = new T.Mesh(barraGeo, matAcero);
    barra.position.set(bx, ySuelo + 0.96, zPared + 0.08);
    grupo.add(barra);
  }

  return grupo;
}

function crearFlechaGiro(T, { radio, grosor, anguloInicio, barrido }) {
  const grupo = new T.Group();
  const deg = a => a * Math.PI / 180;
  const sentido = barrido >= 0 ? 1 : -1;
  const lenRad = Math.abs(deg(barrido));
  const startRad = barrido >= 0 ? deg(anguloInicio) : deg(anguloInicio + barrido);
  const endRad = deg(anguloInicio + barrido);
  const largoPunta = grosor * 2.1;
  const anchoPunta = grosor * 2.6;

  // Borde/fondo oscuro sutil para alto contraste sobre acero gris y mando rojo
  const matFondo = new T.MeshBasicMaterial({
    color: 0x111827, transparent: true, opacity: 0.55,
    side: T.DoubleSide, depthTest: false, depthWrite: false
  });
  const matFlecha = new T.MeshBasicMaterial({
    color: 0xffb703, transparent: true, opacity: 1,
    side: T.DoubleSide, depthTest: false, depthWrite: false
  });

  const trim = Math.max(0.05, lenRad - (largoPunta * 0.45) / radio);
  const arcStart = barrido >= 0 ? startRad : startRad + (lenRad - trim);

  const geoArcoFondo = new T.RingGeometry(radio - grosor * 0.72, radio + grosor * 0.72, 28, 1, arcStart, trim);
  const geoArco = new T.RingGeometry(radio - grosor / 2, radio + grosor / 2, 28, 1, arcStart, trim);

  const shapePunta = new T.Shape();
  shapePunta.moveTo(largoPunta * 0.6, 0)
    .lineTo(-largoPunta * 0.45, anchoPunta / 2)
    .lineTo(-largoPunta * 0.45, -anchoPunta / 2)
    .closePath();
  const geoPunta = new T.ShapeGeometry(shapePunta);

  const shapePuntaFondo = new T.Shape();
  shapePuntaFondo.moveTo(largoPunta * 0.6 + 2.2, 0)
    .lineTo(-largoPunta * 0.45 - 2, anchoPunta / 2 + 2.2)
    .lineTo(-largoPunta * 0.45 - 2, -anchoPunta / 2 - 2.2)
    .closePath();
  const geoPuntaFondo = new T.ShapeGeometry(shapePuntaFondo);

  const arcoFondo = new T.Mesh(geoArcoFondo, matFondo);
  arcoFondo.renderOrder = 21;
  const arco = new T.Mesh(geoArco, matFlecha);
  arco.renderOrder = 22;

  const rotPunta = endRad + (sentido > 0 ? Math.PI / 2 : -Math.PI / 2);
  const px = Math.cos(endRad) * radio;
  const py = Math.sin(endRad) * radio;

  const puntaFondo = new T.Mesh(geoPuntaFondo, matFondo);
  puntaFondo.position.set(px, py, 0);
  puntaFondo.rotation.z = rotPunta;
  puntaFondo.renderOrder = 21;

  const punta = new T.Mesh(geoPunta, matFlecha);
  punta.position.set(px, py, 0);
  punta.rotation.z = rotPunta;
  punta.renderOrder = 22;

  grupo.add(arcoFondo, puntaFondo, arco, punta);
  grupo.visible = false;
  return {
    grupo,
    sentido,
    matFlecha,
    matFondo,
    liberar() {
      geoArcoFondo.dispose();
      geoArco.dispose();
      geoPunta.dispose();
      geoPuntaFondo.dispose();
      matFondo.dispose();
      matFlecha.dispose();
    }
  };
}

export function abrirCuadro3D({ marco, serie = '500', accion = 'desbloqueo', onPaso = () => {} }) {
  const es600 = String(serie) === '600';
  const sesion = abrirSesion(T);
  const { canvas, renderer } = sesion;
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label', 'Cuadro de desbloqueo en 3D');
  marco.replaceChildren(canvas);

  const escena = new T.Scene();
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.05, 50);
  iluminarPieza(T, escena);

  const entorno = crearEntornoInterior();
  escena.add(entorno);

  const esRearme = accion === 'rearme';
  const cuadro = modeloCuadro(T, {
    varianteDesbloqueo: es600 ? '600' : '500',
    tapaAbierta: false,
    palancaActiva: esRearme,
    bombinActivo: false
  });
  cuadro.scale.setScalar(0.001);
  escena.add(cuadro);

  const tapa = cuadro.getObjectByName('Tapa');
  const palanca = cuadro.getObjectByName('Palanca');
  const bombinSup = cuadro.getObjectByName('bombin-superior');
  const bombinPalanca = cuadro.getObjectByName('bombin-palanca-rotor');
  const bombinSupGrupo = cuadro.getObjectByName('Bombín superior');

  // Resaltado intenso (mismo estilo visual que en el localizador de puertas)
  const geoIntenso = new T.BoxGeometry(1, 1, 1);
  const geoBordeIntenso = new T.EdgesGeometry(geoIntenso);
  const matRelleno = new T.MeshBasicMaterial({
    color: 0xff5a00, transparent: true, opacity: 0.42, depthTest: false, depthWrite: false
  });
  const matBorde = new T.LineBasicMaterial({
    color: 0xffd500, transparent: true, opacity: 1, depthTest: false, depthWrite: false
  });
  const resalte = new T.Group();
  const relleno = new T.Mesh(geoIntenso, matRelleno);
  relleno.renderOrder = 20;
  const borde = new T.LineSegments(geoBordeIntenso, matBorde);
  borde.renderOrder = 21;
  resalte.add(relleno, borde);
  resalte.visible = false;
  escena.add(resalte);

  const boxTmp = new T.Box3();
  const centroTmp = new T.Vector3();
  const tamTmp = new T.Vector3();
  const zeroPan = new T.Vector2(0, 0);
  const escMatTmp = new T.Matrix4();
  const escDirTmp = new T.Vector3();
  const escZeroTmp = new T.Vector3();
  const escBoxTmp = new T.Box3();
  const escSizeTmp = new T.Vector3();
  const PULSO_FIN_MS = 3500;

  // Determinar mando objetivo, flecha curva de giro y texto según serie y maniobra
  let textoMando = '';
  let aplicarMando = () => {};
  let flechaCfg;

  if (accion === 'condena' && !es600 && bombinSup) {
    textoMando = '2. Condena eléctrica: girar bombín superior 90° horario';
    aplicarMando = k => { bombinSup.rotation.z = -Math.PI / 2 * k; };
    flechaCfg = { pos: [-26, 14, -6], radio: 38, grosor: 6.5, anguloInicio: 130, barrido: -105 };
  } else if (esRearme && !es600 && bombinPalanca) {
    textoMando = '2. Girar bombín central (llave T) 90° antihorario';
    aplicarMando = k => { palanca.rotation.z = -Math.PI / 2 * (1 - k); };
    flechaCfg = { pos: [-26, -56, 2], radio: 46, grosor: 7.5, anguloInicio: -95, barrido: 95 };
  } else if (esRearme && es600) {
    textoMando = '2. Girar mando rojo 90° antihorario';
    aplicarMando = k => { palanca.rotation.z = -Math.PI / 2 * (1 - k); };
    flechaCfg = { pos: [0, -28, -2], radio: 56, grosor: 8, anguloInicio: 25, barrido: 105 };
  } else if (es600) {
    textoMando = '2. Girar mando rojo 90° horario';
    aplicarMando = k => { palanca.rotation.z = -Math.PI / 2 * k; };
    flechaCfg = { pos: [0, -28, -2], radio: 56, grosor: 8, anguloInicio: 130, barrido: -105 };
  } else {
    textoMando = '2. Girar palanca roja 90° horario';
    aplicarMando = k => { palanca.rotation.z = -Math.PI / 2 * k; };
    flechaCfg = { pos: [-26, -56, -4], radio: 72, grosor: 8, anguloInicio: 5, barrido: -95 };
  }

  const flechaGiro = crearFlechaGiro(T, flechaCfg);
  flechaGiro.grupo.position.set(...flechaCfg.pos);
  cuadro.add(flechaGiro.grupo);

  let objetivoResalte = cuadro;
  let padResalte = 0.02;

  function actualizarResalte() {
    if (!objetivoResalte) {
      if (resalte.visible) resalte.visible = false;
      return;
    }
    cuadro.updateMatrixWorld(true);
    boxTmp.setFromObject(objetivoResalte);
    if (boxTmp.isEmpty()) { resalte.visible = false; return; }
    boxTmp.getCenter(centroTmp);
    boxTmp.getSize(tamTmp);
    resalte.position.copy(centroTmp);
    resalte.scale.set(
      Math.max(tamTmp.x + padResalte, 0.045),
      Math.max(tamTmp.y + padResalte, 0.045),
      Math.max(tamTmp.z + padResalte, 0.032)
    );
    resalte.visible = true;
  }

  // Encuadres: vista interior de puerta y vista cercana del cuadro
  const entornoBox = new T.Box3(new T.Vector3(-0.44, -1.36, -0.09), new T.Vector3(2.12, 0.72, 0.14));
  const cuadroBox = new T.Box3(new T.Vector3(-0.22, -0.24, -0.06), new T.Vector3(0.22, 0.24, 0.06));
  const centroEntorno = entornoBox.getCenter(new T.Vector3());
  const centroCuadro = new T.Vector3(0, 0, 0);

  const angEntorno = { azimut: -0.18, altura: 0.06 };
  const angCuadro = { azimut: 0.22, altura: 0.06 };

  function escalaEncuadre(box, az, al, margen = 1.18) {
    const w = marco.clientWidth || 1;
    const h = marco.clientHeight || 1;
    escDirTmp.setFromSphericalCoords(1, Math.PI / 2 - al, az);
    escMatTmp.lookAt(escDirTmp, escZeroTmp, cam.up).invert();
    escBoxTmp.copy(box).applyMatrix4(escMatTmp).getSize(escSizeTmp);
    return Math.max(escSizeTmp.x / w, escSizeTmp.y / h, 0.05 / w) * margen;
  }

  let centro = centroEntorno.clone();
  let azimut = angEntorno.azimut;
  let altura = angEntorno.altura;
  let escalaBase = null;
  let zoom = 1;
  const pan = new T.Vector2();
  let camManual = false;
  let camAnim = null;

  // Fases:
  // 'calentar' -> 'contexto' -> 'zoom' -> 'tapa' -> 'pausaMando' -> 'mando' -> 'fin'
  let fase = 'calentar';
  let faseInicio = null;
  let tapaAbiertaCompletada = false;
  let ultimoTexto = '';
  let cerrado = false;

  const avisarPaso = txt => {
    if (txt !== ultimoTexto) {
      ultimoTexto = txt;
      onPaso(txt);
    }
  };

  function irACamaraCuadro(t, dur = 600) {
    const esFinal = escalaEncuadre(cuadroBox, angCuadro.azimut, angCuadro.altura, 1.24);
    camAnim = {
      inicio: t,
      dur,
      centro0: centro.clone(),
      centro1: centroCuadro.clone(),
      az0: azimut, az1: angCuadro.azimut,
      al0: altura, al1: angCuadro.altura,
      es0: escalaBase ?? escalaEncuadre(entornoBox, angEntorno.azimut, angEntorno.altura, 1.12),
      es1: esFinal,
      zoom0: zoom,
      pan0: pan.clone()
    };
  }

  function avanzarSecuencia(t) {
    if (fase === 'calentar') {
      avisarPaso('Interior · Cuadro de desbloqueo');
      objetivoResalte = cuadro;
      padResalte = 0.03;
      fase = 'contexto';
      faseInicio = null;
      return;
    }
    if (faseInicio == null) faseInicio = t;
    const dt = t - faseInicio;

    if (fase === 'contexto') {
      if (dt >= 950) {
        fase = 'zoom';
        faseInicio = t;
        if (!camManual) irACamaraCuadro(t, 900);
      }
    } else if (fase === 'zoom') {
      if (dt >= 900) {
        entorno.visible = false;
        fase = 'tapa';
        faseInicio = t;
        avisarPaso('1. Abrir la tapa');
        objetivoResalte = null;
        flechaGiro.grupo.visible = false;
      }
    } else if (fase === 'tapa') {
      const k = ease(dt / 750);
      tapa.rotation.y = ANGULO_TAPA * k;
      if (dt >= 750) {
        tapa.rotation.y = ANGULO_TAPA;
        tapaAbiertaCompletada = true;
        fase = 'pausaMando';
        faseInicio = t;
        avisarPaso(textoMando);
        objetivoResalte = null;
        flechaGiro.grupo.visible = true;
      }
    } else if (fase === 'pausaMando') {
      if (dt >= 350) {
        fase = 'mando';
        faseInicio = t;
      }
    } else if (fase === 'mando') {
      const k = ease(dt / 1000);
      aplicarMando(k);
      if (dt >= 1000) {
        aplicarMando(1);
        fase = 'fin';
        faseInicio = t;
      }
    }
  }

  function dibujar(t) {
    if (cerrado) return;
    const w = marco.clientWidth;
    const h = marco.clientHeight;
    if (!w || !h) return;
    ajustarResolucion(renderer, w, h);

    if (escalaBase == null) {
      escalaBase = escalaEncuadre(entornoBox, angEntorno.azimut, angEntorno.altura, 1.12);
    }

    avanzarSecuencia(t);

    if (camAnim && !camManual) {
      const k = ease((t - camAnim.inicio) / camAnim.dur);
      centro.copy(camAnim.centro0).lerp(camAnim.centro1, k);
      azimut = T.MathUtils.lerp(camAnim.az0, camAnim.az1, k);
      altura = T.MathUtils.lerp(camAnim.al0, camAnim.al1, k);
      escalaBase = T.MathUtils.lerp(camAnim.es0, camAnim.es1, k);
      zoom = T.MathUtils.lerp(camAnim.zoom0, 1, k);
      pan.copy(camAnim.pan0).lerp(zeroPan, k);
      if (t - camAnim.inicio >= camAnim.dur) camAnim = null;
    }

    orientar(cam, centro, 12, azimut, altura);
    const escala = escalaBase / zoom;
    proyectarFrontal(cam, w * escala / 2, h * escala / 2, pan.x, pan.y);

    const enReposo = fase === 'fin' && !camAnim && faseInicio != null && (t - faseInicio) >= PULSO_FIN_MS;

    actualizarResalte();
    if (resalte.visible) {
      matRelleno.opacity = enReposo ? 0.42 : 0.28 + 0.22 * (0.5 + 0.5 * Math.sin(t * 0.0055));
    }
    if (flechaGiro.grupo.visible) {
      if (enReposo) {
        flechaGiro.matFlecha.opacity = 1;
        flechaGiro.matFondo.opacity = 0.52;
        flechaGiro.grupo.rotation.z = 0;
      } else {
        const pulso = 0.5 + 0.5 * Math.sin(t * 0.0055);
        flechaGiro.matFlecha.opacity = 0.72 + 0.28 * pulso;
        flechaGiro.matFondo.opacity = 0.36 + 0.22 * pulso;
        flechaGiro.grupo.rotation.z = flechaGiro.sentido * 0.08 * (0.5 - 0.5 * Math.cos(t * 0.005));
      }
    }

    renderer.render(escena, cam);
    if (!enReposo) sesion.solicitarDibujo(dibujar);
  }

  const pedir = () => { if (!cerrado) sesion.solicitarDibujo(dibujar); };

  controlarCamara(sesion, {
    iniciar() {
      camManual = true;
      camAnim = null;
    },
    girar(dx, dy) {
      azimut -= dx * 0.008;
      altura = Math.max(-1.2, Math.min(1.2, altura + dy * 0.008));
      pedir();
    },
    desplazar(dx, dy) {
      const escala = (escalaBase || 0.001) / zoom;
      pan.x -= dx * escala;
      pan.y += dy * escala;
      pedir();
    },
    pellizco(factor, _mx, _my, mdx, mdy) {
      const escala = (escalaBase || 0.001) / zoom;
      zoom = Math.max(0.4, Math.min(8, zoom * factor));
      pan.x -= mdx * escala;
      pan.y += mdy * escala;
      pedir();
    },
    rueda(factor) {
      camManual = true;
      camAnim = null;
      zoom = Math.max(0.4, Math.min(8, zoom * factor));
      pedir();
    },
    doble() {
      camManual = false;
      irACamaraCuadro(performance.now(), 500);
      pedir();
    },
    flecha(dx, dy) {
      camManual = true;
      camAnim = null;
      azimut += dx * 0.14;
      altura = Math.max(-1.2, Math.min(1.2, altura - dy * 0.14));
      pedir();
    }
  });

  const observador = new ResizeObserver(pedir);
  observador.observe(marco);
  pedir();

  return {
    repetir() {
      if (cerrado) return;
      camManual = false;
      const t = performance.now();
      // Siempre mantiene el encuadre del panel y no repite la escena de la puerta ni cierra la tapa
      irACamaraCuadro(t, 500);
      aplicarMando(0);
      entorno.visible = false;
      if (tapaAbiertaCompletada) {
        tapa.rotation.y = ANGULO_TAPA;
        fase = 'pausaMando';
        faseInicio = t;
        avisarPaso(textoMando);
        objetivoResalte = null;
        flechaGiro.grupo.visible = true;
      } else {
        fase = 'tapa';
        faseInicio = t;
        avisarPaso('1. Abrir la tapa');
        objetivoResalte = null;
        flechaGiro.grupo.visible = false;
      }
      pedir();
    },
    cerrar() {
      if (cerrado) return;
      cerrado = true;
      observador.disconnect();
      flechaGiro.liberar();
      geoIntenso.dispose();
      geoBordeIntenso.dispose();
      matRelleno.dispose();
      matBorde.dispose();
      liberarPieza(cuadro);
      liberarPieza(entorno);
      sesion.cerrarSesion();
    }
  };
}
