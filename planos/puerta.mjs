// Geometría local en milímetros. Los detalles sin cota son aproximados.
import {plataCarroceria as claro, colorInteriorPuerta, caraExteriorPuerta} from './modelos-puerta.mjs';
import {negroCarroceria as negro, franjaLateral} from '../models/librea-tren.mjs';
const acero=0x667380;
const naranja=0xf02c20;
const lados=[-1,1];

import {crearVentana} from '../models/ventana.mjs';
import {crearPegatina} from '../models/pegatina.js';
import {modelo as manillaPuerta} from '../models/manilla-puerta.js';
import {modelo as bombinLlaveT} from '../models/bombin-llave-t.js';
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
  const {T,raiz,forma,caja,material,a,simple,registrarRecurso}=ctx;
  const {largo:l,alto:h}=a;
  const w=l-10, zExt=caraExteriorPuerta, grosor=56, zInt=zExt-grosor;
  const pivote=new T.Group();
  pivote.name='puerta-cabina';
  pivote.userData.componente='puerta-cabina';
  pivote.userData.anguloAbierto=1.43;
  pivote.position.set(-w/2000,0,zInt/1000);
  raiz.add(pivote);
  function enHoja(mesh,id,nombre){
    mesh.userData.agrupar=false;
    mesh.userData.componente=id;
    mesh.name=nombre;
    pivote.add(mesh);
    return mesh;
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
  const y=centroY-a.origen[2];
  const abajo=y-alto/2, arriba=y+alto/2;
  for(const [x,b,t,anchoPanel,nombre] of [
    [0,-h/2+5,abajo,w,'cabina'],
    [0,arriba,h/2-5,w,'cabina/dintel'],
    [-(w+ancho)/4,abajo,arriba,(w-ancho)/2,'cabina/jamba-e1'],
    [(w+ancho)/4,abajo,arriba,(w-ancho)/2,'cabina/jamba-e2']
  ]){
    const centro=(b+t)/2;
    const altoPanel=t-b;
    enHoja(pintarFranja(caja(claro,x+w/2,centro,grosor/2,anchoPanel,altoPanel,grosor),centro,altoPanel),nombre,nombre);
    enHoja(caja(colorInteriorPuerta,x+w/2,centro,-.5,anchoPanel,altoPanel,1),nombre+'-interior',nombre+' · interior');
  }
  enHoja(crearVentana(ctx,w/2,y,grosor/2,ancho,alto),'cabina/cristal','cabina · cristal');
  if (!simple) {
    enHoja(caja(acero,w/2,-h/2+34,grosor+2,w-26,42,6),'cabina/perfil-inferior','cabina · perfil inferior');
    const yPerfil=h/2-19;
    const superior=pintarFranja(caja(claro,w/2,yPerfil,grosor+3,w-22,19,7),yPerfil,19,true);
    enHoja(superior,'cabina/perfil-superior','cabina · perfil superior');
    for (const extremo of lados){
      const lateral=pintarFranja(caja(claro,w/2+extremo*(w/2-10),0,grosor+2,6,h-12,5),0,h-12,true);
      enHoja(lateral,'cabina/perfil-lateral'+extremo,'cabina · perfil lateral'+extremo);
    }
    const xMando=w-75, yMando=-310;
    const manilla=manillaPuerta(T,{segmentos:10,sentido:-1});
    manilla.scale.setScalar(.1);
    manilla.position.set(xMando/1000,yMando/1000,-1/1000);
    manilla.rotation.y=Math.PI;
    manilla.traverse(n=>{
      if(!n.isMesh)return;
      n.userData.agrupar=false;
      n.userData.componente='cabina/manilla';
    });
    registrarRecurso?.(manilla);
    pivote.add(manilla);
    const bombin=bombinLlaveT(T,{segmentos:12});
    bombin.scale.setScalar(.015);
    bombin.position.set(xMando/1000,yMando/1000,(grosor+2.5)/1000);
    bombin.traverse(n=>{
      if(!n.isMesh)return;
      n.userData.agrupar=false;
      n.userData.componente='cabina/bombin-llave-t';
    });
    registrarRecurso?.(bombin);
    pivote.add(bombin);
  }
}

export function puerta(ctx){
  if(ctx.m.codigo==='cabina')return cabina(ctx);
  const {T,raiz,m,a,caja,g,pegatina,pegatinaCatalogo,registrarRecurso}=ctx;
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
  const zCristal=(interior+exterior)/2;
  const ponerPegatina=(hoja,comp,imagen,ancho,alto,x,y,z,rotY,transp)=>{
    const p=pegatina
      ? pegatina({imagen,ancho:ancho/1000,alto:alto/1000,transp})
      : crearPegatina(T,{imagen,ancho:ancho/1000,alto:alto/1000,transp});
    p.position.set(x/1000,(y-origen)/1000,z/1000);
    if(rotY)p.rotation.y=rotY;
    p.userData.componente=hoja+'/'+comp;
    if(!pegatina)registrarRecurso?.(p);
    raiz.add(p);
  };
  for(const [cara,z,rotY] of [['exterior',zCristal+3,0],['interior',zCristal-3,Math.PI]]){
    ponerPegatina('hoja-b','pegatina-seguridad-'+cara,'seguridad-puerta.webp',124,413,cristalCerca+100,2580,z,rotY,false);
    if(m.pegatinaBaja){
      const rotulo=pegatinaCatalogo?.(m.pegatinaBaja,.09);
      if(rotulo){
        rotulo.position.set(-(cristalCerca+cristalLejos)/2000,(cristalAbajo+110-origen)/1000,z/1000);
        rotulo.rotation.y=rotY;
        rotulo.userData.componente='hoja-a/pegatina-baja-'+cara;
        raiz.add(rotulo);
      }
    }else if(/-m\d+$/.test(m.coche)&&['P1','P2'].includes(m.codigo)){
      ponerPegatina('hoja-a','pegatina-pmr-'+cara,'pmr-puerta.webp',128,243,-(cristalCerca+115),2620,z,rotY,false);
    }
  }
  if(m.serie===600){
    ponerPegatina('hoja-b','pegatina-pulsador-exterior','pulsador-puerta-der.webp',62,62,49,2050,exterior+2.2,0,true);
    ponerPegatina('hoja-b','pegatina-pulsador-interior','pulsador-puerta-izq.webp',62,62,49,2050,interior-2.6,Math.PI,true);
  }else{
    ponerPegatina('hoja-a','pegatina-pulsador-exterior','pulsador-puerta-izq.webp',62,62,-49,2055,exterior+2.2,0,true);
    ponerPegatina('hoja-a','pegatina-pulsador-interior','pulsador-puerta-der.webp',62,62,-49,2055,interior-2.6,Math.PI,true);
  }
}
