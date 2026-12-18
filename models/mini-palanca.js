export function modelo(T,{giroFrontal=-28}={}){
  const raiz=new T.Group();
  const pivote=new T.Group();
  pivote.name='accion';
  pivote.position.z=.19;
  pivote.rotation.x=T.MathUtils.degToRad(giroFrontal);
  raiz.add(pivote);

  const acero=new T.MeshStandardMaterial({color:0xc1bfb5,roughness:.36,metalness:.63});
  const negro=new T.MeshStandardMaterial({color:0x20211f,roughness:.61});
  function montar(geometria,material,padre,nombre){
    const pieza=new T.Mesh(geometria,material);
    pieza.name=nombre;
    padre.add(pieza);
    return pieza;
  }

  const perfil=[[0,-.16],[.73,-.16],[.77,-.13],[.77,-.04],[.74,0],
    [.57,0],[.57,.14],[.54,.18],[0,.18]];
  const base=new T.LatheGeometry(perfil.map(([r,z])=>new T.Vector2(r,z)),48);
  montar(base,acero,raiz,'Base metálica').rotation.x=Math.PI/2;

  const ranura=montar(new T.BoxGeometry(.24,.91,.008),negro,raiz,'Ranura');
  ranura.position.z=.183;

  const vastago=new T.CylinderGeometry(.104,.104,.32,24);
  vastago.rotateX(Math.PI/2);
  montar(vastago,acero,pivote,'Vástago').position.z=.12;

  // Silueta simplificada del mango de la referencia.
  const forma=new T.Shape();
  forma.moveTo(-.145,.24).lineTo(-.208,1.34)
    .quadraticCurveTo(-.218,1.45,-.12,1.48)
    .lineTo(.12,1.48).quadraticCurveTo(.218,1.45,.208,1.34)
    .lineTo(.145,.24).quadraticCurveTo(.14,.20,.09,.19)
    .lineTo(-.09,.19).quadraticCurveTo(-.14,.20,-.145,.24);
  const mango=new T.ExtrudeGeometry(forma,{depth:.20,bevelEnabled:true,
    bevelSize:.025,bevelThickness:.022,bevelSegments:2,curveSegments:8});
  mango.translate(0,0,-.10);
  mango.rotateX(Math.PI/2);
  montar(mango,negro,pivote,'Mango');
  return raiz;
}
