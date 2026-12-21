function extruir(T, perfil, ancho, bisel, material, nombre) {
  const geometria = new T.ExtrudeGeometry(perfil, {
    depth: ancho - 2 * bisel,
    bevelSize: bisel,
    bevelThickness: bisel,
    bevelSegments: 1,
    curveSegments: 4
  });
  geometria.translate(0, 0, bisel - ancho / 2);
  const malla = new T.Mesh(geometria, material);
  malla.name = nombre;
  return malla;
}

export function modelo(T) {
  const raiz = new T.Group();
  raiz.name = 'Teléfono de cabina';
  const plastico = new T.MeshStandardMaterial({color: 0x27292d, roughness: .48});
  const soporte = new T.MeshStandardMaterial({color: 0x202226, roughness: .67});
  const junta = new T.MeshStandardMaterial({color: 0x121315, roughness: .8});
  const metal = new T.MeshStandardMaterial({color: 0x535356, roughness: .48, metalness: .4});

  // Perfiles laterales en centímetros, estimados a partir de las fotos.
  const base = new T.Shape();
  base.moveTo(-4.05, .14);
  base.lineTo(3.92, .14);
  base.lineTo(4.05, 2.98);
  base.lineTo(-4.05, 2.98);
  base.closePath();
  raiz.add(extruir(T, base, 4.12, .14, soporte, 'Base'));

  const auricular = new T.Group();
  auricular.name = 'Auricular';
  raiz.add(auricular);

  const inferior = new T.Shape();
  inferior.moveTo(-10.3, 3.95);
  inferior.lineTo(4.3, 3.95);
  inferior.lineTo(10.3, 2.77);
  inferior.lineTo(10.23, 1.53);
  inferior.quadraticCurveTo(10.18, 1.1, 9.68, 1.08);
  inferior.lineTo(7.21, 1.08);
  inferior.quadraticCurveTo(6.88, 1.09, 6.58, 1.39);
  inferior.lineTo(4.42, 2.86);
  inferior.quadraticCurveTo(4.16, 3.1, 3.83, 3.1);
  inferior.lineTo(-4.51, 3.1);
  inferior.lineTo(-5.09, 1.96);
  inferior.quadraticCurveTo(-5.23, 1.68, -5.59, 1.68);
  inferior.lineTo(-9.78, 1.68);
  inferior.quadraticCurveTo(-10.3, 1.7, -10.3, 2.25);
  inferior.closePath();
  auricular.add(extruir(T, inferior, 4.8, .14, soporte, 'Carcasa inferior'));

  const superior = new T.Shape();
  superior.moveTo(-10.3, 4.29);
  superior.lineTo(-10.3, 4.89);
  superior.quadraticCurveTo(-10.3, 5.29, -9.83, 5.29);
  superior.lineTo(3.92, 5.29);
  superior.quadraticCurveTo(4.18, 5.29, 4.45, 5.23);
  const alturaRejilla = x => 5.23 - (x - 4.45) * .19;
  for (let ranura = 0; ranura < 6; ranura++) {
    const inicio = 6.03 + ranura * .56;
    const fin = inicio + .31;
    superior.lineTo(inicio, alturaRejilla(inicio));
    superior.lineTo(inicio + .045, alturaRejilla(inicio) - .27);
    superior.lineTo(fin - .045, alturaRejilla(fin) - .27);
    superior.lineTo(fin, alturaRejilla(fin));
  }
  superior.lineTo(9.86, alturaRejilla(9.86));
  superior.quadraticCurveTo(10.3, 4.12, 10.3, 3.71);
  superior.lineTo(10.3, 3.11);
  superior.lineTo(4.3, 4.29);
  superior.closePath();
  auricular.add(extruir(T, superior, 4.86, .14, plastico, 'Carcasa superior y rejilla'));

  const union = new T.Shape();
  union.moveTo(-10.23, 3.88);
  union.lineTo(4.3, 3.88);
  union.lineTo(10.23, 2.71);
  union.lineTo(10.23, 3.18);
  union.lineTo(4.3, 4.36);
  union.lineTo(-10.23, 4.36);
  union.closePath();
  auricular.add(extruir(T, union, 4.58, .04, junta, 'Junta de carcasa'));

  const tecla = new T.Shape();
  tecla.moveTo(-6.34, 3.41);
  tecla.lineTo(-5.76, 3.41);
  tecla.quadraticCurveTo(-5.51, 3.41, -5.51, 3.66);
  tecla.lineTo(-5.51, 3.83);
  tecla.quadraticCurveTo(-5.51, 3.99, -5.76, 3.99);
  tecla.lineTo(-6.34, 3.99);
  tecla.closePath();
  const boton = extruir(T, tecla, .25, .055, plastico, 'Botón lateral');
  boton.position.z = 2.37;
  auricular.add(boton);

  const tornillo = new T.Mesh(new T.CylinderGeometry(.24, .27, .18, 12), metal);
  tornillo.name = 'Tornillo del soporte';
  tornillo.rotation.x = Math.PI / 2;
  tornillo.position.set(2.84, .71, 2.12);
  const ranura = new T.Mesh(new T.BoxGeometry(.265, .047, .007), junta);
  ranura.name = 'Ranura del tornillo';
  ranura.position.set(0, .092, 0);
  ranura.rotation.x = Math.PI / 2;
  tornillo.add(ranura);
  raiz.add(tornillo);

  raiz.scale.setScalar(.01);
  return raiz;
}
