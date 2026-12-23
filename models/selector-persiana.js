import {componente,superficie} from './instrumentacion.mjs';

export function modelo(T,{giroFrontal=0,posicionesGiro=[]}={}){
  const raiz=new T.Group();
  const negro=new T.MeshStandardMaterial({color:0x171719,roughness:.48});
  const empunadura=new T.MeshStandardMaterial({color:0x262625,roughness:.65});
  const metal=new T.MeshStandardMaterial({color:0xc2b59b,metalness:.43,roughness:.39,side:T.DoubleSide});

  const forma=new T.Shape();
  forma.moveTo(-1.11,0)
    .quadraticCurveTo(-1.22,0,-1.2,.11)
    .bezierCurveTo(-1.14,.72,-.63,1.18,0,1.18)
    .bezierCurveTo(.63,1.18,1.14,.72,1.2,.11)
    .quadraticCurveTo(1.22,0,1.11,0)
    .closePath();
  const placa=componente(raiz,new T.Mesh(new T.ExtrudeGeometry(forma,{
    depth:.025,bevelEnabled:true,bevelSize:.012,bevelThickness:.008,bevelSegments:1,curveSegments:6
  }),[negro,metal]),'placa');
  placa.position.z=-.033;
  placa.userData.zonaGiro=true;

  const rotulos=superficie(T,512,256,1);
  rotulos.plano.geometry.scale(2.432/512,1.216/256,1);
  componente(raiz,rotulos.plano,'rótulos de la placa').position.set(0,.608,.002);
  const {ctx}=rotulos;
  ctx.fillStyle='#eee9da';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.font='27px sans-serif';
  for(const {rotulo,grados} of posicionesGiro){
    const angulo=T.MathUtils.degToRad(grados);
    ctx.fillText(rotulo.toUpperCase(),256-Math.sin(angulo)*188,128+( .608-Math.cos(angulo)*.89)*256/1.216);
  }
  rotulos.map.needsUpdate=true;

  const perfil=[[.465,-.007],[.645,-.007],[.654,.045],[.629,.086],[.577,.111],[.465,.111],[.465,-.007]];
  const aro=new T.LatheGeometry(perfil.map(([r,z])=>new T.Vector2(r,z)),24);
  aro.rotateX(Math.PI/2);
  componente(raiz,new T.Mesh(aro,metal),'aro metálico');
  const giro=componente(raiz,new T.Group(),'accion');
  giro.rotation.z=T.MathUtils.degToRad(giroFrontal);

  const disco=new T.CylinderGeometry(.456,.46,.085,24);
  disco.rotateX(Math.PI/2);
  componente(giro,new T.Mesh(disco,negro),'disco').position.z=.081;

  const agarre=new T.Shape();
  agarre.moveTo(-.161,-.414).lineTo(.161,-.414)
    .quadraticCurveTo(.194,-.414,.194,-.375).lineTo(.158,.378)
    .quadraticCurveTo(.155,.418,.113,.418).lineTo(-.113,.418)
    .quadraticCurveTo(-.155,.418,-.158,.378).lineTo(-.194,-.375)
    .quadraticCurveTo(-.194,-.414,-.161,-.414);
  const mango=new T.ExtrudeGeometry(agarre,{
    depth:.216,bevelEnabled:true,bevelSize:.021,bevelThickness:.02,bevelSegments:1,curveSegments:4
  });
  componente(giro,new T.Mesh(mango,empunadura),'empuñadura').position.z=.116;
  componente(giro,new T.Mesh(new T.PlaneGeometry(.035,.22),
    new T.MeshStandardMaterial({color:0x454441,roughness:.68})),'índice')
    .position.set(0,.231,.357);
  return raiz;
}
