// Geometría local en milímetros. Los detalles sin cota son aproximados.
const metal=0xc6ced4, claro=0xe9ecef, acero=0x667380, oscuro=0x303b46;
const negro=0x171f28, vidrio=0x2c4050, naranja=0xea580c;
const lados=[-1,1];

import interiores from '../Planos_Interiores_3D/cotas_interiores_maestras.json' with {type:'json'};

export function puerta({caja,a,m,simple,g}) {
  const {largo:l,alto:h}=a;
  const cabina=m.codigo==='cabina';
  if(!cabina&&!simple){
    const z=interiores.interior_envelope.interior_wall_half_width_y-g.half_width;
    caja(negro,0,0,z-8,1240,2050,18).name='marco interior';
    for(const lado of lados){
      const nombre=lado<0?'hoja-a':'hoja-b';
      caja(0xd4d8dd,lado*300,-10,z-20,588,2020,10).name=nombre+' · cara interior';
      caja(0x344354,lado*300,425,z-30,440,1000,12).name=nombre+' · luna interior';
    }
  }
  caja(negro,0,0,5,l,h,16).name='marco';
  for (const s of cabina ? [0] : lados) {
    const x=s*l/4, w=cabina ? l:l/2;
    const ventana=cabina ? 570:425, alto=cabina ? 1200:1070;
    const cx=cabina ? 0:s*302.5, cy=cabina ? 365:410;
    const hoja=caja(claro,x,0,28,w-10,h-10,46);
    hoja.name=cabina ? 'cabina' : s<0 ? 'hoja-a':'hoja-b';
    caja(negro,cx,cy,53,ventana+18,alto+18,10).name=hoja.name+' · junta';
    caja(vidrio,cx,cy,59,ventana,alto,6).name=hoja.name+' · cristal';
    if (!cabina) caja(naranja,s*37.5,425,54,55,1200,8).name=hoja.name+' · banda';
    if (!simple) {
      caja(acero,x,-h/2+34,53,w-26,42,6).name=hoja.name+' · perfil inferior';
      caja(metal,x,h/2-19,54,w-22,19,7).name=hoja.name+' · perfil superior';
      caja(negro,cx,cy,-5,ventana+18,alto+18,8).name=hoja.name+' · junta interior';
      caja(vidrio,cx,cy,-11,ventana,alto,6).name=hoja.name+' · cristal interior';
      caja(claro,x,0,-3,w-10,h-10,2).name=hoja.name+' · panel interior';
      for (const extremo of lados) caja(acero,x+extremo*(w/2-10),0,53,6,h-12,5).name=hoja.name+' · perfil lateral'+extremo;
      if (cabina) caja(oscuro,255,-430,72,32,175,45).name=hoja.name+' · maneta';
    }
  }
}
