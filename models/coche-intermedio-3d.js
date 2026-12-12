import * as THREE from '../vendor/three/three.module.min.js';

const material = (color, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, metalness, roughness: .46 });
const silver = material(0xb7c2ce, .28);
const frame = material(0x303b49);
const dark = material(0x151b22);
const glass = material(0x203f54, .38);
const lightGlass = material(0x3e6479, .35);
const red = material(0xcf3549);
const steel = material(0x8696a3, .4);
const brass = material(0xb2934e, .4);
const closed = material(0xdd4b5c);
const open = material(0x63dfb9);

function box(parent, mat, size, position) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), mat);
  mesh.position.set(...position);
  parent.add(mesh);
  return mesh;
}

function axle(parent, mat, radius, length, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 24), mat);
  mesh.rotation.x = Math.PI / 2;
  mesh.position.set(x, y, z);
  parent.add(mesh);
}

export function makeIntermediateCar() {
  const car = new THREE.Group();
  box(car, silver, [18.5, 2.45, 2.66], [0, 2.43, 0]);
  box(car, frame, [18.6, .24, 2.73], [0, 1.18, 0]);
  box(car, silver, [18.24, .24, 2.45], [0, 3.76, 0]);
  const sides = ['window', 'door', 'window', 'window', 'door', 'window', 'window', 'door', 'window'];
  for (const side of [-1, 1]) {
    const z = side * 1.34;
    box(car, red, [18.45, .2, .055], [0, 1.65, z]);
    sides.forEach((unit, index) => {
      const x = (index - 4) * 1.96;
      if (unit === 'window') {
        box(car, frame, [1.32, .94, .06], [x, 2.75, z]);
        box(car, glass, [1.22, .84, .065], [x, 2.75, z + side * .039]);
        box(car, lightGlass, [1.13, .045, .031], [x, 3.03, z + side * .075]);
      } else {
        box(car, frame, [1.5, 2.18, .07], [x, 2.39, z]);
        for (const leaf of [-1, 1]) {
          const leafX = x + leaf * .363;
          box(car, silver, [.70, 2.1, .07], [leafX, 2.39, z + side * .042]);
          box(car, glass, [.43, .84, .045], [leafX, 2.75, z + side * .09]);
          box(car, red, [.70, .2, .045], [leafX, 1.65, z + side * .09]);
        }
      }
    });
  }

  for (const end of [-1, 1]) {
    box(car, frame, [.12, 1.9, 1.47], [end * 9.28, 2.31, 0]);
    box(car, dark, [.15, 1.66, 1.17], [end * 9.36, 2.31, 0]);
    box(car, steel, [.49, .24, .35], [end * 9.5, 1.05, 0]);
  }

  for (const center of [-5.9, 5.9]) {
    const bogie = new THREE.Group();
    bogie.position.x = center;
    car.add(bogie);
    box(bogie, frame, [2.58, .36, 2.14], [0, .87, 0]);
    for (const x of [-.91, .91]) {
      axle(bogie, steel, .105, 2.31, x, .51, 0);
      for (const side of [-1, 1]) {
        axle(bogie, dark, .51, .25, x, .51, side * 1.04);
        axle(bogie, steel, .24, .035, x, .51, side * 1.18);
      }
    }
  }

  const panelZ = 1.19;
  box(car, frame, [3.65, .99, .28], [0, .68, panelZ]);
  box(car, steel, [3.44, .81, .08], [0, .68, panelZ + .16]);
  box(car, brass, [3.05, .085, .09], [0, .61, panelZ + .23]);
  const valves = Array.from({ length: 5 }, (_, index) => {
    const x = (index - 2) * .63;
    axle(car, brass, .115, .16, x, .68, panelZ + .25);
    const lever = new THREE.Group();
    lever.position.set(x, .68, panelZ + .37);
    const handle = box(lever, closed, [.32, .105, .078], [0, 0, 0]);
    handle.userData.valveIndex = index;
    car.add(lever);
    return { handle, lever };
  });

  return {
    car,
    handles: valves.map(({ handle }) => handle),
    setValve(index, isOpen) {
      valves[index].lever.rotation.z = isOpen ? Math.PI / 2 : 0;
      valves[index].handle.material = isOpen ? open : closed;
    },
  };
}
