import {montarPlacaRedondeada} from './selector-configurable.js';

export function modelo(T,{giroFrontal=43,placaAnulacion=false}={}){
  const raiz=new T.Group();
  const giro=new T.Group();
  giro.name='accion';
  giro.position.y=-.23;
  giro.rotation.z=T.MathUtils.degToRad(giroFrontal);
  raiz.add(giro);

  const negro=new T.MeshStandardMaterial({color:0x20201f,roughness:.65});
  const plata=new T.MeshStandardMaterial({color:0xc8cbce,roughness:.42,metalness:.48});
  const acero=new T.MeshStandardMaterial({color:0xd9cbb3,roughness:.33,metalness:.68});
  const rojo=new T.MeshStandardMaterial({color:0xd41218,roughness:.5});
  const blanco=new T.MeshBasicMaterial({color:0xf5f2eb});
  montarPlacaRedondeada(T,raiz,2.06,2.06,.25,-.13,.10,negro,'Marco');
  montarPlacaRedondeada(T,raiz,1.96,1.96,.21,-.026,.023,plata,'Placa');

  function montar(geometria,material,nombre,padre=giro){
    const pieza=new T.Mesh(geometria,material);
    pieza.name=nombre;
    padre.add(pieza);
    return pieza;
  }
  function torno(perfil,material,nombre){
    const geometria=new T.LatheGeometry(perfil.map(([r,z])=>new T.Vector2(r,z)),24);
    montar(geometria,material,nombre).rotation.x=Math.PI/2;
  }
  torno([[0,.01],[.55,.01],[.55,.13],[.53,.20],[.506,.218],[0,.218]],negro,'Base negra');
  torno([[0,.217],[.345,.217],[.345,.24],[.323,.266],[.224,.266],[.21,.244],[0,.244]],acero,'Aro del bombín');

  const cara=new T.Shape();
  cara.absarc(0,0,.202,0,Math.PI*2,false);
  const ranura=new T.Path();
  ranura.moveTo(-.04,-.146).lineTo(-.04,.146).lineTo(.04,.146).lineTo(.04,-.146).closePath();
  cara.holes.push(ranura);
  const frontal=new T.ExtrudeGeometry(cara,{depth:.027,bevelEnabled:false,curveSegments:16});
  frontal.translate(0,0,.246);
  montar(frontal,acero,'Bombín');
  montar(new T.BoxGeometry(.083,.30,.008),negro,'Fondo de ranura').position.z=.247;

  function flecha(ancho,raizY,punta,z,material,nombre){
    const triangulo=new T.Shape();
    triangulo.moveTo(-ancho/2,raizY).lineTo(ancho/2,raizY).lineTo(0,punta).closePath();
    montar(new T.ShapeGeometry(triangulo),material,nombre).position.z=z;
  }
  if(placaAnulacion){
    montar(new T.PlaneGeometry(.072,.095),blanco,'Índice').position.set(0,.413,.220);
  }else{
    flecha(.19,.356,.495,.220,blanco,'Borde de flecha');
    flecha(.155,.365,.475,.221,rojo,'Flecha roja');
  }

  montar(new T.BoxGeometry(.045,.236,.34),acero,'Vástago de la llave').position.z=.416;
  const cabeza=new T.Shape();
  cabeza.absellipse(0,0,.226,.255,0,Math.PI*2,false);
  const orificio=new T.Path();
  orificio.absarc(.083,0,.086,0,Math.PI*2,true);
  cabeza.holes.push(orificio);
  const llave=new T.ExtrudeGeometry(cabeza,{depth:.041,bevelEnabled:true,
    bevelThickness:.006,bevelSize:.006,bevelSegments:1,curveSegments:12});
  llave.rotateY(-Math.PI/2);
  montar(llave,acero,'Cabeza de la llave').position.set(.0205,0,.71);

  const mapa=document.createElement('canvas');
  mapa.width=mapa.height=512;
  const ctx=mapa.getContext('2d');
  ctx.fillStyle='#151515';
  ctx.font='bold 43px sans-serif';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  if(placaAnulacion){
    ctx.fillText('0',256,58);
    ctx.fillText('1',426,140);
  }else{
    for(const [x,lineas] of [[121,['ATP / ATO','ACTIVOS']],[391,['MODO','ESPECIAL']]]){
      lineas.forEach((texto,i)=>ctx.fillText(texto,x,76+49*i,218));
    }
  }
  const textura=new T.CanvasTexture(mapa);
  textura.colorSpace=T.SRGBColorSpace;
  const rotulos=new T.MeshBasicMaterial({map:textura,transparent:true,depthWrite:false});
  montar(new T.PlaneGeometry(1.96,1.96),rotulos,'Rótulos fijos',raiz).position.z=.009;
  return raiz;
}
