// Milímetros relativos al centro del montaje. +Z local mira hacia el exterior.
export function construirSalon({m,a,caja,cilindro}){
  const fondo=0x293b4a, metal=0xbecad1;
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
