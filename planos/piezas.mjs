import { construirSalon } from './salon.mjs';
import { construirCabina } from './cabina.mjs';
// Geometría local en milímetros. Los detalles sin cota son aproximados.
const metal=0xc6ced4, claro=0xe9ecef, acero=0x667380, oscuro=0x303b46;
const negro=0x171f28, vidrio=0x2c4050, naranja=0xea580c;
const lados=[-1,1];

function puerta({caja,a,m,simple}) {
  const {largo:l,alto:h}=a;
  const cabina=m.codigo==='cabina';
  caja(negro,0,0,5,l,h,16);
  for (const s of cabina ? [0] : lados) {
    const x=s*l/4, w=cabina ? l:l/2;
    const ventana=cabina ? 570:425, alto=cabina ? 1200:1070;
    const cx=cabina ? 0:s*302.5, cy=cabina ? 365:410;
    const hoja=caja(claro,x,0,28,w-10,h-10,46);
    hoja.name=cabina ? 'cabina' : s<0 ? 'hoja-a':'hoja-b';
    caja(negro,cx,cy,53,ventana+18,alto+18,10);
    caja(vidrio,cx,cy,59,ventana,alto,6);
    if (!cabina) caja(naranja,s*37.5,425,54,55,1200,8);
    if (!simple) {
      caja(acero,x,-h/2+34,53,w-26,42,6);
      caja(metal,x,h/2-19,54,w-22,19,7);
      caja(negro,cx,cy,-5,ventana+18,alto+18,8);
      caja(vidrio,cx,cy,-11,ventana,alto,6);
      caja(claro,x,0,-3,w-10,h-10,2);
      for (const extremo of lados) caja(acero,x+extremo*(w/2-10),0,53,6,h-12,5);
      if (cabina) caja(oscuro,255,-430,72,32,175,45);
    }
  }
}

function eje({cilindro,g,simple,m}) {
  const r=g.wheel_diameter_new/2;
  const remolque=m.coche.endsWith('-r5');
  cilindro(acero,0,0,0,72,1720,'z');
  for (const s of lados) {
    const z=s*(g.track_gauge/2+56);
    cilindro(oscuro,0,0,z,r,112,'z');
    cilindro(acero,0,0,z-s*55,r+18,22,'z');
    cilindro(metal,0,0,z+s*59,r-42,14,'z');
    cilindro(oscuro,0,0,z+s*70,r-80,14,'z');
    cilindro(acero,0,0,z+s*95,143,90,'z');
    if (!simple) cilindro(metal,0,0,z+s*225,92,155,'z');
  }
  for (const z of remolque ? [-300,300] : [0]) {
    cilindro(acero,0,0,z,g.brake_disc_diameter/2,68,'z');
    if (!simple) for (const s of lados) cilindro(metal,0,0,z+s*36,187,10,'z');
  }
}

function bogie({caja,cilindro,g,a,m,simple}) {
  for (const s of lados) {
    caja(oscuro,0,475,s*775,a.largo,245,230);
    cilindro(negro,0,720,s*g.secondary_suspension_bellows_spacing/2,225,230);
    cilindro(acero,0,850,s*g.secondary_suspension_bellows_spacing/2,235,38);
    caja(acero,s*540,520,0,210,220,1500);
    if (m.objeto!=='tren-trailer-r') cilindro(acero,s*720,415,s*180,175,580,'x');
    for (const t of lados) {
      const x=t*g.bogie_wheelbase/2;
      caja(acero,x,425,s*810,380,325,255);
      cilindro(oscuro,x,420,s*949,124,36,'z');
      if (!simple) {
        cilindro(metal,x,420,s*970,70,20,'z');
        for (const k of lados) cilindro(negro,x+k*285,590,s*775,89,205);
      }
    }
  }
  if (m.objeto==='tren-motor-b1') caja(oscuro,-a.largo/2+55,218,0,110,220,1530);
}

function techo({caja,cilindro,barra,a,m,simple,g}) {
  const {largo:l,ancho:w}=a;
  const h=g.roof_shroud_top_z-g.roof_top_body_z;
  const tipo=m.objeto;
  if (tipo==='tren-uhf-antenna') {
    cilindro(oscuro,0,40,0,110,80);
    cilindro(negro,0,175,0,22,220);
    return;
  }
  if (tipo.startsWith('tren-panto-bay')) {
    caja(acero,0,32,0,l,64,w);
    for (const s of lados) {
      cilindro(oscuro,400,142,s*410,85,155);
      caja(oscuro,0,215,s*385,1850,90,90);
      barra(oscuro,[500,240,s*340],[-760,600,s*210],62);
      barra(acero,[-760,600,s*210],[300,900,s*460],44);
      caja(negro,300+s*115,935,0,60,30,1360);
    }
    cilindro(acero,300,900,0,25,1200,'z');
    cilindro(oscuro,-l/2+180,225,0,85,350);
    return;
  }
  caja(metal,0,h/2,0,l,h,w);
  if (tipo.startsWith('tren-hvac')) {
    for (const s of lados) for (const t of lados) {
      const x=s*l*.18,z=t*w*.232,r=w*.19;
      cilindro(oscuro,x,h,z,r,15);
      cilindro(acero,x,h+15,z,r*.26,25);
      if (!simple) for (let i=0;i<8;i++) {
        const ang=i*Math.PI/4;
        caja(acero,x+Math.cos(ang)*r*.55,h+11,z+Math.sin(ang)*r*.55,r*.71,8,66).rotation.y=-ang;
      }
    }
  } else if (tipo!=='tren-smooth-shroud') {
    const n=tipo==='tren-cab-ac-louver'?5:simple?6:Math.floor(l/94);
    caja(oscuro,0,h,0,l*.91,8,w*.86);
    for(let i=0;i<n;i++) caja(acero,((i+.5)/n-.5)*l*.91,h+7,0,l*.44/n,10,w*.84);
  }
}

function bajos({caja,cilindro,a,m,simple}) {
  const {largo:l,alto:h,ancho:w}=a;
  if (m.objeto.startsWith('tren-bloque-')) {
    caja(oscuro,0,h*.36,0,l,h*.28,w);
    for (const s of lados) caja(acero,s*(l/2-40),0,0,80,h,w);
    for (const z of [w*.12,w*.31]) cilindro(metal,0,0,z,h*.42,l*.79,'x');
    caja(acero,0,-h*.1,-w*.26,l*.86,h*.8,w*.46);
    caja(oscuro,0,-h*.1,-w*.49,l*.78,h*.69,20);
    return;
  }
  caja(acero,0,0,0,l,h,w);
  for (const s of lados) {
    caja(oscuro,0,0,s*(w/2-4),l*.96,h*.82,12);
    if (simple) continue;
    const n=Math.max(1,Math.floor(l/580));
    for (let i=0;i<n;i++) {
      const x=l*((i+.5)/n-.5)*.96;
      caja(acero,x,0,s*(w/2+4),l*.94/n,h*.75,9);
      for (let j=-2;j<=2;j++) caja(oscuro,x,j*h*.11,s*(w/2+10),l*.63/n,h*.044,5);
    }
  }
}

function union({caja,cilindro,a,m,simple,g}) {
  if (a.largo) {
    const n=simple?3:8;
    for (const s of lados) {
      caja(negro,s*(a.ancho/2-100),0,0,200,a.alto,a.largo);
      caja(negro,0,s*(a.alto/2-100),0,a.ancho,200,a.largo);
      for (let i=0;i<n;i++) caja(oscuro,s*(a.ancho/2-5),0,a.largo*((i+.5)/n-.5),55,a.alto,22);
    }
  } else if (m.objeto==='tren-scharfenberg') {
    const l=g.scharfenberg_extended_protrusion;
    cilindro(oscuro,0,0,(l-120)/2,102,l-120,'z');
    caja(acero,0,0,l-106,420,290,160);
    cilindro(oscuro,95,0,l-14,80,24,'z');
    cilindro(metal,-95,0,l-16,64,32,'z');
  } else {
    const l=g.inter_car_gap/2;
    cilindro(acero,0,0,l/2,110,l,'z');
    caja(oscuro,0,-146,l/2,420,85,l-60);
  }
}

export function construirPieza(ctx) {
  if(ctx.m.zona==='armarios' || ctx.m.zona==='cabina') return construirCabina(ctx);
  if(ctx.m.modelo3d) return construirSalon(ctx);
  const {zona,padre}=ctx.m;
  const construir={caja:puerta,cubierta:techo,bajos,bogies:padre?eje:bogie,uniones:union}[zona];
  construir(ctx);
}
