import {modelo} from '../models/termico.js';

const estados=new WeakMap();
export const pasoPolo=28;
export const altoFila=196;
export const frentePanel=0xf5f5f2;

export function distribuirPanel(cuadro,catalogo){
  const filas=cuadro.filas.map(ids=>{
    let izquierda=8;
    return ids.map(id=>{
      const termico=catalogo.montajes.get(id);
      const ancho=Math.max(66,termico.polos*pasoPolo+18);
      const hueco={termico,izquierda,ancho,x:izquierda+ancho/2};
      izquierda+=ancho+3;
      return hueco;
    });
  });
  const ancho=Math.max(...filas.filter(fila=>fila.length)
    .map(fila=>fila.at(-1).izquierda+fila.at(-1).ancho+8));
  const alto=filas.length*altoFila;
  for(const [i,fila] of filas.entries()){
    for(const hueco of fila)hueco.y=alto-i*altoFila-99;
  }
  return {filas,ancho,alto};
}

export function estaSubido(termico){
  return estados.get(termico)??true;
}

export function conmutarTermico(termico){
  const subido=!estaSubido(termico);
  estados.set(termico,subido);
  return subido;
}

export function montarPanelBT(T,distribucion,{detalle=false,primitivas,ancho,alto,plantillas=new Map()}={}){
  const grupo=new T.Group();
  const {filas,ancho:anchoPlano,alto:altoPlano}=distribucion;
  const piezas=new Map();
  const escala=detalle?1:Math.min(ancho/anchoPlano,alto/altoPlano);
  const caja=detalle?null:primitivas(grupo).caja;
  if(caja)caja(frentePanel,0,0,-9,ancho,alto,18);
  for(const {termico,x,y,ancho:hueco} of filas.flat()){
    if(!plantillas.has(termico.polos)){
      plantillas.set(termico.polos,modelo(T,{polos:termico.polos,subido:true},{simple:!detalle}));
    }
    const pieza=plantillas.get(termico.polos).clone();
    if(detalle){
      pieza.scale.setScalar(pasoPolo);
      pieza.position.set(x,y,0);
    }else{
      const cx=(x-anchoPlano/2)*escala, cy=(y-altoPlano/2)*escala;
      pieza.scale.setScalar(pasoPolo*escala/1000);
      pieza.position.set(cx/1000,cy/1000,32/1000);
      for(const [desplazamiento,placa] of [[48,termico.placaSuperior],[-59,termico.placaInferior]]){
        if(placa)caja(0x151518,cx,cy+desplazamiento*escala,5,(hueco-9)*escala,19*escala,5);
      }
      if(termico.placaRoja)caja(0xa70726,cx,cy+74*escala,5,(hueco-9)*escala,19*escala,5);
    }
    grupo.add(pieza);
    piezas.set(termico,pieza.getObjectByName('accion'));
  }
  const actualizar=()=>{
    for(const [termico,palanca] of piezas)palanca.rotation.x=estaSubido(termico)?-.56:.56;
  };
  actualizar();
  return {grupo,actualizar};
}
