import {cajaPanel,componente,superficie} from './instrumentacion.mjs';

export const maximoCaracteres=10;
const segmentos=[
  [7,5,29,5],[32,9,32,25],[32,35,32,51],[7,55,29,55],
  [4,35,4,51],[4,9,4,25],[7,30,15,30],[21,30,29,30],
  [8,10,14,24],[18,10,18,24],[28,10,22,24],
  [8,50,14,36],[18,36,18,50],[28,50,22,36]
];
const glifos={
  0:'012345',1:'12',2:'013467',3:'012367',4:'12567',
  5:'023567',6:'0234567',7:'012',8:'01234567',9:'0123567',
  A:'0124567',B:'012379C',C:'0345',D:'01239C',E:'034567',F:'04567',
  G:'023457',H:'124567',I:'039C',J:'1234',K:'456AD',L:'345',
  M:'12458A',N:'12458D',O:'012345',P:'014567',Q:'012345D',R:'014567D',
  S:'023567',T:'09C',U:'12345',V:'45AB',W:'1245BD',X:'8ABD',Y:'8AC',Z:'03AB'
};

export function ajustarCaracteres(cantidad){
  return Math.max(1,Math.min(maximoCaracteres,Math.trunc(Number(cantidad))||1));
}

export function ajustarValor(valor,cantidad){
  return String(valor??'').toUpperCase().replace(/[^A-Z0-9 ]/g,'').slice(0,ajustarCaracteres(cantidad));
}

export function modelo(T,{display:{caracteres,valor}}){
  const cantidad=ajustarCaracteres(caracteres);
  const contenido=ajustarValor(valor,cantidad);
  const ancho=cantidad*43+16, alto=76;
  const raiz=new T.Group();
  componente(raiz,cajaPanel(T,ancho+14,alto+14,14,0xa7a6a2,5),'Marco');
  const {plano,ctx,map}=superficie(T,ancho,alto,3);
  componente(raiz,plano,'Pantalla').position.z=1;
  ctx.fillStyle='#190709';
  ctx.fillRect(0,0,ancho,alto);
  ctx.lineWidth=4.5;
  ctx.lineCap='round';
  for(let i=0;i<cantidad;i++){
    const activos=glifos[contenido[i]]??'';
    for(const [j,[x1,y1,x2,y2]] of segmentos.entries()){
      const encendido=activos.includes(j.toString(14).toUpperCase());
      ctx.strokeStyle=encendido?'#ff3039':'#320f12';
      ctx.shadowColor='#ff1329';
      ctx.shadowBlur=encendido?7:0;
      const x=11+i*43;
      ctx.beginPath();
      ctx.moveTo(x+x1,8+y1);
      ctx.lineTo(x+x2,8+y2);
      ctx.stroke();
    }
  }
  map.needsUpdate=true;
  return raiz;
}
