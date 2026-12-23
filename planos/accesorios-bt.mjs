import {modelo as modoEspecial} from '../models/modo-especial.js';
import {grados,modelo as voltimetro} from '../models/voltimetro-bateria.js';
import {modelo as enchufe} from '../models/enchufe-con-tapa.js';

const colorFrente=0xc4c7c7;
const colorPlaca=0xbeb3a4;
const estados=new WeakMap();

export function estadoAccesoriosBT(cuadro){
  if(!estados.has(cuadro))estados.set(cuadro,{modo:0,tension:83,tapaAbierta:false});
  return estados.get(cuadro);
}

// Proporciones sobre el ancho del cuadro, estimadas en la fotografía del frontal.
// Y se mide desde la junta superior de este tramo.
const equipos=[
  {id:'46S10', nombre:'Anulación ATP', control:'modo', lineas:['ANULACIÓN','ATP','46S10'], x:.302, y:.198, placaY:.106,
    ancho:.108, alto:.105, placaAlto:.042, construir:T=>modoEspecial(T,{giroFrontal:0,placaAnulacion:true}),
    giro:{pieza:'accion',eje:'z',angulo:estado=>estado.modo*-Math.PI/3},
    perfil:[[0x888780,0,0,1,1,.018],[0x292827,0,-.045,.64,.65,.023],[0xb5a681,0,-.17,.085,.57,.03]]},
  {id:'10P01', nombre:'Voltímetro de tensión de batería', control:'tension', lineas:['VOLTÍMETRO','TENSIÓN BATERÍA','10P01'], x:.551, y:.175, placaY:.047,
    ancho:.196, alto:.179, placaAlto:.045, construir:T=>voltimetro(T,{medida:{valor:83},retroiluminado:true}),
    giro:{pieza:'aguja',eje:'z',angulo:estado=>-grados(estado.tension)*Math.PI/180},
    perfil:[[0x222120,0,0,1,1,.018],[0x664018,0,0,.785,.785,.022],[0xe6a638,0,.01,.49,.49,.025],[0x27211b,0,0,.19,.19,.027]]},
  {id:'06X02', nombre:'Enchufe A.C.', control:'tapaAbierta', lineas:['ENCHUFE A.C.','06X02'], x:.796, y:.171, placaY:.088,
    ancho:.109, alto:.119, placaAlto:.04, construir:T=>enchufe(T),
    giro:{pieza:'tapa-abatible',eje:'x',angulo:estado=>estado.tapaAbierta?-Math.PI/2:0},
    perfil:[[0xc6c0b4,0,0,1,1,.021],[0xf0ebe0,0,0,.86,.96,.027]]}
];

export function distribuirAccesoriosBT(ancho){
  const alto=.343*ancho;
  return {alto,piezas:equipos.map(equipo=>({
    ...equipo,x:equipo.x*ancho,y:alto-equipo.y*ancho,placaY:alto-equipo.placaY*ancho,
    ancho:equipo.ancho*ancho,alto:equipo.alto*ancho,placaAlto:equipo.placaAlto*ancho
  }))};
}

export async function montarAccesoriosBT(T,{ancho,accesorios}){
  const grupo=new T.Group();
  grupo.name='zona-inferior-bt';
  const {alto,piezas}=accesorios;
  function caja(nombre,color,x,y,z,w,h,d){
    const pieza=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:.48}));
    pieza.name=nombre;
    pieza.position.set(x,y,z);
    grupo.add(pieza);
  }
  caja('frente de la zona inferior',colorFrente,ancho/2,alto/2,-7,ancho-2,alto-2,12);
  for(const equipo of piezas){
    const {id,x,placaY,ancho:w,placaAlto:h,lineas}=equipo;
    caja('placa '+id,colorPlaca,x,placaY,.25,w,h,2);
    const canvas=document.createElement('canvas');
    canvas.width=512;
    canvas.height=Math.round(512*h/w);
    const ctx=canvas.getContext('2d');
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillStyle='#24201a';
    ctx.font=canvas.height/(lineas.length+1)+'px sans-serif';
    lineas.forEach((linea,i)=>ctx.fillText(linea,256,(i+1)*canvas.height/(lineas.length+1),430));
    for(const px of [22,490]){
      ctx.beginPath();
      ctx.arc(px,canvas.height/2,8,0,Math.PI*2);
      ctx.fillStyle='#827569';
      ctx.fill();
    }
    const mapa=new T.CanvasTexture(canvas);
    mapa.colorSpace=T.SRGBColorSpace;
    const rotulo=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({
      map:mapa,transparent:true,depthWrite:false
    }));
    rotulo.position.set(x,placaY,1.3);
    grupo.add(rotulo);
  }
  // Los constructores de biblioteca pueden cargar sus texturas de forma asíncrona.
  const resultados=await Promise.allSettled(piezas.map(async equipo=>{
    const modelo=await equipo.construir(T);
    const limites=new T.Box3().setFromObject(modelo);
    const dimensiones=limites.getSize(new T.Vector3());
    const centro=limites.getCenter(new T.Vector3());
    const escala=Math.min(equipo.ancho/dimensiones.x,equipo.alto/dimensiones.y);
    modelo.scale.setScalar(escala);
    modelo.position.set(equipo.x-centro.x*escala,equipo.y-centro.y*escala,-limites.min.z*escala);
    modelo.name=equipo.id;
    grupo.add(modelo);
    const {pieza,eje,angulo}=equipo.giro;
    return {rotacion:modelo.getObjectByName(pieza).rotation,eje,angulo};
  }));
  const giros=resultados.filter(resultado=>resultado.status==='fulfilled').map(resultado=>resultado.value);
  function transicion(estado){
    const cambios=giros.map(({rotacion,eje,angulo})=>({
      rotacion,eje,inicio:rotacion[eje],fin:angulo(estado)
    }));
    return t=>{
      for(const {rotacion,eje,inicio,fin} of cambios)rotacion[eje]=T.MathUtils.lerp(inicio,fin,t);
    };
  }
  return {grupo,transicion,errores:resultados.filter(resultado=>resultado.status==='rejected').map(resultado=>resultado.reason)};
}

export function instanciarAccesoriosBT(distribucion,agregar,proyectarX,proyectarY,s){
  const {ancho,accesorios}=distribucion;
  if(!accesorios)return;
  agregar(colorFrente,0,proyectarY(accesorios.alto/2),.0004,
    (ancho-2)*s,(accesorios.alto-2)*s,.001);
  for(const {x,y,ancho:w,alto:h,placaY,placaAlto,perfil} of accesorios.piezas){
    agregar(colorPlaca,proyectarX(x),proyectarY(placaY),.0015,w*s,placaAlto*s,.001);
    for(const [color,dx,dy,anchoRelativo,altoRelativo,z] of perfil){
      agregar(color,proyectarX(x+dx*w),proyectarY(y+dy*h),z*w*s,
        w*anchoRelativo*s,h*altoRelativo*s,.002);
    }
  }
}
