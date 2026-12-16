const metal=0xc6ced4;

export function encuadreArmario({armarioModular,lado},panel=false){
  const frontal=armarioModular.frente==='E1'?-Math.PI/2:lado==='izquierdo'?Math.PI:0;
  const giro=armarioModular.bisagra==='derecha' ? -.2 : .2;
  return panel?[frontal,0]:[frontal+giro,.17];
}

export function girarPuertaArmario(puerta,angulo){
  puerta.rotation.y=angulo;
  const lateral=puerta.getObjectByName('hoja-lateral');
  if(lateral) lateral.rotation.y=Math.PI/2*angulo/puerta.userData.anguloAbierto;
}

export function montarArmario({T,raiz,caja,m,panelBT},color,{ancho,alto,fondo,bisagra,frente,desplazamientoX,chaflan=0,plegable=false},tapa){
  if(frente==='E1') raiz.rotation.y=Math.PI/2;
  const x=ancho/2,z=fondo/2;
  caja(color,0,0,z-9,ancho,alto,18);
  for(const signo of [-1,1]){
    const recorte=signo<0?chaflan:0;
    if(!plegable || signo>0) caja(color,signo*(x-9),0,recorte/2,18,alto,fondo-recorte);
    if(chaflan) tapa([[-x,-z+chaflan],[-x+chaflan,-z],[x,-z],[x,z],[-x,z]],18,signo*(alto/2-9));
    else caja(color,0,signo*(alto/2-9),0,ancho,18,fondo);
  }
  if(chaflan) caja(color,-x+chaflan/2+7,0,-z+chaflan/2+7,Math.SQRT2*chaflan,alto,18).rotation.y=Math.PI/4;
  if(m.cuadroBT){
    const panel=panelBT(m.cuadroBT);
    panel.rotation.y=Math.PI;
    panel.position.set(chaflan/2000,0,(-z+115)/1000);
    raiz.add(panel);
  }
  const lado=bisagra==='izquierda'?1:-1;
  const pivote=new T.Group();
  pivote.name='puerta-armario';
  pivote.userData.componente='puerta-armario';
  pivote.userData.anguloAbierto=-lado*Math.PI*(desplazamientoX?.5:.56);
  const anchoPuerta=ancho-chaflan;
  pivote.position.set((chaflan/2+lado*(anchoPuerta/2-18))/1000,0,-z/1000);
  pivote.add(caja(color,lado*(18-anchoPuerta/2),0,0,anchoPuerta-36,alto-34,18));
  pivote.add(caja(metal,lado*(82-anchoPuerta),0,-21,22,190,28));
  pivote.children[0].userData.componente='puerta-armario/panel';
  pivote.children[1].userData.componente='puerta-armario/tirador';
  if(plegable){
    const lateral=new T.Group();
    lateral.name='hoja-lateral';
    lateral.position.set((-x+9)/1000-pivote.position.x,0,.018);
    const largo=fondo-36;
    const hoja=caja(color,0,0,largo/2,18,alto-34,largo);
    hoja.userData.componente='puerta-armario/lateral';
    lateral.add(hoja);
    pivote.add(lateral);
  }
  raiz.add(pivote);
}
