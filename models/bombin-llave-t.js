export function modelo(T,{giroFrontal=0}={}){
  const raiz=new T.Group();
  const rotor=new T.Group();
  rotor.name='accion';
  rotor.rotation.z=giroFrontal*Math.PI/180;
  raiz.add(rotor);

  const acero=new T.MeshStandardMaterial({color:0xbdbab1,roughness:.36,metalness:.65});
  const fondo=new T.MeshStandardMaterial({color:0x282722,roughness:.46,metalness:.25});
  function torno(perfil,material,padre,nombre){
    const pieza=new T.Mesh(new T.LatheGeometry(perfil.map(([r,z])=>new T.Vector2(r,z)),64),material);
    pieza.rotation.x=Math.PI/2;
    pieza.name=nombre;
    padre.add(pieza);
  }

  // Proporciones del alzado vectorizado, con radio exterior normalizado.
  torno([[0,-.16],[.99,-.16],[1,-.15],[1,-.07],[.98,-.04],
    [.76,.11],[.73,.12],[.57,.12],[.55,.105],[.55,-.075],[0,-.075]],
  acero,raiz,'Escudo fijo');
  torno([[0,-.074],[.54,-.074],[.54,-.04],[0,-.04]],fondo,rotor,'Fondo del bombín');
  torno([[0,-.04],[.106,-.04],[.106,.075],[.101,.083],[0,.083]],acero,rotor,'Tetón central');

  const grados=angulo=>angulo*Math.PI/180;
  const sector=new T.Shape();
  sector.absarc(0,0,250/480,grados(45),grados(-117),true);
  sector.lineTo(-58.44477/480,-146.79308/480);
  sector.absarc(0,0,158/480,grados(-111.7),grados(39.7),false);
  sector.closePath();
  const geometria=new T.ExtrudeGeometry(sector,{
    depth:.147,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:1,curveSegments:32
  });
  geometria.translate(0,0,-.04);
  for(const [i,angulo] of [0,Math.PI].entries()){
    const arco=new T.Mesh(geometria,acero);
    arco.name='Sector '+(i+1);
    arco.rotation.z=angulo;
    rotor.add(arco);
  }
  return raiz;
}
