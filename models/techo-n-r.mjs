import {crearRejilla} from './rejilla.mjs';
import {crearCarenado, crearVentilador} from './cubierta.mjs';
import {negroCarroceria} from './librea-tren.mjs';

export const objetoTechoNR = 'tren-techo-exterior-n-r';

// Proporciones aproximadas del GLB, en mm. X recorre el techo, Y es la altura.
const largo = 17030;
const tramos = [[-7524, -6624], [-6532, -5633], [-5562, -4662], [-4021, 478],
  [1263, 2163], [2278, 3178], [3274, 4174], [4278, 5178], [7110, 8010]];

export function crearTechoNR(T) {
  const raiz = new T.Group();
  const metal = new T.MeshStandardMaterial({color: 0x535c62, roughness: .8});
  const cuerpo = new T.MeshStandardMaterial({color: negroCarroceria, roughness: .85});
  const sombra = new T.MeshStandardMaterial({color: 0x13181b, roughness: .9});
  const aspas = new T.MeshStandardMaterial({color: 0x879096, roughness: .75});
  const cubierta = crearCarenado(T, -largo / 2, largo / 2, cuerpo);
  cubierta.name = 'Carenado';
  const base = new T.Mesh(new T.BoxGeometry(largo, 30, 2447), cuerpo);
  base.name = 'Base';
  base.position.y = 15;
  raiz.add(cubierta, base);

  const rotor = crearVentilador(T, metal, sombra, aspas);
  for (const x of [-655, 470]) for (const z of [-315, 310]) {
    const unidad = rotor.clone();
    unidad.name = 'Ventilador ' + (raiz.children.length - 1);
    unidad.position.set(x, 400, z);
    raiz.add(unidad);
  }

  for (const lado of [-1, 1]) {
    const costado = lado < 0 ? 'izquierdo' : 'derecho';
    const pendiente = Math.atan2(322, 443);
    for (const [i, [inicio, fin]] of tramos.entries()) {
      const rejilla = crearRejilla(T, {ancho: fin - inicio, alto: 440, marco: 14,
        paso: 44, espesor: 15, fondo: 12, metal, sombra});
      rejilla.name = 'Rejilla · lado ' + costado + ' · ' + (i + 1);
      rejilla.position.set((inicio + fin) / 2, 197, lado * 860);
      rejilla.rotation.y = lado < 0 ? Math.PI : 0;
      rejilla.rotateX(pendiente - Math.PI / 2);
      raiz.add(rejilla);
    }
  }
  return raiz;
}

