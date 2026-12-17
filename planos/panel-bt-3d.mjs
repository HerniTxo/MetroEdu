import {modelo, montarPerfilTermico} from '../models/termico.js';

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

export function montarPanelBT(T,distribucion,{detalle=false,primitivas,ancho,alto,id}={}){
  const grupo=new T.Group();
  const {filas,ancho:anchoPlano,alto:altoPlano}=distribucion;
  const piezas=new Map();
  if(detalle){
    const plantillas=new Map();
    for(const {termico,x,y} of filas.flat()){
      if(!plantillas.has(termico.polos)){
        plantillas.set(termico.polos,modelo(T,{polos:termico.polos,subido:true,superior:'',inferior:''}));
      }
      const pieza=plantillas.get(termico.polos).clone();
      pieza.scale.setScalar(pasoPolo);
      pieza.position.set(x,y,0);
      grupo.add(pieza);
      piezas.set(termico,pieza.getObjectByName('accion'));
    }
  }else{
    const {caja}=primitivas(grupo);
    const escala=Math.min(ancho/anchoPlano,alto/altoPlano);
    caja(frentePanel,0,0,-9,ancho,alto,18).userData.componente='cuadro/soporte';
    for(const {termico,x,y,ancho:hueco} of filas.flat()){
      const ruta='cuadro/'+termico.id.slice(id.length+1)+'/';
      const cx=(x-anchoPlano/2)*escala, cy=(y-altoPlano/2)*escala;
      const perfil=montarPerfilTermico(caja,cx,cy,32,termico.polos*pasoPolo*escala,escala);
      for(const [parte,nodo] of Object.entries(perfil))nodo.userData.componente=ruta+parte;
      perfil.palanca.userData.palancaBT=true;
      piezas.set(termico,perfil.palanca);
      for(const [desplazamiento,parte,placa] of [[48,'superior',termico.placaSuperior],[-59,'inferior',termico.placaInferior]]){
        if(!placa)continue;
        caja(0x151518,cx,cy+desplazamiento*escala,5,(hueco-9)*escala,19*escala,5)
          .userData.componente=ruta+parte;
      }
      if(termico.cartel) caja(0xa70726,cx,cy+74*escala,5,(hueco-9)*escala,19*escala,5)
        .userData.componente=ruta+'cartel';
    }
  }
  const actualizar=()=>{
    for(const [termico,palanca] of piezas)palanca.rotation.x=estaSubido(termico)?-.56:.56;
  };
  actualizar();
  return {grupo,actualizar};
}
