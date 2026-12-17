// Cada generador conserva la propiedad de sus materiales hasta liberar el conjunto.
export function crearMateriales(T) {
  const materiales = new Map();

  function material(color, clave=color, crearMapa) {
    if (!materiales.has(clave)) {
      materiales.set(clave, new T.MeshStandardMaterial({color, roughness:.55, metalness:.22,map:crearMapa?.()??null}));
    }
    return materiales.get(clave);
  }

  function uniforme(color) {
    const clave = 'uniforme-' + color.getHex();
    if (!materiales.has(clave)) materiales.set(clave, new T.MeshBasicMaterial({color}));
    return materiales.get(clave);
  }

  function liberarMateriales() {
    for (const recurso of materiales.values()){
      recurso.map?.dispose();
      recurso.dispose();
    }
    materiales.clear();
  }

  return {material, uniforme, liberarMateriales};
}
