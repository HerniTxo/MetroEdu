// El catálogo importa Three.js al abrir la primera ficha 3D.
export function crearRenderizador(T, densidad = 1) {
  const renderer = new T.WebGLRenderer({antialias:true, alpha:true});
  renderer.setPixelRatio(densidad);
  return renderer;
}

export function ajustarResolucion(renderer, ancho, alto) {
  const canvas = renderer.domElement;
  const densidad = renderer.getPixelRatio();
  if (canvas.width !== Math.floor(ancho * densidad) ||
      canvas.height !== Math.floor(alto * densidad)) {
    renderer.setSize(ancho, alto, false);
  }
}

export function orientar(camara, centro, distancia, azimut, altura) {
  camara.position.setFromSphericalCoords(distancia, Math.PI/2 - altura, azimut).add(centro);
  camara.lookAt(centro);
  camara.updateMatrixWorld();
}

export function proyectarFrontal(camara, semiancho, semialto, x, y) {
  camara.left = x - semiancho;
  camara.right = x + semiancho;
  camara.top = y + semialto;
  camara.bottom = y - semialto;
  camara.updateProjectionMatrix();
}

// Un mismo número de unidades por píxel en ambos ejes, con margen alrededor de la pieza.
export function escalaEncuadre(medidas, ancho, alto) {
  return .54 * Math.max(medidas.x / ancho, medidas.y / alto);
}

export function iluminarPieza(T, escena) {
  const luz = new T.DirectionalLight(0xfffaf0, 2.1);
  luz.position.set(4, 8, 6);
  escena.add(luz, new T.HemisphereLight(0xffffff, 0xb4c5d6, 1.9));
}

export function liberarPieza(objeto) {
  const recursos = new Set();
  objeto?.traverse(nodo => {
    if (nodo.isInstancedMesh) recursos.add(nodo);
    if (nodo.geometry) recursos.add(nodo.geometry);
    for (const material of [nodo.material].flat()) {
      if (!material) continue;
      if (material.map) recursos.add(material.map);
      if (material.bumpMap) recursos.add(material.bumpMap);
      recursos.add(material);
    }
  });
  for (const recurso of recursos) recurso.dispose();
}
