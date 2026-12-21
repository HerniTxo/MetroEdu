import {componente,superficie} from './instrumentacion.mjs';

// Proporciones aproximadas en mm. La base está en Y=0 y el rótulo mira hacia +Z.
export function modelo(T){
  const raiz=new T.Group();
  const rojo=new T.MeshStandardMaterial({color:0xc92512,roughness:.29,metalness:.18});
  const negro=new T.MeshStandardMaterial({color:0x202223,roughness:.6});
  const laton=new T.MeshStandardMaterial({color:0xb38a4a,roughness:.4,metalness:.6});
  const metal=new T.MeshStandardMaterial({color:0xbfc4c6,roughness:.38,metalness:.6});

  function malla(nombre,geometria,material,x=0,y=0,z=0){
    const pieza=componente(raiz,new T.Mesh(geometria,material),nombre);
    pieza.position.set(x,y,z);
    return pieza;
  }
  function perfil(nombre,puntos,material){
    const vertices=puntos.map(([radio,altura])=>new T.Vector2(radio,altura));
    return malla(nombre,new T.LatheGeometry(vertices,24),material);
  }
  perfil('Depósito',[
    [0,8],[66,8],[77,12],[82,24],[82,283],[81,300],
    [77,311],[68,321],[55,330],[38,339],[26,346],[26,365],[0,365]
  ],rojo);
  perfil('Base',[[0,0],[74,0],[82,3],[85,8],[85,22],[82,27],[0,27]],negro);
  malla('Válvula',new T.CylinderGeometry(23,25,24,16),laton,0,370);
  malla('Boquilla',new T.CylinderGeometry(9,11,30,12),negro,-30,373).rotation.z=Math.PI/2;

  function mango(nombre,forma){
    const geometria=new T.ExtrudeGeometry(forma,{depth:12,bevelSize:1.5,bevelThickness:1.5,bevelSegments:1,curveSegments:4});
    return malla(nombre,geometria,negro,0,0,-6);
  }
  const palanca=new T.Shape();
  palanca.moveTo(-18,380).lineTo(-18,390).quadraticCurveTo(10,410,34,417)
    .lineTo(88,437).quadraticCurveTo(97,440,96,434)
    .lineTo(35,404).lineTo(20,384).closePath();
  mango('Palanca superior',palanca);
  const empunadura=new T.Shape();
  empunadura.moveTo(6,391).quadraticCurveTo(22,378,48,373)
    .quadraticCurveTo(78,366,99,337).quadraticCurveTo(101,328,94,332)
    .quadraticCurveTo(77,355,50,360).quadraticCurveTo(16,365,3,378).closePath();
  mango('Empuñadura',empunadura);
  malla('Pasador',new T.CylinderGeometry(5,5,20,12),metal,11,393).rotation.x=Math.PI/2;
  malla('Precinto',new T.CylinderGeometry(6.5,6.5,3,12),rojo,11,393,11).rotation.x=Math.PI/2;
  malla('Caja del manómetro',new T.CylinderGeometry(17,17,10,20),metal,5,365,25).rotation.x=Math.PI/2;

  const esfera=superficie(T,32,32,3);
  const dial=esfera.ctx;
  dial.fillStyle='#eeeae0';
  dial.beginPath();
  dial.arc(16,16,15,0,2*Math.PI);
  dial.fill();
  dial.lineWidth=3;
  for(const [color,inicio,fin] of [['#b62a1d',-2.7,-2],['#40834b',-2,-1.15],['#b62a1d',-1.15,-.44]]){
    dial.strokeStyle=color;
    dial.beginPath();
    dial.arc(16,16,11,inicio,fin);
    dial.stroke();
  }
  dial.strokeStyle='#373433';
  dial.lineWidth=1.5;
  dial.beginPath();
  dial.moveTo(16,19);
  dial.lineTo(18,9);
  dial.stroke();
  componente(raiz,esfera.plano,'Manómetro').position.set(5,365,30.2);

  const ancho=196, alto=183, radio=82.3, angulo=ancho/radio;
  const etiqueta=superficie(T,ancho,alto,1.5);
  const papel=etiqueta.ctx;
  papel.fillStyle='#f2eade';
  papel.fillRect(0,0,ancho,alto);
  papel.fillStyle='#a92c20';
  papel.fillRect(0,0,ancho,8);
  papel.fillRect(0,alto-13,ancho,13);
  papel.textAlign='center';
  papel.font='bold 22px sans-serif';
  papel.fillText('EXTINTOR',ancho/2,44);
  papel.font='bold 12px sans-serif';
  papel.fillText('DE INCENDIOS',ancho/2,64);
  papel.fillRect(64,84,68,4);
  papel.fillRect(78,102,40,37);
  papel.fillStyle='#f2eade';
  papel.fillRect(93,112,10,18);
  papel.fillRect(92,109,13,3);
  etiqueta.plano.geometry.dispose();
  etiqueta.plano.geometry=new T.CylinderGeometry(radio,radio,alto,16,1,true,-angulo/2,angulo);
  etiqueta.plano.material.transparent=false;
  componente(raiz,etiqueta.plano,'Etiqueta').position.y=180;
  return raiz;
}
