import {montarTiradores} from './tiradores-bogie.mjs';
import {construirPulsadorPuerta} from '../models/pulsador-puerta.mjs';
import { puerta } from './puerta.mjs';
import { construirSalon } from './salon.mjs';
import { construirCabina } from './cabina.mjs';
import { construirBloqueNeumatico } from '../models/bloque-neumatico.mjs';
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
    if (!simple) {
      cilindro(metal,x,r,z+s*59,r-42,14,'z');
      cilindro(oscuro,x,r,z+s*70,r-80,14,'z');
      cilindro(acero,x,r,z+s*95,143,90,'z');
      cilindro(metal,x,r,z+s*225,92,155,'z');
    }
  }
  cilindro(acero,x,r,0,g.brake_disc_diameter/2,68,'z');
  if (!simple) for (const s of lados) cilindro(metal,x,r,s*36,187,10,'z');
}

function bogie(ctx) {
  const {caja,cilindro,g,a,m,simple}=ctx;
  for (const s of lados) {
    caja(oscuro,0,475,s*775,a.largo,245,230);
    cilindro(negro,0,720,s*g.secondary_suspension_bellows_spacing/2,225,230);
    if (!simple) cilindro(acero,0,850,s*g.secondary_suspension_bellows_spacing/2,235,38);
    caja(acero,s*540,520,0,210,220,1500);
    if (m.motorizado) cilindro(acero,s*720,415,s*180,175,580,'x');
    for (const t of lados) {
      const x=t*g.bogie_wheelbase/2;
      caja(acero,x,425,s*810,380,325,255);
      if (!simple) {
        cilindro(oscuro,x,420,s*949,124,36,'z');
        cilindro(metal,x,420,s*970,70,20,'z');
        for (const k of lados) cilindro(negro,x+k*285,590,s*775,89,205);
      }
    }
  }
  for (const s of lados) montarEje(cilindro,g,simple,s*g.bogie_wheelbase/2);
  montarTiradores(ctx);
}

const cofresVentilados = new Set([
  'tren-traccion-500', 'tren-traccion-550', 'tren-traccion-600',
  'tren-caux', 'tren-14u01', 'tren-inv2', 'tren-resistor-uf'
]);

function bajos({caja,cilindro,rejilla,a,m,simple}) {
  const {largo:l,alto:h,ancho:w}=a;
  caja(acero,0,0,0,l,h,w);
  if(!cofresVentilados.has(m.objeto)){
    for (const lado of lados) caja(oscuro,0,0,lado*(w/2-4),l*.96,h*.82,12);
    return;
  }
  const cantidad=simple?1:Math.max(1,Math.floor(l/580));
  const modulo=l*.96/cantidad;
  const alto=h*.75;
  const marco=Math.min(14,alto*.08,modulo*.07);
  const paso=(alto-2*marco)/(simple?4:6);
  const fondo=10;
  for (const s of lados) {
    for (let i=0;i<cantidad;i++) {
      const x=(i+.5-cantidad/2)*modulo;
      const panel=rejilla(x,0,s*(w/2+fondo),s<0?Math.PI:0,{
        ancho:modulo*.96,alto,marco,paso,espesor:paso*.4,fondo,metal,sombra:negro
      });
      panel.name='Rejilla · lado '+(s<0?'derecho':'izquierdo')+' · '+(i+1);
    }
  }
}

export function construirPieza(ctx) {
  if(ctx.m.objeto==='tren-bloque-neumatico') return construirBloqueNeumatico(ctx);
  if(ctx.m.zona==='armarios' || ctx.m.zona==='cabina') return construirCabina(ctx);
  if(ctx.m.hoja) return construirPulsadorPuerta(ctx);
  if(ctx.m.modelo3d) return construirSalon(ctx);
  const {zona}=ctx.m;
  const construir={caja:puerta,bajos,bogies:bogie}[zona];
  construir(ctx);
}
