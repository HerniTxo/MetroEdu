import {cajaPanel,componente,superficie} from './instrumentacion.mjs';

const ancho=1000, alto=650;
const filas=[
  ['1','2','3'],['4','5','6'],['7','8','9'],['*','0','#'],
  ['TR','MU','TA'],['CA','PU','AC']
];
const coordenadasY=[112,198,283,368,488,574];

export function modelo(T){
  const raiz=new T.Group();
  function placa(nombre,w,h,color,radio,x=ancho/2,y=alto/2,z=0,fondo=5){
    const pieza=componente(raiz,cajaPanel(T,w,h,fondo,color,radio),nombre);
    pieza.position.set(x-ancho/2,alto/2-y,z);
    return pieza;
  }
  placa('Marco azul',ancho-4,alto-4,0x087bb5,13,ancho/2,alto/2,0,9);
  placa('Frontal negro',ancho-22,alto-22,0x202021,9,ancho/2,alto/2,2);
  placa('Perfil claro de pantalla',541,409,0xdedbd2,16,342,283,3);
  placa('Bisel de pantalla',529,397,0x141519,12,342,283,4);
  const pantalla=placa('Pantalla',503,371,0x172b32,8,342,283,5);
  pantalla.material.roughness=.28;

  const teclas=[];
  for(const [fila,rotulos] of filas.entries()){
    for(const [columna,rotulo] of rotulos.entries()){
      teclas.push({x:714+columna*85,y:coordenadasY[fila],rotulo});
    }
  }
  for(let i=0;i<6;i++)teclas.push({x:141+i*84,y:527,rotulo:''});

  function instanciar(nombre,lado,radio,z,material){
    const r=lado/2;
    const forma=new T.Shape()
      .moveTo(-r+radio,-r).lineTo(r-radio,-r).quadraticCurveTo(r,-r,r,-r+radio)
      .lineTo(r,r-radio).quadraticCurveTo(r,r,r-radio,r)
      .lineTo(-r+radio,r).quadraticCurveTo(-r,r,-r,r-radio)
      .lineTo(-r,-r+radio).quadraticCurveTo(-r,-r,-r+radio,-r);
    const geo=new T.ExtrudeGeometry(forma,{depth:3,curveSegments:2,bevelEnabled:false});
    const grupo=new T.InstancedMesh(geo,material,teclas.length);
    teclas.forEach(({x,y},i)=>grupo.setMatrixAt(i,
      new T.Matrix4().makeTranslation(x-ancho/2,alto/2-y,z)));
    componente(raiz,grupo,nombre);
  }
  instanciar('Cerquillos de las teclas',65,13,3,
    new T.MeshStandardMaterial({color:0xcac8c0,metalness:.32,roughness:.31}));
  instanciar('Teclas negras',55,10,7,
    new T.MeshStandardMaterial({color:0x101012,roughness:.35}));

  const {ctx,map,plano}=superficie(T,ancho,alto,1);
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.fillStyle='#f6f1e8';
  for(const {x,y,rotulo} of teclas){
    if(!rotulo)continue;
    ctx.font=rotulo.length===1?'bold 38px sans-serif':'bold 31px sans-serif';
    ctx.fillText(rotulo,x,y+1);
  }
  map.needsUpdate=true;
  componente(raiz,plano,'Rótulos de las teclas').position.z=10.2;

  const punto=new T.Mesh(new T.SphereGeometry(6.5,12,6),
    new T.MeshStandardMaterial({color:0x4d302c,roughness:.55}));
  punto.position.set(299,alto/2-427,2.2);
  punto.scale.z=.16;
  componente(raiz,punto,'Indicador del teclado');
  return raiz;
}
