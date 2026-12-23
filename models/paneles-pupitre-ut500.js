import {cajaPanel,superficie} from './instrumentacion.mjs';

const dimensiones = {
  'ikusi-ut500':[217,225],
  'tetra-ut500':[221,225],
  'iris-ut500':[231,236]
};

function rotulo(ctx, texto, x, y, tam, color, fuente='sans-serif') {
  ctx.fillStyle = color;
  ctx.font = 'bold ' + tam + 'px ' + fuente;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(texto,x,y);
}

function ikusi(ctx) {
  const reflejo = ctx.createLinearGradient(0,0,170,155);
  reflejo.addColorStop(0,'#262c31');
  reflejo.addColorStop(.68,'#121518');
  reflejo.addColorStop(1,'#353a40');
  for (const y of [10,112]) {
    ctx.fillStyle = '#0c1013';
    ctx.fillRect(10,y,135,94);
    ctx.fillStyle = reflejo;
    ctx.fillRect(15,y+4,125,86);
    ctx.fillStyle = '#5f1925';
    ctx.fillRect(155,y+18,18,23);
    ctx.fillStyle = '#c9c1a8';
    ctx.fillRect(180,y+19,15,16);
    rotulo(ctx,'MONITOR '+(y===10?1:2),176,y+10,7,'#e1dbca');
  }
  ctx.fillStyle = '#b97e1a';
  ctx.fillRect(178,48,17,14);
  ctx.fillStyle = '#c9c1a8';
  ctx.fillRect(181,100,14,12);
}

function tetra(ctx) {
  ctx.fillStyle = '#17191b';
  for (const [i, ancho] of [16,25,32,34,32,25,16].entries()) {
    ctx.fillRect(164-ancho/2,18+i*4,ancho,2);
  }
  const pantalla = ctx.createLinearGradient(0,64,126,194);
  pantalla.addColorStop(0,'#b1dae4');
  pantalla.addColorStop(1,'#82b5c8');
  ctx.fillStyle = '#11181b';
  ctx.fillRect(24,62,165,136);
  ctx.fillStyle = pantalla;
  ctx.fillRect(27,65,159,130);
  ctx.fillStyle = '#719cae';
  for (let i=0;i<5;i++) {
    ctx.fillRect(31,71+i*21,14,16);
    ctx.fillRect(146,71+i*21,33,16);
    ctx.fillRect(50+i*18,177,14,13);
  }
  rotulo(ctx,'Grupo GeneralTren',96,77,8,'#264656');
  rotulo(ctx,'11:28',95,127,23,'#264656');
}

function iris(ctx) {
  ctx.fillStyle = '#0e1218';
  ctx.fillRect(12,9,47,122);
  ctx.fillStyle = '#283139';
  ctx.fillRect(16,15,39,49);
  for(let i=0;i<12;i++){
    const x=18+i%3*12, y=71+Math.floor(i/3)*14;
    ctx.fillStyle = '#252b33';
    ctx.fillRect(x,y,11,11);
    rotulo(ctx,String((i+1)%10),x+5,y+5,7,'#e5e3d8');
  }
  ctx.fillStyle = '#842136';
  ctx.fillRect(18,138,27,10);
  ctx.fillStyle = '#224565';
  ctx.fillRect(78,33,128,100);
  ctx.fillStyle = '#4283a4';
  ctx.fillRect(81,36,122,94);
  ctx.fillStyle = '#244d70';
  ctx.fillRect(82,76,120,21);
  rotulo(ctx,'TERMINAL INACTIVO',142,82,8,'#bde9ed','monospace');
  rotulo(ctx,'(NO CABEZA)',142,92,7,'#bde9ed','monospace');
  ctx.fillStyle = '#243b61';
  ctx.beginPath();
  ctx.roundRect(16,164,188,47,5);
  ctx.fill();
  ctx.strokeStyle = '#cedae1';
  for(let i=0;i<28;i++){
    const x=20+i%14*13, y=169+Math.floor(i/14)*19;
    ctx.strokeRect(x,y,10,15);
  }
}

const dibujos = {'ikusi-ut500':ikusi, 'tetra-ut500':tetra, 'iris-ut500':iris};

export function modelo(T,{id}) {
  const [ancho,alto] = dimensiones[id];
  const raiz = new T.Group();
  const marco = cajaPanel(T,ancho,alto,13,0x414141,5);
  marco.name = 'Marco';
  const {plano,ctx,map} = superficie(T,ancho,alto,2);
  ctx.translate(4,4);
  dibujos[id](ctx);
  map.needsUpdate = true;
  plano.name = 'Frontal';
  plano.position.z = 1;
  raiz.add(marco,plano);
  return raiz;
}
