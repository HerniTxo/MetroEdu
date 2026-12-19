export function modelo(T,{giroFrontal=0,segmentos=24}={}){
  const raiz=new T.Group();
  const rotor=new T.Group();
  rotor.name='accion';
  rotor.rotation.z=giroFrontal*Math.PI/180;
  raiz.add(rotor);

  const acero=new T.MeshStandardMaterial({color:0xbdbab1,roughness:.36,metalness:.65});
  const fondo=new T.MeshStandardMaterial({color:0x282722,roughness:.46,metalness:.25});
  const grados=angulo=>angulo*Math.PI/180;

  // Proporciones del alzado vectorizado, simplificadas con radio exterior normalizado.
  const perfil=[[0,-.16],[1,-.16],[1,-.06],[.75,.12],[.56,.12],[.56,-.075]];
  const escudo=new T.Mesh(
    new T.LatheGeometry(perfil.map(([r,z])=>new T.Vector2(r,z)),segmentos),
    acero
  );
  escudo.rotation.x=Math.PI/2;
  escudo.name='Escudo fijo';
  raiz.add(escudo);

  const discoFondo=new T.Mesh(new T.CircleGeometry(.56,segmentos),fondo);
  discoFondo.position.z=-.04;
  discoFondo.name='Fondo del bombín';
  rotor.add(discoFondo);

  const teton=new T.Mesh(
    new T.CylinderGeometry(.104,.106,.12,Math.max(8,Math.round(segmentos/2))),
    acero
  );
  teton.rotation.x=Math.PI/2;
  teton.position.z=.02;
  teton.name='Tetón central';
  rotor.add(teton);

  const sector=new T.Shape();
  sector.absarc(0,0,250/480,grados(45),grados(-117),true);
  sector.lineTo(-58.44477/480,-146.79308/480);
  sector.absarc(0,0,158/480,grados(-111.7),grados(39.7),false);
  sector.closePath();
  const geometria=new T.ExtrudeGeometry(sector,{
    depth:.147,bevelEnabled:false,curveSegments:Math.max(6,Math.round(segmentos/3))
  });
  geometria.translate(0,0,-.04);
  for(const [i,angulo] of [0,Math.PI].entries()){
    const arco=new T.Mesh(geometria,acero);
    arco.name='Sector '+(i+1);
    arco.rotation.z=angulo-grados(54);
    rotor.add(arco);
  }
  return raiz;
}
