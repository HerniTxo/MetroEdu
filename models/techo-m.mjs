import {crearCarenado, crearVentiladoresCubierta, crearRejillasCubierta} from './cubierta.mjs';
import {contactoPantografo, crearPantografoCaptacion} from './pantografo-captacion.mjs';
import {negroCarroceria} from './librea-tren.mjs';

export const objetoTechoM = 'tren-techo-exterior-m';
export const partesTechoM = [
  {id:'antena', nombre:'Antena delantera', soloEnTren:true},
  {id:'resistencia-1', nombre:'Resistencia de freno 1', tipo:'resistencia-freno-cubierta-m', soloEnTren:true},
  {id:'resistencia-2', nombre:'Resistencia de freno 2', tipo:'resistencia-freno-cubierta-m', soloEnTren:true},
  {id:'pantografo', nombre:'Pantógrafo', idObjeto:'pantografo-captacion'}
];

// Coordenadas aproximadas del GLB en mm. X negativo apunta a la cabina.
const tramos = [[-6584, -5784], [-5734, -4934], [-4852, -4052], [-3989, -3189],
  [-2619, 1381], [2079, 2879], [2982, 3782], [3867, 4667], [4759, 5559], [7278, 8078]];
const xPantografo = 5570;
const centroBarras = xPantografo + contactoPantografo.xPlegado;
const mediaMuesca = contactoPantografo.ancho / 2 + 22;
const primeraBarra = centroBarras - contactoPantografo.separacion / 2;
const segundaBarra = centroBarras + contactoPantografo.separacion / 2;
const huecoInicio = 4380, huecoFin = 7070;

export function crearTechoM(T) {
  const raiz = new T.Group();
  // El punto de montaje es el centro de la huella entre antena y remate trasero.
  raiz.position.x = -310.5;
  const cuerpo = new T.MeshStandardMaterial({color: negroCarroceria, roughness: .85});
  const metal = new T.MeshStandardMaterial({color: 0x535c62, roughness: .8});
  const sombra = new T.MeshStandardMaterial({color: 0x13181b, roughness: .9});
  const aspas = new T.MeshStandardMaterial({color: 0x879096, roughness: .75});
  const resistencias = new T.MeshStandardMaterial({color: 0xa2a9ad, roughness: .78});
  function caja(nombre, centro, medidas, material) {
    const pieza = new T.Mesh(new T.BoxGeometry(...medidas), material);
    pieza.name = nombre;
    pieza.position.set(...centro);
    raiz.add(pieza);
    return pieza;
  }
  function identificar(nodo,id){
    nodo.name=partesTechoM.find(parte=>parte.id===id).nombre;
    nodo.userData.parteCubierta=id;
  }

  caja('Apoyo del carenado', [446.5, 15, 0], [16167, 30, 2155], cuerpo);
  const frontal = crearCarenado(T, -7637, -7098, cuerpo);
  frontal.name = 'Remate delantero';
  const vertices = frontal.geometry.getAttribute('position');
  for (let i = 0; i < vertices.count; i++) {
    if (vertices.getX(i) < -7636) vertices.setY(i, 30 + (vertices.getY(i) - 30) * .17);
  }
  frontal.geometry.computeVertexNormals();
  raiz.add(frontal);

  for (const [nombre, inicio, fin] of [['Carenado principal', -7098, huecoInicio], ['Remate trasero', huecoFin, 8530]]) {
    const carenado = crearCarenado(T, inicio, fin, cuerpo);
    carenado.name = nombre;
    raiz.add(carenado);
  }
  for (const lado of [-1, 1]) {
    const completo = [[590, 30], [590, 372], [635, 352], [1078, 30]];
    const alturaMuesca = 315;
    const bordeMuesca = 635 + (352 - alturaMuesca) * (1078 - 635) / (352 - 30);
    const rebajado = [[590, 30], [590, alturaMuesca], [bordeMuesca, alturaMuesca], [1078, 30]];
    const extremos = [huecoInicio, primeraBarra - mediaMuesca, primeraBarra + mediaMuesca,
      segundaBarra - mediaMuesca, segundaBarra + mediaMuesca, huecoFin];
    const lateral = new T.Group();
    lateral.name = lado < 0 ? 'Borde izquierdo del hueco' : 'Borde derecho del hueco';
    for (let i = 0; i < extremos.length - 1; i++) {
      const perfil = (i % 2 ? rebajado : completo).map(([z, y])=>[z * lado, y]);
      const tramo = crearCarenado(T, extremos[i], extremos[i + 1], cuerpo, perfil);
      tramo.userData.integrado = true;
      lateral.add(tramo);
    }
    raiz.add(lateral);
  }
  caja('Fondo del hueco del pantógrafo', [5725, 122, 0], [2690, 184, 1180], metal);
  const pantografo = crearPantografoCaptacion(T);
  identificar(pantografo,'pantografo');
  pantografo.position.set(xPantografo, 214, 0);
  raiz.add(pantografo);

  const antena = new T.Group();
  identificar(antena,'antena');
  antena.position.set(-7808, 0, 0);
  const pie = new T.Mesh(new T.BoxGeometry(202, 30, 120), metal);
  pie.name = 'Base de la antena';
  pie.position.y = 15;
  const mastil = new T.Mesh(new T.CylinderGeometry(11, 17, 200, 12), sombra);
  mastil.name = 'Mástil de la antena';
  mastil.position.set(16, 130, 0);
  antena.add(pie, mastil);
  raiz.add(antena);

  raiz.add(crearVentiladoresCubierta(T, [[376, -275], [376, 275], [1376, -275], [1376, 275]],
    {escala: .89, metal, sombra, aspas}));
  const geometriaResistencia=new T.BoxGeometry(2378,86,934);
  for (const [i,x] of [-4316,2990].entries()) {
    const bloque=new T.Mesh(geometriaResistencia,resistencias);
    bloque.position.set(x,440,0);
    identificar(bloque,'resistencia-'+(i+1));
    raiz.add(bloque);
  }
  raiz.add(crearRejillasCubierta(T, tramos, {metal, sombra}));
  return raiz;
}
