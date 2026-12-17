// Geometría local en milímetros. Los detalles sin cota son aproximados.
import {plataCarroceria as claro} from './modelos-puerta.mjs';
import {negroCarroceria as negro, franjaLateral} from '../models/librea-tren.mjs';
const acero=0x667380, oscuro=0x303b46;
const vidrio=0x2c4050, naranja=0xea580c;
const lados=[-1,1];

import interiores from '../datos/interiores.mjs';

function mapaFranja(T){
  // El mapa multiplica la plata base por el factor que da el negro de la carrocería.
  const plata=new T.Color(claro), oscuro=new T.Color(negro);
  const tinta=new T.Color().setRGB(oscuro.r/plata.r,oscuro.g/plata.g,oscuro.b/plata.b).convertLinearToSRGB();
  const negroPintado=[tinta.r,tinta.g,tinta.b].map(n=>Math.round(n*255));
  const blanco=[255,255,255,255], oscuroRGBA=[...negroPintado,255];
  const mapa=new T.DataTexture(new Uint8Array([...blanco,...oscuroRGBA,...oscuroRGBA,...blanco]),1,4);
  mapa.colorSpace=T.SRGBColorSpace;
  mapa.needsUpdate=true;
  return mapa;
}

export function puerta({T,forma,caja,material,a,m,simple,g}) {
  const {largo:l,alto:h}=a;
  function identificar(mesh,id,nombre){
    mesh.userData.componente=id;
    mesh.name=nombre;
  }
  function pintarFranja(mesh,y,alto,perfil=false){
    const centro=a.origen[2]+y;
    mesh.geometry=forma(`librea-puerta-${centro}-${alto}-${perfil}`,()=>{
      const geo=new T.BoxGeometry();
      const uv=geo.getAttribute('uv'), normal=geo.getAttribute('normal'), pos=geo.getAttribute('position');
      const {desde,hasta}=franjaLateral;
      for(let i=0;i<uv.count;i++){
        const altura=centro+pos.getY(i)*alto;
        const v=perfil||normal.getZ(i)===1?.25+(altura-desde)/(2*(hasta-desde)):0;
        uv.setXY(i,.5,v);
      }
      return geo;
    });
    mesh.material=material(claro,'librea-puerta',()=>mapaFranja(T));
    return mesh;
  }
  const cabina=m.codigo==='cabina';
  // Mantener un solo nodo por marco para conservar las referencias de revisión.
  function marco(mesh){
    if(cabina)return mesh;
    mesh.geometry=forma('marco-hueco',()=>{
      const borde=new T.Shape();
      borde.moveTo(-.5,-.5).lineTo(.5,-.5).lineTo(.5,.5).lineTo(-.5,.5).closePath();
      const hueco=new T.Path();
      hueco.moveTo(-.485,-.49).lineTo(-.485,.49).lineTo(.485,.49).lineTo(.485,-.49).closePath();
      borde.holes.push(hueco);
      return new T.ExtrudeGeometry(borde,{depth:1,bevelEnabled:false}).translate(0,0,-.5);
    });
    return mesh;
  }
  if(!cabina&&!simple){
    const z=interiores.interior_envelope.interior_wall_half_width_y-g.half_width;
    identificar(marco(caja(negro,0,0,z-8,1240,2050,18)),'marco-interior','marco interior');
    for(const lado of lados){
      const nombre=lado<0?'hoja-a':'hoja-b';
      identificar(caja(claro,lado*300,-10,z-20,588,2020,10),nombre+'/cara-interior',nombre+' · cara interior');
      identificar(caja(0x344354,lado*300,425,z-30,440,1000,12),nombre+'/luna-interior',nombre+' · luna interior');
    }
  }
  // El marco exterior tapa el canto del hueco cerca del plano de las hojas.
  identificar(marco(caja(negro,0,0,39,l,h,16)),'marco','marco');
  for (const s of cabina ? [0] : lados) {
    const x=s*l/4, w=cabina ? l:l/2;
    const ventana=cabina ? 570:425, alto=cabina ? 1200:1070;
    const cx=cabina ? 0:s*302.5, cy=cabina ? 365:410;
    const hoja=pintarFranja(caja(claro,x,0,28,w-10,h-10,46),0,h-10);
    hoja.name=cabina ? 'cabina' : s<0 ? 'hoja-a':'hoja-b';
    hoja.userData.componente=hoja.name;
    identificar(caja(negro,cx,cy,53,ventana+18,alto+18,10),hoja.name+'/junta',hoja.name+' · junta');
    identificar(caja(vidrio,cx,cy,59,ventana,alto,6),hoja.name+'/cristal',hoja.name+' · cristal');
    if (!cabina) identificar(caja(naranja,s*37.5,425,54,55,1200,8),hoja.name+'/banda',hoja.name+' · banda');
    if(s<0) identificar(caja(negro,-1,0,43,16,h-10,12),hoja.name+'/junta-central',hoja.name+' · junta central');
    if (!simple) {
      identificar(caja(acero,x,-h/2+34,53,w-26,42,6),hoja.name+'/perfil-inferior',hoja.name+' · perfil inferior');
      const yPerfil=h/2-19;
      const superior=pintarFranja(caja(claro,x,yPerfil,54,w-22,19,7),yPerfil,19,true);
      identificar(superior,hoja.name+'/perfil-superior',hoja.name+' · perfil superior');
      identificar(caja(negro,cx,cy,-5,ventana+18,alto+18,8),hoja.name+'/junta-interior',hoja.name+' · junta interior');
      identificar(caja(vidrio,cx,cy,-11,ventana,alto,6),hoja.name+'/cristal-interior',hoja.name+' · cristal interior');
      identificar(caja(claro,x,0,-3,w-10,h-10,2),hoja.name+'/panel-interior',hoja.name+' · panel interior');
      for (const extremo of lados){
        const lateral=pintarFranja(caja(claro,x+extremo*(w/2-10),0,53,6,h-12,5),0,h-12,true);
        identificar(lateral,hoja.name+'/perfil-lateral'+extremo,hoja.name+' · perfil lateral'+extremo);
      }
      if (cabina) identificar(caja(oscuro,255,-430,72,32,175,45),hoja.name+'/maneta',hoja.name+' · maneta');
    }
  }
}
