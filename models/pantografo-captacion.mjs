const controles = new WeakMap();
const codo = [-1190, 24];
const extremo = [1740, 22];
// 1 471 mm de subida del cabezal, el 60 % del recorrido anterior.
const giroMaximoInferior = -.5889;
export const contactoPantografo = {
  xPlegado: 120 + codo[0] + extremo[0],
  separacion: 210,
  ancho: 60
};

export function movimientoPantografo(raiz) {
  let aplicar;
  raiz.traverse(nodo=>{aplicar ??= controles.get(nodo)});
  return aplicar;
}

export {crearPantografoCaptacion as modelo};

export function crearPantografoCaptacion(T) {
  const raiz = new T.Group();
  const acero = new T.MeshStandardMaterial({color: 0x747e83, roughness: .7});
  const oscuro = new T.MeshStandardMaterial({color: 0x30363a, roughness: .8});
  const aislante = new T.MeshStandardMaterial({color: 0x695047, roughness: .9});
  function caja(grupo, nombre, centro, medidas, material) {
    const pieza = new T.Mesh(new T.BoxGeometry(...medidas), material);
    pieza.name = nombre;
    pieza.position.set(...centro);
    grupo.add(pieza);
  }
  function eje(grupo, nombre, x, y, longitud, radio) {
    const pieza = new T.Mesh(new T.CylinderGeometry(radio, radio, longitud, 16), acero);
    pieza.name = nombre;
    pieza.position.set(x, y, 0);
    pieza.rotation.x = Math.PI / 2;
    grupo.add(pieza);
  }
  function brazo(grupo, nombre, a, b, radio) {
    const origen = new T.Vector3(...a);
    const extremo = new T.Vector3(...b);
    const direccion = extremo.clone().sub(origen);
    const pieza = new T.Mesh(new T.CylinderGeometry(radio, radio, direccion.length(), 12), acero);
    pieza.name = nombre;
    pieza.position.copy(origen.lerp(extremo, .5));
    pieza.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), direccion.normalize());
    grupo.add(pieza);
  }

  caja(raiz, 'Bastidor', [410, 14, 0], [660, 28, 730], oscuro);
  for (const [i, x] of [165, 655].entries()) for (const [j, z] of [-285, 285].entries()) {
    caja(raiz, 'Aislador ' + (2 * i + j + 1), [x, 43, z], [84, 36, 84], aislante);
  }
  eje(raiz, 'Eje inferior', 120, 74, 650, 37);

  // Los orígenes de los tres grupos coinciden con sus articulaciones.
  const inferior = new T.Group();
  inferior.name = 'Brazo inferior';
  inferior.position.set(120, 74, 0);
  raiz.add(inferior);
  brazo(inferior, 'Tubo mayor', [0, 0, 0], [-1190, 24, 0], 49);
  eje(inferior, 'Eje del codo', -1190, 24, 608, 28);

  const superior = new T.Group();
  superior.name = 'Brazo superior';
  superior.position.set(...codo, 0);
  inferior.add(superior);
  for (const [i, z] of [-280, 280].entries()) {
    brazo(superior, 'Tubo menor ' + (i + 1), [0, 0, z], [...extremo, z], 25);
  }
  const cabezal = new T.Group();
  cabezal.name = 'Cabezal de contacto';
  cabezal.position.set(...extremo, 0);
  superior.add(cabezal);
  eje(cabezal, 'Eje del cabezal', 0, 0, 690, 25);
  const {separacion, ancho} = contactoPantografo;
  for (const [i, x] of [-separacion / 2, separacion / 2].entries()) {
    caja(cabezal, 'Barra de contacto ' + (i + 1), [x, 22, 0], [ancho, 28, 1530], oscuro);
  }

  const longitud = Math.hypot(...extremo);
  const anguloReposo = Math.atan2(extremo[1], extremo[0]);
  controles.set(raiz, progreso=>{
    const anguloInferior = giroMaximoInferior * progreso;
    const xCodo = codo[0] * Math.cos(anguloInferior) - codo[1] * Math.sin(anguloInferior);
    // El cabezal sube sobre la misma vertical. Su giro compensa el de los brazos.
    const anguloSuperior = Math.acos(Math.min(1, (codo[0] + extremo[0] - xCodo) / longitud)) - anguloReposo;
    inferior.rotation.z = anguloInferior;
    superior.rotation.z = anguloSuperior - anguloInferior;
    cabezal.rotation.z = -anguloSuperior;
  });
  return raiz;
}
