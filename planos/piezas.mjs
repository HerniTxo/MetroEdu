import { puerta } from './puerta.mjs';
import { construirSalon } from './salon.mjs';
import { construirCabina } from './cabina.mjs';
// Geometría local en milímetros. Los detalles sin cota son aproximados.
const metal=0xc6ced4, claro=0xe9ecef, acero=0x667380, oscuro=0x303b46;
const negro=0x171f28, vidrio=0x2c4050, naranja=0xea580c;
const lados=[-1,1];

function montarEje(cilindro,g,simple,x) {
  const r=g.wheel_diameter_new/2;
  cilindro(acero,x,r,0,72,1720,'z');
  for (const s of lados) {
    const z=s*(g.track_gauge/2+56);
    cilindro(oscuro,x,r,z,r,112,'z');
    cilindro(acero,x,r,z-s*55,r+18,22,'z');
    cilindro(metal,x,r,z+s*59,r-42,14,'z');
    cilindro(oscuro,x,r,z+s*70,r-80,14,'z');
    cilindro(acero,x,r,z+s*95,143,90,'z');
    if (!simple) cilindro(metal,x,r,z+s*225,92,155,'z');
  }
  cilindro(acero,x,r,0,g.brake_disc_diameter/2,68,'z');
  if (!simple) for (const s of lados) cilindro(metal,x,r,s*36,187,10,'z');
}

function bogie({caja,cilindro,g,a,m,simple}) {
  for (const s of lados) {
    caja(oscuro,0,475,s*775,a.largo,245,230);
    cilindro(negro,0,720,s*g.secondary_suspension_bellows_spacing/2,225,230);
    cilindro(acero,0,850,s*g.secondary_suspension_bellows_spacing/2,235,38);
    caja(acero,s*540,520,0,210,220,1500);
    if (m.motorizado) cilindro(acero,s*720,415,s*180,175,580,'x');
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
  for (const s of lados) montarEje(cilindro,g,simple,s*g.bogie_wheelbase/2);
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
  if (tipo==='tren-pantografo') {
    caja(acero,0,32,0,l,64,w);
    for (const s of lados) {
      cilindro(oscuro,400,142,s*410,85,155);
      caja(oscuro,0,215,s*385,1850,90,90);
      barra(oscuro,[500,240,s*340],[-760,600,s*210],62);
      barra(acero,[-760,600,s*210],[300,900,s*460],44);
      caja(negro,300+s*115,935,0,60,30,1360);
    }
    cilindro(acero,300,900,0,25,1200,'z');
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
  if (m.objeto==='tren-panel-neumatico') {
    caja(acero,0,0,0,l,h,w).userData.componente='Panel Neumático';
    return;
  }
  if (m.objeto==='tren-bloque-neumatico') {
    const integrar=mesh=>{mesh.userData.integrado=true};
    integrar(caja(oscuro,0,h*.39,0,l,h*.22,w));
    for (const s of lados) integrar(caja(acero,s*l*.48,0,0,l*.04,h,w*.85));
    // El panel queda en el lado exterior (+Z). Las filas interiores recorren el ancho.
    for (const z of m.bomba?[-w*7/18]:[-w*7/18,-w/6,w/18]){
      integrar(cilindro(metal,0,-h*.04,z,Math.min(h*.42,w*.10),l*.88,'x'));
    }
    if(m.bomba){
      integrar(cilindro(oscuro,0,-h*.02,-w/18,h*.48,l*.76,'x'));
      integrar(caja(acero,0,h*.12,-w/18,l*.21,h*.27,h*.64));
    }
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

export function construirPieza(ctx) {
  if(ctx.m.zona==='armarios' || ctx.m.zona==='cabina') return construirCabina(ctx);
  if(ctx.m.modelo3d) return construirSalon(ctx);
  const {zona}=ctx.m;
  const construir={caja:puerta,cubierta:techo,bajos,bogies:bogie}[zona];
  construir(ctx);
}
