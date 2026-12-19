export function modelo(T,{segmentos=20,sentido=1}={}){
  const raiz=new T.Group();
  const acero=new T.MeshStandardMaterial({color:0xb4b8bc,roughness:.34,metalness:.72});
  const oscuro=new T.MeshStandardMaterial({color:0x4b5158,roughness:.45,metalness:.55});

  // Escala 1 unidad = 100 mm; origen (0,0,0) en el eje de giro sobre la cara de montaje (+Z).
  const escudo=new T.Shape();
  const w=.22, top=.22, bot=-.64;
  escudo.absarc(0,top,w,0,Math.PI,false);
  escudo.lineTo(-w,bot);
  escudo.absarc(0,bot,w,Math.PI,0,false);
  escudo.closePath();

  const placaGeo=new T.ExtrudeGeometry(escudo,{
    depth:.05,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:1,
    curveSegments:Math.max(8,Math.round(segmentos*.75))
  });
  const placa=new T.Mesh(placaGeo,acero);
  placa.name='Escudo';
  raiz.add(placa);

  const rosetaGeo=new T.CylinderGeometry(.20,.21,.11,segmentos);
  rosetaGeo.rotateX(Math.PI/2);
  const roseta=new T.Mesh(rosetaGeo,acero);
  roseta.name='Roseta';
  roseta.position.set(0,top,.09);
  raiz.add(roseta);

  const tornilloGeo=new T.CylinderGeometry(.032,.032,.02,Math.max(8,Math.round(segmentos/2)));
  tornilloGeo.rotateX(Math.PI/2);
  const tornillo=new T.Mesh(tornilloGeo,oscuro);
  tornillo.name='Tornillo';
  tornillo.position.set(0,bot+.05,.055);
  raiz.add(tornillo);

  // Palanca tubular en L con retorno suave hacia -X visto desde +Z.
  const curva=new T.CatmullRomCurve3([
    new T.Vector3(0,top,.10),
    new T.Vector3(0,top,.37),
    new T.Vector3(-.05*sentido,top,.44),
    new T.Vector3(-.22*sentido,top,.46),
    new T.Vector3(-1.02*sentido,top,.46),
    new T.Vector3(-1.12*sentido,top,.43),
    new T.Vector3(-1.16*sentido,top,.33)
  ]);
  const palanca=new T.Mesh(new T.TubeGeometry(curva,Math.max(12,segmentos),0.09,Math.max(8,Math.round(segmentos*.6)),false),acero);
  palanca.name='Palanca';
  raiz.add(palanca);

  const taponGeo=new T.SphereGeometry(.09,Math.max(8,Math.round(segmentos*.6)),Math.max(6,Math.round(segmentos*.4)));
  const tapon=new T.Mesh(taponGeo,acero);
  tapon.name='Punta';
  tapon.position.set(-1.16*sentido,top,.33);
  raiz.add(tapon);

  // Alinear el centro del eje (roseta) en y = 0 para facilitar el montaje.
  for(const hijo of raiz.children) hijo.position.y-=top;
  return raiz;
}
