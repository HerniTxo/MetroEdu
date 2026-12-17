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
