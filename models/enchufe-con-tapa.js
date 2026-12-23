import {montarPlacaRedondeada} from './selector-configurable.js';

export function modelo(T,{tapaAbierta=false}={}){
  const raiz=new T.Group();
  const blanco=new T.MeshStandardMaterial({color:0xf0ebe0,roughness:.45});
  const interior=new T.MeshStandardMaterial({color:0xc9c3b7,roughness:.68});
  const acero=new T.MeshStandardMaterial({color:0x706b62,metalness:.55,roughness:.44});
  const fondo=new T.MeshStandardMaterial({color:0x36332f,roughness:.85});
  const centroY=-.15;
  const bisagraY=.96;
  const bisagraZ=.49;

  function montar(geometria,material,nombre,padre,x=0,y=0,z=0){
    const pieza=new T.Mesh(geometria,material);
    pieza.name=nombre;
    pieza.position.set(x,y,z);
    padre.add(pieza);
    return pieza;
  }

  function circulo(x,y,radio){
    return new T.Path().absarc(x,y,radio,0,Math.PI*2,true);
  }

  const frente=new T.Shape()
    .moveTo(-.93,-1.06).lineTo(.93,-1.06).lineTo(.93,1.06).lineTo(-.93,1.06).closePath();
  frente.holes.push(circulo(0,centroY,.714));
  montar(new T.ExtrudeGeometry(frente,{depth:.38,bevelEnabled:false,curveSegments:12}),
    blanco,'Carcasa',raiz);
  const costados=new T.InstancedMesh(new T.BoxGeometry(.09,2.12,.22),blanco,2);
  costados.name='Costados del marco';
  for(const [i,x] of [-.885,.885].entries()){
    costados.setMatrixAt(i,new T.Matrix4().makeTranslation(x,0,.47));
  }
  raiz.add(costados);

  montar(new T.BoxGeometry(1.86,2.12,.065),fondo,'Fondo de la toma',raiz,0,0,.033);
  const cazoleta=new T.Shape();
  cazoleta.absarc(0,0,.716,0,Math.PI*2,false);
  for(const x of [-.29,.29])cazoleta.holes.push(circulo(x,0,.095));
  montar(new T.ExtrudeGeometry(cazoleta,{depth:.09,bevelEnabled:false,curveSegments:12}),
    interior,'Toma de dos polos',raiz,0,centroY,.15);

  const contactos=new T.InstancedMesh(new T.BoxGeometry(.14,.075,.17),acero,2);
  contactos.name='Contactos de tierra';
  for(const [i,y] of [centroY-.667,centroY+.667].entries()){
    contactos.setMatrixAt(i,new T.Matrix4().makeTranslation(0,y,.315));
  }
  raiz.add(contactos);

  const tornillos=new T.InstancedMesh(new T.CylinderGeometry(.075,.078,.026,12),acero,4);
  tornillos.name='Tornillos de fijación';
  let i=0;
  for(const x of [-.7,.7])for(const y of [-.86,.55]){
    const matriz=new T.Matrix4().makeRotationX(Math.PI/2);
    tornillos.setMatrixAt(i++,matriz.setPosition(x,y,.397));
  }
  raiz.add(tornillos);
  montar(new T.CylinderGeometry(.074,.074,1.54,16),interior,'Bisagra',raiz,0,bisagraY,.40)
    .rotation.z=Math.PI/2;

  const tapa=new T.Group();
  tapa.name='tapa-abatible';
  tapa.position.set(0,bisagraY,bisagraZ);
  tapa.rotation.x=tapaAbierta?-Math.PI/2:0;
  raiz.add(tapa);
  raiz.userData.pivotes=[tapa.name];
  montarPlacaRedondeada(T,tapa,1.66,2,.028,-.035,.13,blanco,'Tapa blanca',0,-.92);
  return raiz;
}
