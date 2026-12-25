import {dibujarCaraPiloto, dibujarCaraZumbador, ESTADOS_PILOTO} from './piloto.js';

const VERDE = '#38a947';
const AMBAR = '#e6ac21';
const ROJO = '#df3a32';
const NARANJA = '#f16e27';
const AZUL = '#48b5e0';
const AMARILLO = '#edcd22';

export const bloquesPilotos = [
  {
    id: 'izquierda',
    nombre: 'Bloque izquierdo',
    items: [
      {id: 'ato', nombre: 'ATO', tipo: 'pulsador', texto: ['ATO'], color: VERDE},
      {id: 'atp', nombre: 'ATP', tipo: 'pulsador', texto: ['ATP'], color: AMBAR},
      {id: 'manual', nombre: 'MANUAL', tipo: 'pulsador', texto: ['MANUAL'], color: NARANJA, conTapa: true},
      {id: 'confirmar', nombre: 'CONFIRMAR', tipo: 'pulsador', texto: ['CONFIRMAR'], color: ROJO},
      {id: 'zumbador-1', nombre: 'Avisador acústico 1', tipo: 'zumbador', ondas: false},
      {id: 'zumbador-2', nombre: 'Avisador acústico 2', tipo: 'zumbador', ondas: true},
      {id: 'lento', nombre: 'LENTO', tipo: 'piloto', texto: ['LENTO'], color: AZUL},
      {id: 'normal', nombre: 'NORMAL', tipo: 'piloto', texto: ['NORMAL'], color: VERDE},
      {id: 'rapido', nombre: 'RÁPIDO', tipo: 'piloto', texto: ['RÁPIDO'], color: AMBAR},
    ],
  },
  {
    id: 'centro',
    nombre: 'Bloque central',
    items: [
      {id: 'especial', nombre: 'ESPECIAL', tipo: 'piloto', texto: ['ESPECIAL'], color: ROJO},
      {id: 'coche-sin-fren-serv', nombre: 'COCHE SIN FREN. SERV.', tipo: 'piloto', texto: ['COCHE SIN', 'FREN. SERV.'], color: AMBAR},
      {id: 'velocidad-prefijada', nombre: 'VELOCIDAD PREFIJADA', tipo: 'piloto', texto: ['VELOCIDAD', 'PREFIJADA'], color: AMBAR},
      {id: 'aceler-reducida', nombre: 'ACELER. REDUCIDA', tipo: 'piloto', texto: ['ACELER.', 'REDUCIDA'], color: AMBAR},
      {id: 'maniobra', nombre: 'MANIOBRA', tipo: 'piloto', texto: ['MANIOBRA'], color: AMBAR},
      {id: 'acoplam', nombre: 'ACOPLAM.', tipo: 'piloto', texto: ['ACOPLAM.'], color: AMBAR},
      {id: 'coche-sin-servicio', nombre: 'COCHE SIN SERVICIO', tipo: 'piloto', texto: ['COCHE SIN', 'SERVICIO'], color: AMBAR},
      {id: 'bogie-seccion', nombre: 'BOGIE SECCION.', tipo: 'piloto', texto: ['BOGIE', 'SECCION.'], color: AMBAR},
    ],
  },
  {
    id: 'derecha',
    nombre: 'Bloque derecho',
    items: [
      {id: 'freno-mano', nombre: 'FRENO MANO', tipo: 'piloto', texto: ['FRENO', 'MANO'], color: VERDE},
      {id: 'hombre-muerto', nombre: 'HOMBRE MUERTO', tipo: 'piloto', texto: ['HOMBRE', 'MUERTO'], color: ROJO},
      {id: 'puertas', nombre: 'PUERTAS', tipo: 'piloto', texto: ['PUERTAS'], color: VERDE},
      {id: 'minusvalido', nombre: 'MINUSVÁLIDO', tipo: 'piloto', texto: ['MINUSVÁLIDO'], color: AMBAR},
      {id: 'disyuntor-abierto', nombre: 'DISYUNTOR ABIERTO', tipo: 'piloto', texto: ['DISYUNTOR', 'ABIERTO'], color: ROJO},
      {id: 'convert-abierto', nombre: 'CONVERT. ABIERTO', tipo: 'piloto', texto: ['CONVERT.', 'ABIERTO'], color: ROJO},
      {id: 'traccion-socorro', nombre: 'TRACCIÓN SOCORRO', tipo: 'piloto', texto: ['TRACCIÓN', 'SOCORRO'], color: AMBAR},
      {id: 'sobre-velocidad', nombre: 'SOBRE VELOCIDAD', tipo: 'piloto', texto: ['SOBRE', 'VELOCIDAD'], color: ROJO},
      {id: 'prueba-lamparas', nombre: 'Prueba de lámparas', tipo: 'pulsador', texto: [], color: AMARILLO, esPruebaLamparas: true},
    ],
  },
];

export const pilotosLinea = bloquesPilotos.flatMap(bloque =>
  bloque.items.map((item, indice) => ({...item, bloque: bloque.id, indice}))
);

const ANCHO_BLOQUE = 377;
const ALTO_BLOQUE = 73;
const FONDO_BLOQUE = 71;
const RADIO_BLOQUE = 10;
const ANCHO_FRANJA = 357;
const ANCHO_HUECO = 32;
const ALTO_HUECO = 24;
const PX_POR_MM = 8;

const centroSlot = (j, total) => ANCHO_FRANJA * ((j + 0.5) / total - 0.5);

function distribucion(composicion) {
  if (composicion === 'horizontal') {
    return bloquesPilotos.map((bloque, i) => ({bloque, x: -385 + i * 385, y: 0}));
  }
  const unico = bloquesPilotos.find(b => b.id === composicion);
  if (unico) return [{bloque: unico, x: 0, y: 0}];
  // Por defecto: apilada en vertical para lectura óptima en catálogo.
  return bloquesPilotos.map((bloque, i) => ({bloque, x: 0, y: (1 - i) * 88}));
}

function crearCarcasaGeo(T) {
  const a = ANCHO_BLOQUE / 2 - RADIO_BLOQUE;
  const b = ALTO_BLOQUE / 2 - RADIO_BLOQUE;
  const forma = new T.Shape()
    .moveTo(-a, -b).lineTo(a, -b).lineTo(a, b).lineTo(-a, b).closePath();
  const geo = new T.ExtrudeGeometry(forma, {
    depth: FONDO_BLOQUE - 2 * RADIO_BLOQUE,
    bevelEnabled: true,
    bevelThickness: RADIO_BLOQUE,
    bevelSize: RADIO_BLOQUE,
    bevelSegments: 1,
    curveSegments: 4,
  });
  geo.translate(0, 0, RADIO_BLOQUE - FONDO_BLOQUE);
  return geo;
}

export function modelo(T, ficha = {}) {
  const composicion = ficha.composicion ?? 'apilada';
  const layout = distribucion(composicion);
  const raiz = new T.Group();
  raiz.name = 'linea-pilotos-pupitre';

  const matCarcasa = new T.MeshStandardMaterial({color: 0x202126, roughness: 0.68});
  const matMarco = new T.MeshStandardMaterial({color: 0x0e1013, roughness: 0.45});
  const matCuerpoInst = new T.MeshStandardMaterial({color: 0xffffff, roughness: 0.42});
  const matCristal = new T.MeshPhongMaterial({
    color: 0xe1f4ff, transparent: true, opacity: 0.22, depthWrite: false, shininess: 85,
  });
  const matBordeCristal = new T.LineBasicMaterial({color: 0xffffff, transparent: true, opacity: 0.68});

  const geoCarcasa = crearCarcasaGeo(T);
  const geoMarco = new T.BoxGeometry(36, 28, 4);
  const geoCuerpo = new T.BoxGeometry(ANCHO_HUECO, ALTO_HUECO, 3);
  const geoTapaPulsador = new T.BoxGeometry(ANCHO_HUECO, ALTO_HUECO, 5);
  const geoCaraPulsador = new T.PlaneGeometry(ANCHO_HUECO, ALTO_HUECO);

  const totalHuecos = layout.reduce((acc, l) => acc + l.bloque.items.length, 0);
  const marcosInst = new T.InstancedMesh(geoMarco, matMarco, totalHuecos);
  marcosInst.name = 'Marcos de pilotos';
  raiz.add(marcosInst);

  const cuerposMeta = [];
  for (const {bloque, x, y} of layout) {
    bloque.items.forEach((item, j) => {
      if (item.tipo !== 'pulsador') {
        cuerposMeta.push({item, bloque: bloque.id, j, total: bloque.items.length, x, y});
      }
    });
  }
  const cuerposInst = cuerposMeta.length
    ? new T.InstancedMesh(geoCuerpo, matCuerpoInst, cuerposMeta.length)
    : null;
  if (cuerposInst) {
    cuerposInst.name = 'Cuerpos de pilotos';
    raiz.add(cuerposInst);
  }

  const matriz = new T.Matrix4();
  const colorTmp = new T.Color();
  const colorBlanco = new T.Color(0xffffff);
  const colorNegro = new T.Color(0x000000);
  let idxMarco = 0;

  // Registros para repintado incremental y resolución de impactos.
  const registroPilotos = new Map();
  const bloquesCanvas = new Map();
  let tapaManualPivot = null;

  for (const {bloque, x, y} of layout) {
    const carcasa = new T.Mesh(geoCarcasa, matCarcasa);
    carcasa.name = bloque.nombre;
    carcasa.position.set(x, y, 0);
    raiz.add(carcasa);

    const canvas = document.createElement('canvas');
    canvas.width = ANCHO_FRANJA * PX_POR_MM;
    canvas.height = ALTO_HUECO * PX_POR_MM;
    const ctx = canvas.getContext('2d');
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;

    const matPlano = new T.MeshBasicMaterial({map, transparent: true, alphaTest: 0.05});
    const plano = new T.Mesh(new T.PlaneGeometry(ANCHO_FRANJA, ALTO_HUECO), matPlano);
    plano.name = 'Frontal ' + bloque.nombre;
    plano.position.set(x, y, 6.6);
    plano.userData.bloquePilotos = bloque.id;
    raiz.add(plano);

    bloquesCanvas.set(bloque.id, {bloque, ctx, map});

    bloque.items.forEach((item, j) => {
      const lx = centroSlot(j, bloque.items.length);
      matriz.makeTranslation(x + lx, y, 2);
      marcosInst.setMatrixAt(idxMarco++, matriz);

      if (item.tipo === 'zumbador') {
        const px = Math.round((lx + ANCHO_FRANJA / 2 - ANCHO_HUECO / 2) * PX_POR_MM);
        dibujarCaraZumbador(ctx, px, 0, ANCHO_HUECO * PX_POR_MM, ALTO_HUECO * PX_POR_MM, {ondas: item.ondas});
        map.needsUpdate = true;
        return;
      }

      if (item.tipo === 'piloto') {
        const slotPx = Math.round((lx + ANCHO_FRANJA / 2 - ANCHO_HUECO / 2) * PX_POR_MM);
        registroPilotos.set(item.id, {
          item,
          bloque: bloque.id,
          ctx,
          map,
          px: slotPx,
          pw: ANCHO_HUECO * PX_POR_MM,
          ph: ALTO_HUECO * PX_POR_MM,
          encendidoActual: null,
        });
        return;
      }

      // Pulsador luminoso 3D independiente.
      const soporte = new T.Group();
      soporte.name = item.id;
      soporte.position.set(x + lx, y, 0);
      soporte.userData.pilotoId = item.id;

      const accion = new T.Group();
      accion.name = item.esPruebaLamparas ? 'accion-prueba-lamparas' : 'accion-' + item.id;
      accion.userData.pilotoId = item.id;

      const matCap = new T.MeshStandardMaterial({
        color: item.color,
        emissive: item.color,
        emissiveIntensity: 0,
        roughness: 0.36,
      });
      const cap = new T.Mesh(geoTapaPulsador, matCap);
      cap.position.z = 6.5;
      cap.userData.pilotoId = item.id;
      accion.add(cap);

      const cBtn = document.createElement('canvas');
      cBtn.width = ANCHO_HUECO * PX_POR_MM;
      cBtn.height = ALTO_HUECO * PX_POR_MM;
      const ctxBtn = cBtn.getContext('2d');
      const mapBtn = new T.CanvasTexture(cBtn);
      mapBtn.colorSpace = T.SRGBColorSpace;
      mapBtn.anisotropy = 4;

      const faceBtn = new T.Mesh(geoCaraPulsador, new T.MeshBasicMaterial({map: mapBtn}));
      faceBtn.position.z = 9.05;
      faceBtn.userData.pilotoId = item.id;
      accion.add(faceBtn);

      soporte.add(accion);

      if (item.conTapa) {
        const geoOrejeta = new T.BoxGeometry(4, 5, 11);
        for (const sx of [-1, 1]) {
          const lug = new T.Mesh(geoOrejeta, matMarco);
          lug.position.set(sx * 17.5, 14.5, 5.5);
          soporte.add(lug);
        }
        const pivot = new T.Group();
        pivot.name = 'metacrilato';
        pivot.position.set(0, 15.2, 11.2);
        pivot.rotation.x = ficha.tapaManual === 'abierta' ? -1.89 : 0;
        pivot.userData.tapaManual = true;

        const pin = new T.Mesh(new T.CylinderGeometry(0.9, 0.9, 39, 12), matMarco);
        pin.rotation.z = Math.PI / 2;
        pin.userData.tapaManual = true;
        pivot.add(pin);

        const geoCristal = new T.BoxGeometry(37, 29, 1.2);
        const cristal = new T.Mesh(geoCristal, matCristal);
        cristal.position.set(0, -15.2, 0.8);
        cristal.userData.tapaManual = true;
        cristal.add(new T.LineSegments(new T.EdgesGeometry(geoCristal), matBordeCristal));
        pivot.add(cristal);

        soporte.add(pivot);
        tapaManualPivot = pivot;
      }

      raiz.add(soporte);
      registroPilotos.set(item.id, {
        item,
        bloque: bloque.id,
        accion,
        matCap,
        ctx: ctxBtn,
        map: mapBtn,
        px: 0,
        pw: cBtn.width,
        ph: cBtn.height,
        encendidoActual: null,
        pulsadoActual: null,
      });
    });
  }

  marcosInst.instanceMatrix.needsUpdate = true;

  // Asignar transformaciones e instancia inicial de los cuerpos fijos.
  const idxCuerpoPorId = new Map();
  if (cuerposInst) {
    cuerposMeta.forEach(({item, x, y, j, total}, idx) => {
      const lx = centroSlot(j, total);
      matriz.makeTranslation(x + lx, y, 5);
      cuerposInst.setMatrixAt(idx, matriz);
      if (item.tipo === 'zumbador') {
        colorTmp.set(0x373a3d);
        cuerposInst.setColorAt(idx, colorTmp);
      } else {
        idxCuerpoPorId.set(item.id, idx);
        colorTmp.set(item.color).lerp(colorNegro, 0.28);
        cuerposInst.setColorAt(idx, colorTmp);
      }
    });
    cuerposInst.instanceMatrix.needsUpdate = true;
    if (cuerposInst.instanceColor) cuerposInst.instanceColor.needsUpdate = true;
  }

  let estadoActual = {
    estados: {...(ficha.estados ?? {})},
    tapaManual: ficha.tapaManual ?? 'cerrada',
    pruebaLamparas: Boolean(ficha.pruebaLamparas),
  };

  function pintarPiloto(entry, encendido, pulsado = false) {
    let cambioCuerpo = false;
    if (entry.encendidoActual !== encendido) {
      entry.encendidoActual = encendido;
      dibujarCaraPiloto(entry.ctx, entry.px, 0, entry.pw, entry.ph, {
        color: entry.item.color,
        texto: entry.item.texto,
        encendido,
        fuente: 'Arial, sans-serif',
        peso: '700',
      });
      entry.map.needsUpdate = true;
      if (entry.matCap) {
        entry.matCap.emissiveIntensity = encendido ? 0.65 : 0;
      } else if (cuerposInst && idxCuerpoPorId.has(entry.item.id)) {
        colorTmp.set(entry.item.color);
        if (encendido) colorTmp.lerp(colorBlanco, 0.35);
        else colorTmp.lerp(colorNegro, 0.28);
        cuerposInst.setColorAt(idxCuerpoPorId.get(entry.item.id), colorTmp);
        cambioCuerpo = true;
      }
    }
    if (entry.accion && entry.pulsadoActual !== pulsado) {
      entry.pulsadoActual = pulsado;
      entry.accion.position.z = pulsado ? -2 : 0;
    }
    return cambioCuerpo;
  }

  function actualizar(datos = {}, fase = true) {
    estadoActual = {
      estados: {...(datos.estados ?? {})},
      tapaManual: datos.tapaManual ?? estadoActual.tapaManual ?? 'cerrada',
      pruebaLamparas: Boolean(datos.pruebaLamparas),
    };
    const prueba = estadoActual.pruebaLamparas;
    let actualizarInstancias = false;

    for (const [id, entry] of registroPilotos) {
      const estado = ESTADOS_PILOTO.includes(estadoActual.estados[id])
        ? estadoActual.estados[id]
        : 'apagado';
      const encendido = prueba ? true : estado === 'encendido' || (estado === 'parpadeo' && Boolean(fase));
      const pulsado = Boolean(entry.item.esPruebaLamparas && prueba);
      if (pintarPiloto(entry, encendido, pulsado)) actualizarInstancias = true;
    }

    if (actualizarInstancias && cuerposInst?.instanceColor) {
      cuerposInst.instanceColor.needsUpdate = true;
    }
    if (tapaManualPivot && !datos.omitirTapa) {
      tapaManualPivot.rotation.x = estadoActual.tapaManual === 'abierta' ? -1.89 : 0;
    }
  }

  function aplicarParpadeo(fase) {
    if (estadoActual.pruebaLamparas) return;
    let actualizarInstancias = false;
    for (const [id, entry] of registroPilotos) {
      if (estadoActual.estados[id] === 'parpadeo') {
        if (pintarPiloto(entry, Boolean(fase), false)) actualizarInstancias = true;
      }
    }
    if (actualizarInstancias && cuerposInst?.instanceColor) {
      cuerposInst.instanceColor.needsUpdate = true;
    }
  }

  function hayParpadeo() {
    if (estadoActual.pruebaLamparas) return false;
    for (const id of registroPilotos.keys()) {
      if (estadoActual.estados[id] === 'parpadeo') return true;
    }
    return false;
  }

  function identificarImpacto(hit) {
    if (!hit?.object) return null;
    let nodo = hit.object;
    while (nodo) {
      if (nodo.userData.tapaManual) {
        return {tipo: 'tapa-manual', id: 'manual', bloque: 'izquierda'};
      }
      if (nodo.userData.pilotoId) {
        const entry = registroPilotos.get(nodo.userData.pilotoId);
        if (!entry) return null;
        return {
          tipo: entry.item.esPruebaLamparas ? 'prueba-lamparas' : entry.item.tipo,
          id: entry.item.id,
          bloque: entry.bloque,
        };
      }
      nodo = nodo.parent;
    }
    if (hit.object.userData.bloquePilotos && hit.uv) {
      const info = bloquesCanvas.get(hit.object.userData.bloquePilotos);
      if (info) {
        const n = info.bloque.items.length;
        const j = Math.max(0, Math.min(n - 1, Math.floor(hit.uv.x * n)));
        const item = info.bloque.items[j];
        return {tipo: item.esPruebaLamparas ? 'prueba-lamparas' : item.tipo, id: item.id, bloque: info.bloque.id};
      }
    }
    if (cuerposInst && hit.object === cuerposInst && hit.instanceId !== undefined) {
      const meta = cuerposMeta[hit.instanceId];
      if (meta) return {tipo: meta.item.tipo, id: meta.item.id, bloque: meta.bloque};
    }
    return null;
  }

  raiz.userData = {
    composicion,
    actualizar,
    aplicarParpadeo,
    hayParpadeo,
    identificarImpacto,
    tapaManual: tapaManualPivot,
  };
  actualizar(estadoActual, true);
  return raiz;
}
