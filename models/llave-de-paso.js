// Proporciones relativas de las vistas frontal y en perspectiva del panel neumático.
export function modelo(T, ficha) {
  const raiz = new T.Group();
  const maneta = new T.Group();
  maneta.name = 'maneta';
  raiz.add(maneta);

  const aluminio = new T.MeshStandardMaterial({color: 0xb3b9bb, metalness: .35, roughness: .48});
  const acero = new T.MeshStandardMaterial({color: 0x737e84, metalness: .42, roughness: .43});
  const acabado = new T.MeshStandardMaterial({color: ficha.colorManeta ?? '#24292d', roughness: .42});

  function montar(grupo, nombre, geometria, material, z) {
    const malla = new T.Mesh(geometria, material);
    malla.name = nombre;
    malla.userData.componente = grupo === maneta ? 'maneta/' + nombre : nombre;
    malla.position.z = z;
    grupo.add(malla);
    return malla;
  }

  function disco(grupo, nombre, radio, grosor, material, z) {
    const geometria = new T.CylinderGeometry(radio, radio, grosor, 48);
    geometria.rotateX(Math.PI / 2);
    montar(grupo, nombre, geometria, material, z);
  }

  montar(raiz, 'cuerpo', new T.BoxGeometry(.95, 1.5, .15), aluminio, -.075);
  disco(raiz, 'collar', .323, .06, acero, .03);
  montar(maneta, 'cubo', new T.BoxGeometry(.209, .36, .12), aluminio, .115);

  const perfil = new T.Shape();
  perfil.moveTo(-.214, .626);
  perfil.lineTo(.214, .626);
  perfil.lineTo(.123, 0);
  perfil.lineTo(.214, -.626);
  perfil.lineTo(-.214, -.626);
  perfil.lineTo(-.123, 0);
  perfil.closePath();
  montar(maneta, 'agarre', new T.ExtrudeGeometry(perfil, {
    depth: .23, bevelSize: .004, bevelThickness: .004, bevelSegments: 2
  }), acabado, .175);
  disco(maneta, 'tornillo', .081, .026, aluminio, .417);

  maneta.rotation.z = -(ficha.anguloManeta ?? 0) * Math.PI / 180;
  raiz.userData.colorearManeta = color => acabado.color.set(color);
  return raiz;
}
