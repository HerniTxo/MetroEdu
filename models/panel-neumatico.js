import {modelo as llaveDePaso} from './llave-de-paso.js';

export const medidasPanelNeumatico = {ancho: 880, alto: 555};

// Referencias 01–26 de la lámina frontal. Coordenadas relativas al dibujo.
export const componentes = [
  {nombre: 'Válvula de carga variable', x: 280, y: 173, perfil: 'variable'},
  {nombre: 'Electroválvula de urgencia', x: 379, y: 170, caja: [78, 95, 55], bobina: true},
  {nombre: 'Electroválvula de areneros', x: 469, y: 170, caja: [78, 95, 55], bobina: true},
  {nombre: 'Convertidor electroneumático (EPC)', x: 620, y: 165, caja: [190, 215, 65]},
  {nombre: 'Electroválvula de anulación EPC', x: 769, y: 170, caja: [78, 95, 55], bobina: true},
  {nombre: 'Electroválvula de areneros', x: 859, y: 170, caja: [78, 95, 55], bobina: true},
  {nombre: 'Reductor de estacionamiento', x: 992.5, y: 188, perfil: 'reductor'},
  {nombre: 'Electroválvula de estacionamiento', x: 1000, y: 405, caja: [80, 95, 55], bobina: true},
  {nombre: 'Presostato de estacionamiento', x: 882, y: 340, presostato: 64},
  {nombre: 'Llave de estacionamiento', mando: 'Estacionamiento', x: 802.5, y: 380, color: '#16864b'},
  {nombre: 'Llave de areneros', mando: 'Areneros', x: 442.5, y: 380, color: '#24292d'},
  {nombre: 'Presostato de seguridad', x: 442.5, y: 445, presostato: 65},
  {nombre: 'Llave de balonas', mando: 'Balonas', x: 582.5, y: 530, color: '#24292d'},
  {nombre: 'Presostato de seguridad', x: 802.5, y: 445, presostato: 65},
  {nombre: 'Llave de bogie 1', mando: 'Bogie 1', x: 962.5, y: 610, color: '#d52e32'},
  {nombre: 'Válvula relé bogie 1', x: 837.5, y: 545, perfil: 'rele'},
  {nombre: 'Filtro TDP', x: 630, y: 608, perfil: 'filtro'},
  {nombre: 'Válvula relé bogie 2', x: 402.5, y: 545, perfil: 'rele'},
  {nombre: 'Llave de bogie 2', mando: 'Bogie 2', x: 277.5, y: 550, color: '#d52e32'},
  {nombre: 'Válvula de retención larga', x: 517.5, y: 560, caja: [45, 75, 35]},
  {nombre: 'Válvula de retención corta', x: 517.5, y: 480, caja: [45, 65, 35]},
  {nombre: 'ANT FS (izquierda)', x: 546, y: 390, caja: [42, 60, 15]},
  {nombre: 'PUENTE', x: 625, y: 395, caja: [100, 48, 15]},
  {nombre: 'ANT FS (derecha)', x: 706, y: 390, caja: [42, 60, 15]},
  {nombre: 'ANT TDP', x: 647.5, y: 480, caja: [55, 90, 15]},
  {nombre: 'ANT DEP AUX', x: 712.5, y: 480, caja: [55, 65, 15]}
].map((parte, indice) => ({...parte, id: String(indice + 1).padStart(2, '0')}));

// Secciones cilíndricas de arriba abajo: diámetro, alto, acabado.
const perfiles = {
  variable: [[67.2, 30.6, 0xaab4b8], [55.2, 105.4, 0xb7bfc2], [23.6, 27.2, 0x87959c]],
  reductor: [[88.2, 27.9, 0xaab4b8], [72.4, 96.1, 0xb7bfc2], [30.8, 24.8, 0x87959c]],
  rele: [[121.8, 20, 0xaab3b7], [121.8, 22, 0xb7bfc2], [39, 68, 0x87959c], [61, 10, 0xaab3b7]],
  filtro: [[100.8, 34.2, 0xaab4b8], [82.6, 117.8, 0xb7bfc2], [35.2, 30.4, 0x87959c]]
};

export function modelo(T, ficha = {}, {simple = false} = {}) {
  const raiz = new T.Group();
  raiz.scale.setScalar(.01);

  const {ancho, alto} = medidasPanelNeumatico;

  if (simple) {
    const datosCajas = [[0x454b50, 0, 0, -5, ancho, alto, 10]];
    const datosCilindros = [];
    for (const parte of componentes) {
      const {x, y, color, bobina, presostato, perfil} = parte;
      const px = x - 645, py = 422.5 - y;
      if (color) {
        datosCajas.push([0xb3b9bb, px, py, 5.125, 65, 100, 9.75]);
        datosCajas.push([color, px, py, 22, 24, 78, 12]);
      } else if (presostato) {
        datosCajas.push([0xaeb7bb, px, py - presostato / 2, 13, presostato, presostato, 26]);
        datosCilindros.push([0x626d73, px, py - presostato / 2, 28, presostato * .43, 4, true]);
      } else if (perfil) {
        const secciones = perfiles[perfil];
        const eje = secciones[0][0] / 2 + 5;
        let borde = 0;
        for (const [diametro, altoSec, acabado] of secciones) {
          datosCilindros.push([acabado, px, py - borde - altoSec / 2, eje, diametro / 2, altoSec, false]);
          borde += altoSec;
        }
      } else {
        const [w, h, d] = parte.caja;
        datosCajas.push([bobina ? 0xaeb8bd : 0xc0c8cc, px, py - h / 2, d / 2, w, h, d]);
        if (bobina) datosCajas.push([0x909da3, px, py - h - 5, d * .3, w * .44, 10, d * .6]);
      }
    }

    const matriz = new T.Matrix4(), pos = new T.Vector3(), quat = new T.Quaternion();
    const dim = new T.Vector3(), tinte = new T.Color();
    const ejeX = new T.Vector3(1, 0, 0);

    const cajas = new T.InstancedMesh(
      new T.BoxGeometry(1, 1, 1),
      new T.MeshStandardMaterial({color: 0xffffff, metalness: .28, roughness: .46}),
      datosCajas.length
    );
    datosCajas.forEach(([c, x, y, z, w, h, d], i) => {
      matriz.compose(pos.set(x, y, z), quat.identity(), dim.set(w, h, d));
      cajas.setMatrixAt(i, matriz);
      cajas.setColorAt(i, tinte.set(c));
    });
    cajas.instanceMatrix.needsUpdate = true;
    if (cajas.instanceColor) cajas.instanceColor.needsUpdate = true;
    cajas.computeBoundingBox();
    cajas.computeBoundingSphere();

    const cilindros = new T.InstancedMesh(
      new T.CylinderGeometry(1, 1, 1, 12),
      new T.MeshStandardMaterial({color: 0xffffff, metalness: .28, roughness: .46}),
      datosCilindros.length
    );
    datosCilindros.forEach(([hex, x, y, z, r, h, rotX], i) => {
      if (rotX) quat.setFromAxisAngle(ejeX, Math.PI / 2);
      else quat.identity();
      matriz.compose(pos.set(x, y, z), quat, dim.set(r, h, r));
      cilindros.setMatrixAt(i, matriz);
      cilindros.setColorAt(i, tinte.setHex(hex));
    });
    cilindros.instanceMatrix.needsUpdate = true;
    if (cilindros.instanceColor) cilindros.instanceColor.needsUpdate = true;
    cilindros.computeBoundingBox();
    cilindros.computeBoundingSphere();

    raiz.add(cajas, cilindros);
    return {raiz, actualizar() {}};
  }

  function malla(grupo, geometria, color, x, y, z) {
    const pieza = new T.Mesh(geometria, new T.MeshStandardMaterial({color, metalness: .28, roughness: .46}));
    pieza.position.set(x, y, z);
    grupo.add(pieza);
    return pieza;
  }

  function caja(grupo, ancho, alto, fondo, color, y, z) {
    return malla(grupo, new T.BoxGeometry(ancho, alto, fondo), color, 0, y, z);
  }

  function disco(grupo, radio, fondo, color, x, y, z) {
    const geometria = new T.CylinderGeometry(radio, radio, fondo, 32);
    geometria.rotateX(Math.PI / 2);
    malla(grupo, geometria, color, x, y, z);
  }

  caja(raiz, ancho, alto, 10, 0x454b50, 0, -5).name = 'placa-panel';
  for (const parte of componentes) {
    const {id, nombre, x, y, color, bobina, presostato, perfil} = parte;
    const grupo = color ? llaveDePaso(T, {
      colorManeta: color, anguloManeta: ficha.llavesCerradas?.has(id) ? 90 : 0
    }) : new T.Group();
    grupo.name = id + ' · ' + nombre;
    grupo.userData.componente = id;
    grupo.userData.referenciaPanel = id;
    grupo.position.set(x - 645, 422.5 - y, 0);
    raiz.add(grupo);

    if (color) {
      grupo.scale.set(65 / .95, 100 / 1.5, 65);
      grupo.position.z = 10;
      grupo.traverse(nodo => {
        if (nodo !== grupo) delete nodo.userData.componente;
      });
    } else if (presostato) {
      caja(grupo, presostato, presostato, 26, 0xaeb7bb, -presostato / 2, 13);
      disco(grupo, presostato * .43, 4, 0x626d73, 0, -presostato / 2, 28);
      disco(grupo, presostato * .12, 3, 0xc6cdd0, 0, -presostato / 2, 31.5);
    } else if (perfil) {
      const secciones = perfiles[perfil];
      const eje = secciones[0][0] / 2 + 5;
      let borde = 0;
      for (const [diametro, alto, acabado] of secciones) {
        const radio = diametro / 2;
        malla(grupo, new T.CylinderGeometry(radio, radio, alto, 32), acabado, 0, -borde - alto / 2, eje);
        borde += alto;
      }
    } else {
      const [ancho, alto, fondo] = parte.caja;
      caja(grupo, ancho, alto, fondo, bobina ? 0xaeb8bd : 0xc0c8cc, -alto / 2, fondo / 2);
      if (bobina) caja(grupo, ancho * .44, 10, fondo * .6, 0x909da3, -alto - 5, fondo * .3);
      for (const xTornillo of [-ancho / 2 + 7, ancho / 2 - 7]) {
        for (const yTornillo of [-7, -alto + 7]) {
          disco(grupo, 2.7, 2, 0x657178, xTornillo, yTornillo, fondo + 1);
        }
      }
    }
  }
  return raiz;
}
