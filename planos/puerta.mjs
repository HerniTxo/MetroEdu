// Geometría local en milímetros. Los detalles sin cota son aproximados.
import {plataCarroceria as claro, colorInteriorPuerta, caraExteriorPuerta} from './modelos-puerta.mjs';
import {negroCarroceria as negro, franjaLateral} from '../models/librea-tren.mjs';
const acero=0x667380, oscuro=0x303b46;
const naranja=0xf02c20;
const lados=[-1,1];

import {crearVentana} from '../models/ventana.mjs';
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

export const ventanaPuertaCabina={ancho:570,alto:1200,centroX:1495,centroY:2500};

function cabina(ctx) {
  const {T,forma,caja,material,a,simple}=ctx;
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
  const {ancho,alto,centroY}=ventanaPuertaCabina;
  const w=l-10, y=centroY-a.origen[2];
  const abajo=y-alto/2, arriba=y+alto/2;
  for(const [x,b,t,anchoPanel,nombre] of [
    [0,-h/2+5,abajo,w,'cabina'],
    [0,arriba,h/2-5,w,'cabina/dintel'],
    [-(w+ancho)/4,abajo,arriba,(w-ancho)/2,'cabina/jamba-e1'],
    [(w+ancho)/4,abajo,arriba,(w-ancho)/2,'cabina/jamba-e2']
  ]){
    const centro=(b+t)/2;
    identificar(pintarFranja(caja(claro,x,centro,28,anchoPanel,t-b,46),centro,t-b),nombre,nombre);
  }
  identificar(crearVentana(ctx,0,y,28,ancho,alto),'cabina/cristal','cabina · cristal');
  if (!simple) {
    identificar(caja(acero,0,-h/2+34,53,w-26,42,6),'cabina/perfil-inferior','cabina · perfil inferior');
    const yPerfil=h/2-19;
    const superior=pintarFranja(caja(claro,0,yPerfil,54,w-22,19,7),yPerfil,19,true);
    identificar(superior,'cabina/perfil-superior','cabina · perfil superior');
    for (const extremo of lados){
      const lateral=pintarFranja(caja(claro,extremo*(w/2-10),0,53,6,h-12,5),0,h-12,true);
      identificar(lateral,'cabina/perfil-lateral'+extremo,'cabina · perfil lateral'+extremo);
    }
    identificar(caja(oscuro,255,-430,72,32,175,45),'cabina/maneta','cabina · maneta');
  }
}

export function puerta(ctx){
  if(ctx.m.codigo==='cabina')return cabina(ctx);
  const {a,caja,g}=ctx;
  const {desde,hasta}=franjaLateral;
  const origen=a.origen[2];
  const exterior=caraExteriorPuerta;
  const interior=interiores.interior_envelope.interior_wall_half_width_y-g.half_width;
  const borde=a.largo/2-3;
  const inferior=origen-a.alto/2+4, superior=origen+a.alto/2;
  // El GLB sitúa el cristal en la mitad superior. Ajustar el hueco a
  // la franja del Aula deja el cristal más bajo que el de las ventanas del coche.
  const cristalAbajo=1990, cristalArriba=2980;
  const cristalCerca=96, cristalLejos=borde-45;
  for(const s of lados){
    const hoja=s<0?'hoja-a':'hoja-b';
    function tramo(nombre,color,l,r,b,t,z1,z2){
      const mesh=caja(color,s*(l+r)/2,(b+t)/2-origen,(z1+z2)/2,r-l,t-b,z2-z1);
      mesh.name=hoja+' · '+nombre;
      mesh.userData.componente=hoja+'/'+nombre;
      return mesh;
    }
    function panel(nombre,l,r,b,t){
      tramo(nombre,claro,l,r,b,t,interior,exterior);
      tramo(nombre+'-interior',colorInteriorPuerta,l,r,b,t,interior-1,interior);
      const abajo=Math.max(b,desde), arriba=Math.min(t,hasta);
      if(arriba>abajo) tramo(nombre+'-franja',negro,l,r,abajo,arriba,exterior,exterior+.6);
    }
    panel('panel-inferior',5,borde,inferior,cristalAbajo);
    panel('panel-superior',5,borde,cristalArriba,superior);
    panel('montante-central',5,cristalCerca,cristalAbajo,cristalArriba);
    panel('montante-lateral',cristalLejos,borde,cristalAbajo,cristalArriba);
    tramo('junta-central',negro,0,5,inferior,superior,interior,exterior);
    const luna=crearVentana(ctx,s*(cristalCerca+cristalLejos)/2,(cristalAbajo+cristalArriba)/2-origen,
      (interior+exterior)/2,cristalLejos-cristalCerca,cristalArriba-cristalAbajo);
    luna.userData.componente=hoja+'/cristal';
    tramo('banda-exterior',naranja,12,86,desde,hasta,exterior+.6,exterior+1.6);
    tramo('banda-interior',naranja,12,86,cristalAbajo,superior,interior-2,interior-1);
  }
}
