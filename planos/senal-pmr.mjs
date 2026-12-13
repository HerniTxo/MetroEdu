const verde='#16704c';
const blanco=0xffffff;
const trazos=[
  [[0,-6],[1,1],[7,1],[11,8],[14,7]],
  [[1,-2],[7,-2]]
];

export function pintarPMR(svg,zona){
  const [a,b,c,d]=zona;
  const asientos=svg.querySelector('#seats_pmr');
  asientos?.querySelector(`rect[x="${a}"][y="${c}"]`)?.remove();
  asientos?.querySelector('circle[r="180"]')?.remove();
  const suelo=svg.querySelector('#shell_walls_windows');
  if(!suelo) return;
  function nodo(tag,atributos,padre=suelo){
    const n=svg.ownerDocument.createElementNS(svg.namespaceURI,tag);
    for(const [k,v] of Object.entries(atributos)) n.setAttribute(k,v);
    padre.append(n);
    return n;
  }
  nodo('rect',{x:a,y:c,width:b-a,height:d-c,fill:verde});
  const figura=nodo('g',{transform:`translate(${(a+b)/2} ${(c+d)/2}) scale(23)`});
  nodo('circle',{cx:0,cy:-9,r:2,fill:'#fff'},figura);
  nodo('circle',{cx:-2,cy:3,r:6,fill:'none',stroke:'#fff','stroke-width':1.6},figura);
  for(const puntos of trazos) nodo('polyline',{points:puntos.map(p=>p.join(',')).join(' '),
    fill:'none',stroke:'#fff','stroke-width':1.6,'stroke-linecap':'round','stroke-linejoin':'round'},figura);
}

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
