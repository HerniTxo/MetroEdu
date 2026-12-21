// Perfiles aproximados en mm. La superficie de montaje está en Z=0.
function torneado(T,raiz,nombre,perfil,material,segmentos=24){
  const geometria=new T.LatheGeometry(perfil.map(([radio,z])=>new T.Vector2(radio,z)),segmentos);
  geometria.rotateX(Math.PI/2);
  const malla=new T.Mesh(geometria,material);
  malla.name=nombre;
  raiz.add(malla);
  return malla;
}

function crearRanurasRejilla(T,z,material){
  const posiciones=[];
  const pasos=10;
  for(const [radio,desfase] of [[4,0],[6.55,Math.PI/7],[9.1,0],[11.3,Math.PI/7]]){
    const rInt=radio-.45,rExt=radio+.45;
    for(let i=0;i<3;i++){
      const inicio=i*2*Math.PI/3+desfase+.06;
      const arco=2*Math.PI/3-.12;
      for(let s=0;s<pasos;s++){
        const a0=inicio+arco*s/pasos;
        const a1=inicio+arco*(s+1)/pasos;
        const c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);
        posiciones.push(
          rInt*c0,rInt*s0,z, rExt*c0,rExt*s0,z, rExt*c1,rExt*s1,z,
          rInt*c0,rInt*s0,z, rExt*c1,rExt*s1,z, rInt*c1,rInt*s1,z
        );
      }
    }
  }
  const geometria=new T.BufferGeometry();
  geometria.setAttribute('position',new T.Float32BufferAttribute(posiciones,3));
  const normales=new Float32Array(posiciones.length);
  for(let i=2;i<normales.length;i+=3)normales[i]=1;
  geometria.setAttribute('normal',new T.BufferAttribute(normales,3));
  geometria.computeBoundingSphere();
  const malla=new T.Mesh(geometria,material);
  malla.name='Ranuras de la rejilla';
  return malla;
}

export function crearZumbadorRedondo(T){
  const raiz=new T.Group();
  const negro=new T.MeshStandardMaterial({color:0x242426,roughness:.48});
  const rejilla=new T.MeshStandardMaterial({color:0x303033,roughness:.4});
  const sombra=new T.MeshStandardMaterial({color:0x080809,roughness:.83});
  torneado(T,raiz,'Carcasa',[[0,-12],[11,-12],[12,-10],[12,0],[16,0],[17,1],[17,4.7],[15.6,6],[12.9,6],[12.5,4.4],[0,4.4]],negro,12);
  torneado(T,raiz,'Interior de la rejilla',[[0,4.5],[12.6,4.5],[12.6,4.9],[0,4.9]],sombra);
  torneado(T,raiz,'Borde de la rejilla',[[12,4.9],[13.2,4.9],[13.2,6.1],[12.3,6.6],[12,6.3],[12,4.9]],rejilla);
  torneado(T,raiz,'Abertura central',[[1.1,4.9],[2.5,4.9],[2.5,6.1],[1.7,6.5],[1.1,6.2],[1.1,4.9]],rejilla);
  raiz.add(crearRanurasRejilla(T,6.15,rejilla));
  return raiz;
}

const coloresPiloto=new Map([
  ['rojo',{lente:0xe42a14,apagado:0x700b12,luz:0xff1608}],
  ['verde',{lente:0x19a94d,apagado:0x0d4a25,luz:0x16e653}],
  ['amarillo',{lente:0xe5b524,apagado:0x795508,luz:0xffd21c}]
]);

function materialLente(T,colorPiloto,encendido){
  const color=coloresPiloto.get(colorPiloto)??coloresPiloto.get('rojo');
  return new T.MeshPhysicalMaterial({
    color:encendido?color.lente:color.apagado,
    emissive:color.luz,
    emissiveIntensity:encendido?.8:0,
    roughness:.25,clearcoat:1,clearcoatRoughness:.16
  });
}

export function crearPilotoRedondo(T,{aroMetalico=true,encendido=true,colorPiloto='rojo'}={}){
  const raiz=new T.Group();
  const cuerpo=new T.MeshStandardMaterial({color:0x2d2726,roughness:.55});
  const lente=materialLente(T,colorPiloto,encendido);
  torneado(T,raiz,'Cuerpo del piloto',[[0,-14],[10.5,-14],[11.2,-12],[11.2,0],[12.4,0],[12.4,2.1],[0,2.1]],cuerpo);
  if(aroMetalico){
    const acero=new T.MeshStandardMaterial({color:0xd9d3c7,metalness:.78,roughness:.32});
    torneado(T,raiz,'Aro metálico',[[12,0],[17.7,0],[18.2,.6],[18.2,1.9],[17.5,2.6],[12,2.6],[12,0]],acero);
  }
  const radio=11.9,base=2.6;
  const cupula=Array.from({length:8},(_,i)=>{
    const angulo=i*Math.PI/16;
    return [radio*Math.cos(angulo),base+radio*Math.sin(angulo)];
  });
  torneado(T,raiz,'Lente',[[0,1.7],[radio,1.7],...cupula,[0,base+radio]],lente);
  return raiz;
}

export function crearPilotoRedondoPequeno(T,{encendido=false,colorPiloto='rojo'}={}){
  const raiz=new T.Group();
  const cuerpo=new T.MeshStandardMaterial({color:0x2d2726,roughness:.55});
  const acero=new T.MeshStandardMaterial({color:0xd9d8d1,metalness:.8,roughness:.28});
  torneado(T,raiz,'Cuerpo del piloto',[[0,-7],[3.3,-7],[3.65,-6.5],[3.65,0],[4.5,0],[4.5,.4],[0,.4]],cuerpo);
  torneado(T,raiz,'Borde metálico',[[2.6,.3],[4.7,.3],[4.85,.45],[4.85,.75],[3.05,2.4],[2.87,2.53],[2.68,2.53],[2.6,2.35],[2.6,.3]],acero);
  torneado(T,raiz,'Lente',[[0,1.96],[2.64,1.96],[2.64,2.29],[2.56,2.39],[2.35,2.43],[0,2.48]],
    materialLente(T,colorPiloto,encendido));
  return raiz;
}

export function modelo(T,ficha){
  if(ficha.id==='piloto-redondo-pequeno')return crearPilotoRedondoPequeno(T,ficha);
  return 'aroMetalico' in ficha ? crearPilotoRedondo(T,ficha) : crearZumbadorRedondo(T);
}
