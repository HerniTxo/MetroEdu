// El frente mira a +Z. Las lamas horizontales se reparten sobre Y.
export function crearRejilla(T, {ancho, alto, marco, paso, espesor, fondo, metal, sombra, cubo = new T.BoxGeometry()}) {
  const grupo = new T.Group();
  const hueco = alto - 2 * marco;
  const respaldo = new T.Mesh(cubo, sombra);
  respaldo.scale.set(ancho, alto, fondo);
  respaldo.position.z = -fondo / 2;
  respaldo.userData.integrado = true;
  grupo.add(respaldo);

  for (const lado of [-1, 1]) {
    const bordeHorizontal = new T.Mesh(cubo, metal);
    bordeHorizontal.scale.set(ancho, marco, fondo);
    bordeHorizontal.position.y = lado * (alto - marco) / 2;
    const bordeVertical = new T.Mesh(cubo, metal);
    bordeVertical.scale.set(marco, hueco, fondo);
    bordeVertical.position.x = lado * (ancho - marco) / 2;
    bordeHorizontal.userData.integrado = bordeVertical.userData.integrado = true;
    grupo.add(bordeHorizontal, bordeVertical);
  }

  const cantidad = Math.max(1, Math.round(hueco / paso));
  const separacion = hueco / cantidad;
  const lamas = new T.InstancedMesh(cubo, metal, cantidad);
  lamas.name = 'Lamas';
  const matriz = new T.Matrix4().makeScale(ancho - 2 * marco, Math.min(espesor, separacion), fondo);
  for (let i = 0; i < cantidad; i++) {
    lamas.setMatrixAt(i, matriz.setPosition(0, (i + .5) * separacion - hueco / 2, 0));
  }
  lamas.userData.integrado = true;
  grupo.add(lamas);
  return grupo;
}
