const verde='#16704c';
const blanco=0xffffff;
const trazos=[
  [[0,-6],[1,1],[7,1],[11,8],[14,7]],
  [[1,-2],[7,-2]]
];

export function revestirPMR(motor,base,zona,piso){
  const [a,b,c,d]=zona;
  const x=(a+b)/2,z=(c+d)/2;
  const {T,caja,cilindro,material}=motor.primitivas(base);
  caja(Number.parseInt(verde.slice(1),16),x,piso+.5,z,b-a,1,d-c);
  const punto=([u,v])=>[x+23*u,piso+2,z+23*v];
  cilindro(blanco,...punto([0,-9]),46,1);
  const aro=new T.Mesh(motor.forma('aro-pmr',()=>new T.TorusGeometry(.138,.0184,6,40)),material(blanco));
  aro.rotation.x=-Math.PI/2;
  aro.position.set(...punto([-2,3]).map(v=>v/1000));
  aro.scale.z=.05;
  base.add(aro);
  for(const trazo of trazos) for(let i=1;i<trazo.length;i++){
    const a=punto(trazo[i-1]),b=punto(trazo[i]);
    // La pintura usa una malla horizontal fina, a ras de suelo.
    const trazoPlano=caja(blanco,(a[0]+b[0])/2,piso+2,(a[2]+b[2])/2,
      Math.hypot(b[0]-a[0],b[2]-a[2]),1,36.8);
    trazoPlano.rotation.y=-Math.atan2(b[2]-a[2],b[0]-a[0]);
  }
}
