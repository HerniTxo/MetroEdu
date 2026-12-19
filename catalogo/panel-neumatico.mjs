import {movimiento} from '../planos/movimiento.mjs';
import {guardarLlaves} from '../planos/panel-neumatico.mjs';

const controles = document.getElementById('controles-panel-neumatico');
const selector = document.getElementById('componente-neumatico');
const mandos = document.getElementById('llaves-panel-neumatico');

export function prepararPanel(componentes, modelo, dibujar, cerradas, montaje) {
  const llaves = new Map();
  let anterior = '';
  function seleccionar(id) {
    selector.value = id;
    const raiz = modelo();
    if (!raiz) return;
    for (const nodo of raiz.children) {
      const referencia = nodo.userData.referenciaPanel;
      if (!referencia || referencia !== anterior && referencia !== id) continue;
      nodo.traverse(pieza => pieza.material?.emissive.setHex(referencia === id ? 0x184263 : 0));
    }
    anterior = id;
    dibujar();
  }

  function activar(id) {
    seleccionar(id);
    const llave = llaves.get(id);
    if (!llave) return;
    llave.cerrada = !llave.cerrada;
    if (llave.cerrada) cerradas.add(id);
    else cerradas.delete(id);
    guardarLlaves(montaje, cerradas);
    llave.boton.ariaPressed = String(llave.cerrada);
    llave.estado.textContent = llave.cerrada ? 'Cerrada' : 'Abierta';
    const grupo = modelo()?.children.find(nodo => nodo.userData.referenciaPanel === id);
    const maneta = grupo?.getObjectByName('maneta');
    if (!maneta) return;
    const inicio = maneta.rotation.z;
    const destino = llave.cerrada ? -Math.PI / 2 : 0;
    llave.transicion.iniciar(t => {
      maneta.rotation.z = inicio + (destino - inicio) * t;
      dibujar();
    }, 300);
  }

  selector.replaceChildren(new Option('Seleccionar componente', ''), ...componentes.map(
    ({id, nombre}) => new Option(id + ' · ' + nombre, id)
  ));
  selector.onchange = () => seleccionar(selector.value);
  mandos.replaceChildren();
  for (const mando of ['Areneros', 'Balonas', 'Estacionamiento', 'Bogie 2', 'Bogie 1']) {
    const {id, color} = componentes.find(parte => parte.mando === mando);
    const boton = document.createElement('button');
    const estado = document.createElement('span');
    boton.type = 'button';
    boton.ariaLabel = mando;
    const cerrada = cerradas.has(id);
    boton.ariaPressed = String(cerrada);
    boton.style.setProperty('--color-maneta', color);
    estado.textContent = cerrada ? 'Cerrada' : 'Abierta';
    boton.append(mando, estado);
    boton.onclick = () => activar(id);
    mandos.append(boton);
    llaves.set(id, {boton, estado, cerrada, transicion: movimiento()});
  }
  controles.hidden = false;
  return {
    activar,
    cerrar() {
      for (const llave of llaves.values()) llave.transicion.cancelar();
      selector.onchange = null;
      mandos.replaceChildren();
      controles.hidden = true;
    }
  };
}
