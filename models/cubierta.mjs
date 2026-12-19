// Perfil exterior común de los carenados. Dimensiones en mm.
export const perfilCarenado = [[-1078, 30], [-635, 352], [-550, 392], [-488, 400],
  [488, 400], [550, 392], [635, 352], [1078, 30]];

export function crearCarenado(T, inicio, fin, material, perfil = perfilCarenado) {
  const seccion = new T.Shape(perfil.map(([z, y]) => new T.Vector2(-z, y)));
  const geometria = new T.ExtrudeGeometry(seccion, {depth: fin - inicio, bevelEnabled: false});
  geometria.rotateY(Math.PI / 2);
  geometria.translate(inicio, 0, 0);
  return new T.Mesh(geometria, material);
}

export function crearVentilador(T, metal, sombra, aspas) {
  const grupo = new T.Group();
  const aro = new T.Mesh(new T.RingGeometry(157, 184, 32), metal);
  aro.rotation.x = -Math.PI / 2;
  aro.position.y = 14;
  const base = new T.Mesh(new T.CylinderGeometry(184, 184, 6, 32), sombra);
  base.position.y = 3;
  const buje = new T.Mesh(new T.CylinderGeometry(39, 39, 12, 16), metal);
  buje.position.y = 12;
  grupo.add(aro, base, buje);

  const pala = new T.Shape();
  pala.moveTo(29, -8);
  pala.lineTo(144, -42);
  pala.lineTo(154, -13);
  pala.lineTo(37, 15);
  pala.closePath();
  const geometria = new T.ShapeGeometry(pala);
  geometria.rotateX(-Math.PI / 2);
  for (let i = 0; i < 6; i++) {
    const malla = new T.Mesh(geometria, aspas);
    malla.position.y = 10;
    malla.rotation.y = i * Math.PI / 3;
    grupo.add(malla);
  }
  for (const parte of grupo.children) parte.userData.integrado = true;
  return grupo;
}

export function crearVentiladoresCubierta(T, posiciones, {escala = 1, metal, sombra, aspas}) {
  const grupo = new T.Group();
  grupo.name = 'Ventiladores';
  const total = posiciones.length;

  const aroGeo = new T.RingGeometry(157, 184, 16);
  aroGeo.rotateX(-Math.PI / 2);
  const aro = new T.InstancedMesh(aroGeo, metal, total);
  aro.name = 'Aros de ventiladores';

  const baseGeo = new T.CylinderGeometry(184, 184, 6, 16);
  const base = new T.InstancedMesh(baseGeo, sombra, total);
  base.name = 'Bases de ventiladores';

  const bujeGeo = new T.CylinderGeometry(39, 39, 12, 12);
  const buje = new T.InstancedMesh(bujeGeo, metal, total);
  buje.name = 'Bujes de ventiladores';

  const pala = new T.Shape();
  pala.moveTo(29, -8);
  pala.lineTo(144, -42);
  pala.lineTo(154, -13);
  pala.lineTo(37, 15);
  pala.closePath();
  const palaGeo = new T.ShapeGeometry(pala);
  palaGeo.rotateX(-Math.PI / 2);
  const palas = new T.InstancedMesh(palaGeo, aspas, total * 6);
  palas.name = 'Palas de ventiladores';

  const matriz = new T.Matrix4();
  const matrizBase = new T.Matrix4();
  const matrizLocal = new T.Matrix4();
  const quat = new T.Quaternion();
  const vecPos = new T.Vector3();
  const vecEscala = new T.Vector3(escala, 1, escala);
  const ejeY = new T.Vector3(0, 1, 0);

  for (let i = 0; i < total; i++) {
    const [x, z] = posiciones[i];
    matrizBase.compose(vecPos.set(x, 400, z), quat.identity(), vecEscala);

    aro.setMatrixAt(i, matriz.multiplyMatrices(matrizBase, matrizLocal.makeTranslation(0, 14, 0)));
    base.setMatrixAt(i, matriz.multiplyMatrices(matrizBase, matrizLocal.makeTranslation(0, 3, 0)));
    buje.setMatrixAt(i, matriz.multiplyMatrices(matrizBase, matrizLocal.makeTranslation(0, 12, 0)));

    for (let j = 0; j < 6; j++) {
      quat.setFromAxisAngle(ejeY, j * Math.PI / 3);
      matrizLocal.compose(vecPos.set(0, 10, 0), quat, new T.Vector3(1, 1, 1));
      palas.setMatrixAt(i * 6 + j, matriz.multiplyMatrices(matrizBase, matrizLocal));
    }
  }

  for (const malla of [aro, base, buje, palas]) {
    malla.userData.integrado = true;
    grupo.add(malla);
  }
  return grupo;
}

export function crearRejillasCubierta(T, tramos, {
  alto = 440, marco = 14, paso = 44, espesor = 15, fondo = 12,
  y = 197, z = 860, pendiente = Math.atan2(322, 443), metal, sombra
}) {
  const grupo = new T.Group();
  grupo.name = 'Rejillas';
  const hueco = alto - 2 * marco;
  const cantidadLamas = Math.max(1, Math.round(hueco / paso));
  const separacion = hueco / cantidadLamas;
  const altoLama = Math.min(espesor, separacion);
  const totalRejillas = tramos.length * 2;
  const totalMetal = totalRejillas * (4 + cantidadLamas);

  const cubo = new T.BoxGeometry();
  const respaldos = new T.InstancedMesh(cubo, sombra, totalRejillas);
  respaldos.name = 'Respaldos de rejillas';
  const rejillas = new T.InstancedMesh(cubo, metal, totalMetal);
  rejillas.name = 'Marcos y lamas de rejillas';

  const baseObj = new T.Object3D();
  const matrizLocal = new T.Matrix4();
  const matrizFinal = new T.Matrix4();
  const poner = (mesh, idx, px, py, pz, sx, sy, sz) => {
    matrizLocal.makeScale(sx, sy, sz).setPosition(px, py, pz);
    matrizFinal.multiplyMatrices(baseObj.matrix, matrizLocal);
    mesh.setMatrixAt(idx, matrizFinal);
  };

  let idxRespaldo = 0;
  let idxMetal = 0;
  for (const lado of [-1, 1]) {
    for (const [inicio, fin] of tramos) {
      const ancho = fin - inicio;
      baseObj.position.set((inicio + fin) / 2, y, lado * z);
      baseObj.rotation.set(0, lado < 0 ? Math.PI : 0, 0);
      baseObj.rotateX(pendiente - Math.PI / 2);
      baseObj.updateMatrix();

      poner(respaldos, idxRespaldo++, 0, 0, -fondo / 2, ancho, alto, fondo);
      for (const s of [-1, 1]) {
        poner(rejillas, idxMetal++, 0, s * (alto - marco) / 2, 0, ancho, marco, fondo);
        poner(rejillas, idxMetal++, s * (ancho - marco) / 2, 0, 0, marco, hueco, fondo);
      }
      for (let i = 0; i < cantidadLamas; i++) {
        poner(rejillas, idxMetal++, 0, (i + .5) * separacion - hueco / 2, 0,
          ancho - 2 * marco, altoLama, fondo);
      }
    }
  }

  respaldos.userData.integrado = true;
  rejillas.userData.integrado = true;
  grupo.add(respaldos, rejillas);
  return grupo;
}
