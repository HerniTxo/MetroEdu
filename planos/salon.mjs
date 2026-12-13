// Milímetros relativos al centro del montaje. +Z local mira hacia el exterior.
export function construirSalon({m,a,caja,cilindro,simple,g}){
  const fondo=0x293b4a, metal=0xbecad1, azul=0x1d4ed8;
  if(m.hoja){
    const exterior=g.half_width-Math.abs(a.origen[1])+65;
    const y=m.exterior.z-a.origen[2];
    if(simple){
      cilindro(0x24bd60,0,y,exterior,32,28,'z');
      return;
    }
    for(const [z,h,s] of [[exterior,y,1],[-38,0,-1]]){
      cilindro(fondo,0,h,z,43,20,'z');
      cilindro(metal,0,h,z+s*11,36,6,'z');
      cilindro(0x16c963,0,h,z+s*16,30,8,'z');
    }
    return;
  }
  if(m.objeto==='tren-interior-banco'){
    const sentido=m.sentido*(m.lado==='derecho'?-1:1);
    const suelo=-a.alto/2;
    caja(fondo,0,suelo+410,0,a.largo-40,80,a.ancho-36);
    for(const s of [-1,1]){
      const z=s*a.ancho/4;
      caja(0x3b82f6,0,suelo+475,z,a.largo,50,a.ancho/2-6);
      caja(azul,-sentido*(a.largo-110)/2,suelo+690,z,110,380,a.ancho/2-6);
      caja(metal,0,suelo+185,z,110,370,60);
    }
    return;
  }
  if(m.codigo==='pmr'){
    caja(0x70b9dd,0,2,0,a.largo,4,a.ancho);
    cilindro(0xf4fbff,0,5,0,180,3);
    cilindro(0x70b9dd,0,7,0,158,3);
    return;
  }
  if(m.codigo==='90S09'){
    caja(metal,0,0,-12,a.largo,a.alto,24);
    cilindro(azul,0,0,-30,32,18,'z');
    return;
  }
  const frente=-a.ancho/2;
  caja(metal,0,0,0,a.largo,a.alto,a.ancho);
  if(m.objeto==='tren-interior-interfono'){
    caja(0xc62628,0,64,frente-4,132,142,10);
    caja(0xffdeab,0,65,frente-18,104,28,24);
    for(let i=0;i<5;i++) caja(fondo,0,-40-i*17,frente-2,86,6,6);
  }else{
    caja(0xf0ad22,0,0,frente-3,130,236,8);
    cilindro(fondo,0,0,frente-10,32,14,'z');
    caja(0xd33428,0,0,frente-22,84,23,14);
  }
}
