import {medidasPanelNeumatico} from './panel-neumatico.js';

// Coordenadas aproximadas del GLB común. +X mira hacia la cara del panel.
// En el tren esa cara mira a +Z local, con las cotas del montaje de cada coche.
const referencia = {xInterior: -1308, xFrontal: 1157, ySuperior: 700, mitadZ: 850};
const placa = {ySuperior: 665, alto: 490 * 1.5};

export function posicionPanelNeumatico({x:[x0,x1], y:[y0], z:[z0,z1]}) {
  const cotaZ = altura => z0 + (z1 - z0) * altura / referencia.ySuperior;
  const base = cotaZ(placa.ySuperior - placa.alto), techo = cotaZ(placa.ySuperior);
  const centro = (x0 + x1) / 2;
  const mitad = (techo - base) * medidasPanelNeumatico.ancho / medidasPanelNeumatico.alto / 2;
  return {
    x: [centro - mitad, centro + mitad],
    y: [y0, y0 + 10],
    z: [base, techo]
  };
}

export function construirBloqueNeumatico({T, raiz, a, m, caja, cilindro, material, forma, simple}) {
  const metal = 0x4c5860, carcasa = 0x343e45, deposito = 0x68747a;
  const kx = a.largo / (2 * referencia.mitadZ);
  const ky = a.alto / referencia.ySuperior;
  const kz = a.ancho / (referencia.xFrontal - referencia.xInterior);
  const x = lateral => -lateral * kx;
  const y = altura => altura * ky - a.alto / 2;
  const z = fondo => (fondo - referencia.xFrontal) * kz + a.ancho / 2;

  function integrar(pieza, nombre) {
    pieza.name = nombre;
    pieza.userData.integrado = true;
  }

  function volumen(nombre, color, x0, x1, y0, y1, z0, z1) {
    integrar(caja(color, x((z0 + z1) / 2), y((y0 + y1) / 2), z((x0 + x1) / 2),
      (z1 - z0) * kx, (y1 - y0) * ky, (x1 - x0) * kz), nombre);
  }

  function bastidor(nombre, inicio, fin) {
    for (const lateral of [-820, 820]) {
      volumen(nombre, metal, inicio, fin, 0, 126, lateral - 26, lateral + 26);
      for (const fondo of [inicio, fin - 54]) {
        volumen('Montante', metal, fondo, fondo + 54, 126, 694, lateral - 26, lateral + 26);
      }
    }
    for (const fondo of [inicio, (inicio + fin - 52) / 2, fin - 52]) {
      volumen('Travesaño', metal, fondo, fondo + 52, 18, 123, -794, 794);
    }
  }

  function tanque(nombre, fondo) {
    const altura = 378, radio = 180, longitud = 958;
    const geometria = forma('depósito bloque neumático', () => new T.LatheGeometry([
      [0,-.5], [.48,-.497], [.78,-.477], [.94,-.445], [1,-.399],
      [1,.399], [.94,.445], [.78,.477], [.48,.497], [0,.5]
    ].map(([r,v]) => new T.Vector2(r,v)), simple ? 10 : 20));
    const pieza = new T.Mesh(geometria, material(deposito));
    pieza.rotation.z = Math.PI / 2;
    pieza.scale.set(radio * ky / 1000, longitud * kx / 1000, radio * kz / 1000);
    pieza.position.set(x(-28) / 1000, y(altura) / 1000, z(fondo) / 1000);
    raiz.add(pieza);
    integrar(pieza, nombre);
    if (!simple) {
      for (const lateral of [-310, 260]) {
        volumen('Cuna del depósito', metal, fondo - radio * .45, fondo + radio * .45,
          123, altura - radio * .75, lateral - 34, lateral + 34);
      }
    }
  }

  if (simple) {
    for (const lateral of [-820, 820]) {
      volumen('Larguero', metal, -1308, 1157, 0, 126, lateral - 26, lateral + 26);
    }
    volumen('Travesaño', metal, -1308, -1256, 18, 123, -794, 794);
    volumen('Travesaño', metal, 1105, 1157, 18, 123, -794, 794);
  } else {
    bastidor('Bastidor de depósitos', -1308, -279);
    bastidor('Bastidor del panel', 109, 1157);
  }
  volumen('Carcasa del panel', carcasa, 728, 1157, 130, 700, -735, 727);
  tanque('Depósito 1', -1032);
  tanque('Depósito 2', -551);

  if (!simple) {
    // El bastidor deja dos vanos abiertos por debajo del conjunto central.
    for (const lateral of [-820, 820]) {
      volumen('Larguero central', metal, -279, 109, 32, 123, lateral - 26, lateral + 26);
    }
  }
  volumen('Travesaño central', metal, -111, -59, 32, 123, -794, 794);
  if (m.bomba) {
    function cilindroMotor(nombre, color, lateral, radio, longitud) {
      const pieza = cilindro(color, x(lateral), y(315), z(-85), radio, longitud, 'x');
      pieza.scale.multiply(new T.Vector3(ky, kx, kz));
      integrar(pieza, nombre);
    }
    cilindroMotor('Motor', 0x414d56, 125, 146, 510);
    cilindroMotor('Cuerpo de bomba', 0x758087, -218, 115, 176);
    if (!simple) {
      cilindroMotor('Tapa del motor', metal, 403, 132, 46);
      for (const lateral of [-62, 303]) {
        volumen('Apoyo del motor', metal, -111, -59, 123, 194, lateral - 30, lateral + 30);
      }
      volumen('Caja del motor', metal, -178, 8, 413, 517, 55, 215);
    }
  } else {
    tanque('Depósito 3', -85);
  }
}
