import {caraExteriorPuerta} from '../planos/modelos-puerta.mjs';

export function construirPulsadorPuerta({a,caja,cilindro,g}){
  const gris=0x747979, junta=0x222428, tecla=0xb9b9b7;
  const exterior=g.half_width-Math.abs(a.origen[1])+caraExteriorPuerta;
  for(const [cara,z,s] of [['exterior',exterior,1],['interior',0,-1]]){
    const ruta='pulsador/'+cara+'/';
    caja(gris,-29,0,z+s*4,71,100,8).userData.componente=ruta+'marco';
    cilindro(gris,0,0,z+s*6,50,12,'z').userData.componente=ruta+'base';
    cilindro(junta,0,0,z+s*12,32,8,'z').userData.componente=ruta+'aro';
    cilindro(tecla,0,0,z+s*16,24,7,'z').userData.componente=ruta+'tecla';
  }
}
