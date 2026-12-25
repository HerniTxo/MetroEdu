function crearMalla(T, nombre, perfil, ancho, bisel, material) {
  const geometria = new T.ExtrudeGeometry(perfil, {
    depth: ancho - 2 * bisel,
    bevelEnabled: bisel > 0,
    bevelSize: bisel,
    bevelThickness: bisel,
    bevelSegments: 1,
    curveSegments: 6
  });
  geometria.translate(0, 0, bisel - ancho / 2);
  geometria.rotateY(-Math.PI / 2);
  const malla = new T.Mesh(geometria, material);
  malla.name = nombre;
  return malla;
}

export const objetoAsientoDoble = 'tren-interior-asiento-doble';
export const colorTapiceriaAsiento = '#873b3e';
export const colorTapiceriaReservada = '#666260';
export const anchoAsientoDoble = .97;
export const planoTraseroAsiento = -.220;
const bordeTapizadoReservado = .400;
// Rótulo centrado en la franja del respaldo reservada para la pegatina.
export const rotuloRespaldoReservado = {alto:.125,y:.474,z:-.184};
// Cota en el centro de la superficie acabada, incluido el bisel del tapizado.
export const alturaSuperficieAsiento = .1195;

export function crearTapizadoAsiento(T, reservado = false) {
  const borde = reservado ? bordeTapizadoReservado : .452;
  // El canto interior del tapizado entra en el marco a lo largo de toda la L.
  const tapizado = new T.Shape();
  tapizado.moveTo(.191, .018);
  tapizado.lineTo(.217, .075);
  tapizado.lineTo(.217, .097);
  tapizado.lineTo(-.158, .085);
  tapizado.quadraticCurveTo(-.192, .084, -.192, .122);
  tapizado.lineTo(-.192, borde);
  tapizado.lineTo(-.170, borde);
  tapizado.lineTo(-.170, .129);
  tapizado.quadraticCurveTo(-.170, .111, -.155, .112);
  tapizado.lineTo(.225, .123);
  tapizado.quadraticCurveTo(.244, .123, .239, .095);
  tapizado.lineTo(.232, .070);
  tapizado.lineTo(.200, .010);
  tapizado.closePath();

  const tejido = new T.MeshStandardMaterial({
    color: reservado ? colorTapiceriaReservada : colorTapiceriaAsiento, roughness: .85
  });
  if (!reservado) tejido.userData.tapiceria = true;
  return crearMalla(T, 'Tapizado', tapizado, .84, .003, tejido);
}

export function crearAsientoDoble(T) {
  const asiento = new T.Group();
  asiento.name = 'Asiento doble';
  // Perfil lateral en metros: fondo hacia delante, altura hacia arriba.
  const marco = new T.Shape();
  marco.moveTo(.225, .105);
  marco.lineTo(-.158, .094);
  marco.quadraticCurveTo(-.185, .093, -.185, .122);
  marco.lineTo(-.185, .545);
  marco.lineTo(planoTraseroAsiento, .545);
  marco.lineTo(planoTraseroAsiento, .012);
  marco.lineTo(.195, .012);
  marco.lineTo(.225, .075);
  marco.quadraticCurveTo(.229, .09, .225, .105);
  marco.closePath();
  const plastico = new T.MeshStandardMaterial({color: 0x4b5563, roughness: .65});

  asiento.add(
    crearMalla(T, 'Marco', marco, anchoAsientoDoble, 0, plastico),
    crearTapizadoAsiento(T)
  );
  return asiento;
}
