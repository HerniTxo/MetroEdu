import {cajaPanel,superficie} from './instrumentacion.mjs';

const dimensiones = {
  'ikusi-ut500':[217,225],
  'tetra-ut500':[221,225],
  'iris-ut500':[231,236],
  'ikusi-ut600':[360,225],
  'tetra-ut600':[245,170],
  'cosmos-ut600':[350,232]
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

function pantalla600(ctx, ancho, alto, fondo, titulo) {
  ctx.fillStyle='#14191d';
  ctx.fillRect(6,6,ancho-20,alto-20);
  ctx.fillStyle=fondo;
  ctx.fillRect(12,12,ancho-32,alto-32);
  rotulo(ctx,titulo,ancho/2,24,11,'#e5f3fc');
}

function esquemaTren(ctx, ancho, y) {
  ctx.strokeStyle='#a5d6ec';
  ctx.lineWidth=1.5;
  ctx.beginPath();
  ctx.roundRect(24,y,ancho-56,22,10);
  ctx.stroke();
  for(let i=1;i<4;i++){
    const x=24+i*(ancho-56)/4;
    ctx.strokeRect(x,y,1,22);
    ctx.fillStyle=i===3?'#49bc7c':'#d6b64e';
    ctx.fillRect(x-13,y+8,7,5);
  }
}

function ikusi600(ctx) {
  pantalla600(ctx,360,225,'#27353e','CCTV');
  esquemaTren(ctx,310,40);
  for(const x of [24,164]){
    ctx.fillStyle='#46525b';
    ctx.fillRect(x,80,134,88);
    ctx.strokeStyle='#adbbc5';
    ctx.strokeRect(x+4,84,126,80);
    ctx.beginPath();
    for(const lado of [-1,1]){
      ctx.moveTo(x+67+lado*54,163);
      ctx.lineTo(x+67+lado*17,104);
      ctx.lineTo(x+67+lado*54,90);
    }
    ctx.stroke();
    rotulo(ctx,x===24?'CÁMARA 1':'CÁMARA 2',x+67,180,8,'#e5f3fc');
  }
  for(const y of [63,90,117,144,171]){
    ctx.fillStyle='#587080';
    ctx.fillRect(313,y,22,17);
  }
  rotulo(ctx,'IKUSI',34,207,12,'#efc985');
}

function tetra600(ctx) {
  pantalla600(ctx,245,170,'#168fd3','Grupo GeneralTren');
  for(const x of [21,186]){
    ctx.fillStyle='#48ade4';
    for(let i=0;i<5;i++)ctx.fillRect(x,42+i*19,x===21?20:34,14);
  }
  rotulo(ctx,'20:36',122,88,26,'#102945');
}

function cosmos600(ctx) {
  pantalla600(ctx,350,232,'#21313e','CONDUCCIÓN');
  esquemaTren(ctx,350,38);
  ctx.fillStyle='#e49a42';
  ctx.fillRect(21,72,8,105);
  ctx.fillRect(310,86,8,76);
  for(const [fila,nombre] of ['AA','BCU','RADIO','ATB','COMP'].entries()){
    const y=82+fila*19;
    rotulo(ctx,nombre,54,y,9,'#d7e8f4');
    for(let columna=0;columna<4;columna++)rotulo(ctx,'OK',103+columna*52,y,8,'#a9d8bd');
  }
  ctx.strokeStyle='#a5d6ec';
  for(let i=0;i<7;i++)ctx.strokeRect(21+i*44,187,44,21);
}

const dibujos = {
  'ikusi-ut500':ikusi, 'tetra-ut500':tetra, 'iris-ut500':iris,
  'ikusi-ut600':ikusi600, 'tetra-ut600':tetra600, 'cosmos-ut600':cosmos600
};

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
