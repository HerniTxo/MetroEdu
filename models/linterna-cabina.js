function perfil(T, puntos) {
  const forma = new T.Shape(puntos.map(([x, y]) => new T.Vector2(x, y)));
  forma.closePath();
  return forma;
}

function extruir(T, forma, fondo, bisel) {
  return new T.ExtrudeGeometry(forma, {
    depth: fondo - 2 * bisel, bevelSize: bisel, bevelThickness: bisel,
    bevelSegments: 1, curveSegments: 4
  }).translate(0, 0, bisel - fondo / 2);
}

function caja(T, ancho, alto, fondo, bisel) {
  const x = ancho / 2 - bisel;
  const y = alto / 2 - bisel;
  const radio = Math.min(bisel, x / 2, y / 2);
  const forma = new T.Shape();
  forma.moveTo(-x + radio, -y);
  forma.lineTo(x - radio, -y);
  forma.quadraticCurveTo(x, -y, x, -y + radio);
  forma.lineTo(x, y - radio);
  forma.quadraticCurveTo(x, y, x - radio, y);
  forma.lineTo(-x + radio, y);
  forma.quadraticCurveTo(-x, y, -x, y - radio);
  forma.lineTo(-x, -y + radio);
  forma.quadraticCurveTo(-x, -y, -x + radio, -y);
  return extruir(T, forma, fondo, bisel);
}

function pieza(grupo, T, nombre, geometria, material, posicion) {
  const malla = new T.Mesh(geometria, material);
  malla.name = nombre;
  malla.position.set(...posicion);
  grupo.add(malla);
  return malla;
}

function torno(T, puntos) {
  return new T.LatheGeometry(puntos.map(([radio, z]) => new T.Vector2(radio, z)), 24)
    .rotateX(Math.PI / 2);
}

function instanciar(T, grupo, nombre, geometria, material, colocaciones) {
  const malla = new T.InstancedMesh(geometria, material, colocaciones.length);
  malla.name = nombre;
  const apoyo = new T.Object3D();
  colocaciones.forEach(([x, y, z, rx = 0, ry = 0, rz = 0], i) => {
    apoyo.position.set(x, y, z);
    apoyo.rotation.set(rx, ry, rz);
    apoyo.updateMatrix();
    malla.setMatrixAt(i, apoyo.matrix);
  });
  malla.instanceMatrix.needsUpdate = true;
  malla.computeBoundingBox();
  malla.computeBoundingSphere();
  grupo.add(malla);
  return malla;
}

function reflector(T) {
  const posiciones = [];
  const caras = [];
  const tonos = [0x9ca6ad, 0xd7d8d5, 0xafb6bf, 0xc3c8cc, 0x818b95];
  const aros = [[1, -2.35], [2.4, -2.12], [3.65, -1.53], [4.72, -.83], [5.82, 0]];
  const segmentos = 16;
  for (const [nivel, [radio, z]] of aros.entries()) {
    for (let i = 0; i < segmentos; i++) {
      const angulo = (i + (nivel % 2) * .5) * 2 * Math.PI / segmentos;
      posiciones.push([radio * Math.cos(angulo), radio * Math.sin(angulo), z]);
    }
  }
  for (let aro = 0; aro < aros.length - 1; aro++) {
    for (let i = 0; i < segmentos; i++) {
      const interior = aro * segmentos;
      const exterior = interior + segmentos;
      const siguiente = (i + 1) % segmentos;
      caras.push([interior + i, exterior + i, exterior + siguiente],
        [interior + i, exterior + siguiente, interior + siguiente]);
    }
  }
  const colores = caras.flatMap((_, i) => {
    const color = new T.Color(tonos[(i * 3 + Math.floor(i / 7)) % tonos.length]).toArray();
    return [...color, ...color, ...color];
  });
  const geometria = new T.BufferGeometry();
  geometria.setAttribute('position', new T.Float32BufferAttribute(caras.flatMap(cara =>
    cara.flatMap(i => posiciones[i])), 3));
  geometria.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  geometria.computeVertexNormals();
  return geometria;
}

function crearLinterna(T, materiales) {
  const {plastico, goma, aro, metal} = materiales;
  const grupo = new T.Group();
  grupo.name = 'Linterna';
  pieza(grupo, T, 'Carcasa', caja(T, 11.55, 11.1, 14.4, .58), plastico, [0, 7.48, -.6]);
  pieza(grupo, T, 'Tapa de la batería', caja(T, 12, 2.15, 14.95, .25), goma, [0, 1.075, -.6]);
  const nerviosTapa = [];
  for (const lado of [-1, 1]) {
    for (let i = 0; i < 32; i++) {
      nerviosTapa.push([lado * 5.99, 1.06, -7.33 + i * .42]);
    }
  }
  for (let i = 0; i < 26; i++) {
    nerviosTapa.push([-5.55 + i * .44, 1.06, -8.06, 0, Math.PI / 2, 0]);
  }
  instanciar(T, grupo, 'Estrías de la tapa', new T.BoxGeometry(.14, 1.6, .18), aro, nerviosTapa);

  const asa = perfil(T, [[-6.65, 12.86], [-6.65, 18.21], [-6.18, 18.87],
    [5.5, 18.87], [7.63, 16.69], [7.22, 14.05], [5.81, 13.8],
    [6.11, 16.3], [4.95, 17.45], [-5.04, 17.45], [-4.8, 12.86]]);
  pieza(grupo, T, 'Asa', extruir(T, asa, 2.88, .15).rotateY(-Math.PI / 2),
    aro, [0, 0, 0]);

  const nerviosAgarre = Array.from({length: 21}, (_, i) => [0, 17.38, -4.74 + i * .47]);
  instanciar(T, grupo, 'Nervios del agarre', new T.BoxGeometry(2.25, .36, .29), goma, nerviosAgarre);
  pieza(grupo, T, 'Placa superior', new T.BoxGeometry(4.4, .075, 5.6), metal, [0, 13.06, -.8]);
  for (const x of [-3.24, 3.24]) {
    pieza(grupo, T, x < 0 ? 'Pulsador' : 'Indicador',
      new T.SphereGeometry(.57, 12, 6).scale(1, .41, 1), goma, [x, 13.015, 3.69]);
  }

  const cabezal = new T.Group();
  cabezal.name = 'Cabezal';
  cabezal.position.set(0, 8.25, 6);
  grupo.add(cabezal);
  pieza(cabezal, T, 'Cuello', torno(T, [[0, -.74], [6.38, -.74], [6.84, -.36],
    [6.84, .57], [6.42, .9], [0, .9]]), plastico, [0, 0, 0]);
  pieza(cabezal, T, 'Aro frontal', torno(T, [[6.94, .72], [7.32, .88], [7.39, 3.41],
    [7.2, 3.87], [6.02, 3.87], [5.83, 3.62], [5.83, 2.97], [6.18, 2.57],
    [6.18, .72], [6.94, .72]]), goma, [0, 0, 0]);
  const resaltesAro = Array.from({length: 26}, (_, i) => {
    const angulo = i * 2 * Math.PI / 26;
    return [-7.35 * Math.sin(angulo), 7.35 * Math.cos(angulo), 2.01, 0, 0, angulo];
  });
  instanciar(T, cabezal, 'Resaltes del aro', new T.BoxGeometry(.97, .35, 1.8), aro, resaltesAro);
  pieza(cabezal, T, 'Reflector facetado', reflector(T),
    new T.MeshStandardMaterial({vertexColors: true, roughness: .36, metalness: .28}), [0, 0, 3.26]);
  pieza(cabezal, T, 'Bombilla', new T.SphereGeometry(1.05, 16, 8).scale(1, 1, .54),
    new T.MeshStandardMaterial({color: 0xe9e0bc, roughness: .3}), [0, 0, .94]);
  pieza(cabezal, T, 'Cristal', new T.CircleGeometry(5.87, 24),
    new T.MeshPhysicalMaterial({
      color: 0xb6d5f3, roughness: .12, transparent: true, opacity: .14, depthWrite: false
    }), [0, 0, 3.44]);
  return grupo;
}

function crearCargador(T, {plastico, goma, metal}) {
  const grupo = new T.Group();
  grupo.name = 'Base de carga';
  pieza(grupo, T, 'Cuerpo del cargador', caja(T, 13.23, 4.2, 16.48, .55), plastico, [0, 2.1, -.55]);
  const lateral = perfil(T, [[-8.38, 2.15], [7.62, 2.15], [7.62, 5.43], [7.02, 5.86],
    [6.3, 5.52], [5.1, 4.79], [3.8, 4.45], [-6.19, 4.45], [-7.29, 5.25], [-8.38, 6.37]]);
  const pared = extruir(T, lateral, .76, .2).rotateY(-Math.PI / 2);
  for (const x of [-6.23, 6.23]) {
    pieza(grupo, T, 'Guía lateral', pared, plastico, [x, 0, 0]);
  }
  pieza(grupo, T, 'Tope trasero', caja(T, 12.14, 1.98, .83, .25), plastico, [0, 4.91, -8.21]);
  pieza(grupo, T, 'Retén frontal', caja(T, 10.24, 1.4, 1.03, .27), goma, [0, 4.67, 7.21]);
  pieza(grupo, T, 'Placa del cargador', new T.BoxGeometry(4.64, 1.91, .068), metal, [-6.64, 2.19, -.58])
    .rotation.y = -Math.PI / 2;
  return grupo;
}

export function modelo(T, {composicion = 'con-base'} = {}) {
  const raiz = new T.Group();
  raiz.name = 'Linterna de cabina';
  const materiales = {
    plastico: new T.MeshStandardMaterial({color: 0x36393d, roughness: .63}),
    goma: new T.MeshStandardMaterial({color: 0x202124, roughness: .74}),
    aro: new T.MeshStandardMaterial({color: 0x44484e, roughness: .57}),
    metal: new T.MeshStandardMaterial({color: 0xb7b9b9, roughness: .53, metalness: .16})
  };
  // Cotas aproximadas en centímetros a partir de las fotos.
  const linterna = crearLinterna(T, materiales);
  raiz.add(linterna);
  if (composicion === 'con-base') {
    linterna.position.y = 4.2;
    raiz.add(crearCargador(T, materiales));
  }
  raiz.scale.setScalar(.01);
  return raiz;
}
