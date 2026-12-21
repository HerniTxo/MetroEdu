const tinte=0x344354;

// Un solo cristal por vano. El generador comparte y libera su material.
export function crearVentana({caja,material},x,y,z,ancho,alto,fondo=4){
  const ventana=caja(tinte,x,y,z,ancho,alto,fondo);
  const cristal=material(tinte,'ventana-transparente');
  cristal.transparent=true;
  cristal.opacity=.27;
  cristal.depthWrite=false;
  cristal.userData.ventana=true;
  ventana.material=cristal;
  ventana.name='Ventana';
  return ventana;
}
