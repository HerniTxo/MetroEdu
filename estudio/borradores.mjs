import {crearPantografoCaptacion} from '../models/pantografo-captacion.mjs';

const cubierta = {categoria:'Cubierta', zona:'cubierta', series:[500,550,600], instalaciones:[]};

export const borradores = [
  {...cubierta, id:'pantografo-captacion', nombre:'Pantógrafo de captación',
    categoria:'Captación de corriente', encuadre:{yaw:.23,pitch:.6}, construir:crearPantografoCaptacion}
];
