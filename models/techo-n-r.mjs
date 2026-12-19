import {crearCarenado, crearVentiladoresCubierta, crearRejillasCubierta} from './cubierta.mjs';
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

  raiz.add(crearVentiladoresCubierta(T, [[-655, -315], [-655, 310], [470, -315], [470, 310]],
    {escala: 1, metal, sombra, aspas}));
  raiz.add(crearRejillasCubierta(T, tramos, {metal, sombra}));
  return raiz;
}

