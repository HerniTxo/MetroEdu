// Geometría local en milímetros. Los detalles sin cota son aproximados.
import {plataCarroceria as claro, colorInteriorPuerta, caraExteriorPuerta, moduloInteriorPuerta} from './modelos-puerta.mjs';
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

function mapaAceroCepillado(T){
  const ancho=64, alto=32, datos=new Uint8Array(ancho*alto*4);
  for(let y=0;y<alto;y++){
    const banda=239+Math.round(Math.sin(y/alto*Math.PI*2)*4+Math.cos(y*1.3)*2);
    for(let x=0;x<ancho;x++){
      const grano=Math.round(Math.sin(x/ancho*Math.PI*2)*2);
      const v=Math.max(232,Math.min(246,banda+grano));
      const i=(y*ancho+x)*4;
      datos[i]=v-1;
      datos[i+1]=v;
      datos[i+2]=v+2;
      datos[i+3]=255;
    }
  }
  const mapa=new T.DataTexture(datos,ancho,alto);
  mapa.wrapS=T.RepeatWrapping;
  mapa.wrapT=T.RepeatWrapping;
  mapa.magFilter=T.LinearFilter;
  mapa.minFilter=T.LinearFilter;
  mapa.colorSpace=T.SRGBColorSpace;
  mapa.needsUpdate=true;
  return mapa;
}

function mapaCapotaLateral(T){
  const alto=64, datos=new Uint8Array(alto*4);
  for(let y=0;y<alto;y++){
    const ranura=(y%6)<2;
    const i=y*4;
    datos[i]=ranura?196:242;
    datos[i+1]=ranura?201:243;
    datos[i+2]=ranura?206:240;
    datos[i+3]=255;
  }
  const mapa=new T.DataTexture(datos,1,alto);
  mapa.colorSpace=T.SRGBColorSpace;
  mapa.needsUpdate=true;
  return mapa;
}

function montarModuloInterior(ctx,interior){
  const {T,raiz,a,forma,material,simple}=ctx;
  const origen=a.origen[2];
  const {
    semianchoVano,anchoPilar,fondo,suelo,altoVanoInterior,baseCapota,techoCapota,vueloCapotaArriba
  }=moduloInteriorPuerta;
  const semiTotal=semianchoVano+anchoPilar;
  const frente=interior-fondo;
  const matAcero=material(0xbac2ca,'acero-puerta-interior',()=>mapaAceroCepillado(T));
  const matAceroOscuro=material(0x7d8690,'acero-puerta-sombra',()=>mapaAceroCepillado(T));
  const matJunta=material(0x232a32);
  const matBahia=material(0x3a434d);
  const matCapota=material(0xeceee9);
  const matCapotaLat=material(0xffffff,'capota-puerta-lateral',()=>mapaCapotaLateral(T));
  const matLineaRoja=material(0xdc2626);
  const geoCubo=forma('cubo',()=>new T.BoxGeometry());

  const parte=(nombre,mat,x1,x2,y1,y2,z1,z2)=>{
    const mesh=new T.Mesh(geoCubo,mat);
    mesh.position.set((x1+x2)/2000,((y1+y2)/2-origen)/1000,(z1+z2)/2000);
    mesh.scale.set(Math.abs(x2-x1)/1000,Math.abs(y2-y1)/1000,Math.abs(z2-z1)/1000);
    mesh.name='modulo · '+nombre;
    mesh.userData.componente='modulo/'+nombre;
    raiz.add(mesh);
    return mesh;
  };

  // Pilares metálicos laterales con hueco vertical para asidero embutido (240 mm de fondo interior).
  // El canto interior (x = ±600) queda limpio para la futura trampilla inferior en el lado derecho (s = -1).
  const bolsoAbajo=1920, bolsoArriba=2900, bolsoInt=616, bolsoExt=668, bolsoFondo=frente+65;
  for(const s of lados){
    const suf=s<0?'der':'izq';
    const px=(a,b)=>s>0?[a,b]:[-b,-a];
    parte(`pilar-inf-${suf}`,matAcero,...px(semianchoVano,semiTotal),suelo,bolsoAbajo,frente,interior);
    parte(`pilar-sup-${suf}`,matAcero,...px(semianchoVano,semiTotal),bolsoArriba,altoVanoInterior,frente,interior);
    parte(`jamba-bolso-${suf}`,matAcero,...px(semianchoVano,bolsoInt),bolsoAbajo,bolsoArriba,frente,interior);
    parte(`placa-ext-${suf}`,matAcero,...px(bolsoExt,semiTotal),bolsoAbajo,bolsoArriba,frente,interior);
    parte(`bolso-fondo-${suf}`,matAceroOscuro,...px(bolsoInt,bolsoExt),bolsoAbajo,bolsoArriba,bolsoFondo,interior);
    parte(`junta-vano-${suf}`,matJunta,...px(semianchoVano-2,semianchoVano+2),suelo,altoVanoInterior,interior-4,interior);
    if(!simple){
      parte(`bolso-labio-${suf}`,matAcero,...px(bolsoInt,bolsoInt+6),bolsoAbajo+8,bolsoArriba-8,frente-2,frente);
    }
  }

  // Umbral inferior oscuro junto a las hojas con línea roja de seguridad.
  parte('umbral',matJunta,-semianchoVano,semianchoVano,suelo,suelo+6,interior-65,interior);
  parte('linea-roja-umbral',matLineaRoja,-semianchoVano,semianchoVano,suelo+6,suelo+8,interior-48,interior-34);

  // Alojamiento técnico fijo detrás de la capota móvil (sin sobresalir del perfil del techo).
  parte('bahia-fondo-inf',matBahia,-(semiTotal-4),semiTotal-4,3100,3350,interior-4,interior);
  parte('bahia-fondo-sup',matBahia,-(semiTotal-4),semiTotal-4,3350,techoCapota-4,interior-54,interior-50);
  parte('bahia-techo',matAceroOscuro,-semiTotal,semiTotal,techoCapota-6,techoCapota,frente-vueloCapotaArriba+2,interior-50);
  for(const s of lados){
    const suf=s<0?'der':'izq';
    const px=(a,b)=>s>0?[a,b]:[-b,-a];
    parte(`bahia-lado-inf-${suf}`,matAceroOscuro,...px(semiTotal-4,semiTotal),altoVanoInterior,3350,frente+4,interior);
    parte(`bahia-lado-sup-${suf}`,matAceroOscuro,...px(semiTotal-4,semiTotal),3350,techoCapota-6,frente-20,interior-50);
  }
  // Carril estructural y caja provisional para el futuro mecanismo bajo capota.
  parte('carril-mecanismo',matAceroOscuro,-860,860,3136,3154,interior-48,interior-14);
  parte('mecanismo-placeholder',material(0x55606b),-540,540,3190,3365,interior-165,interior-55);

  // Capota superior móvil completa (panel superior + dintel/marco superior + cerraduras llave T).
  const bisagraY=techoCapota-4;
  const bisagraZ=frente-vueloCapotaArriba;
  const pivoteCapota=new T.Group();
  pivoteCapota.name='capota-puerta';
  pivoteCapota.userData.componente='capota';
  pivoteCapota.userData.anguloAbierto=1.55;
  pivoteCapota.position.set(0,(bisagraY-origen)/1000,bisagraZ/1000);

  const enCapota=(nombre,mat,x1,x2,y1,y2,z1,z2)=>{
    const mesh=new T.Mesh(geoCubo,mat);
    mesh.position.set((x1+x2)/2000,((y1+y2)/2-bisagraY)/1000,((z1+z2)/2-bisagraZ)/1000);
    mesh.scale.set(Math.abs(x2-x1)/1000,Math.abs(y2-y1)/1000,Math.abs(z2-z1)/1000);
    mesh.name='capota · '+nombre;
    mesh.userData.agrupar=false;
    mesh.userData.componente='capota/'+nombre;
    pivoteCapota.add(mesh);
    return mesh;
  };

  // 1. Panel superior inclinado blanco/perla hasta el techo.
  const anchoM=semiTotal*2/1000;
  const altoPanelM=(bisagraY-baseCapota)/1000;
  const vueloM=vueloCapotaArriba/1000;
  const geoCapota=forma('capota-cuerpo',()=>{
    const perfil=new T.Shape([
      new T.Vector2(0,0),
      new T.Vector2(-.016,0),
      new T.Vector2(-(vueloM+.016),-altoPanelM),
      new T.Vector2(-vueloM,-altoPanelM)
    ]);
    return new T.ExtrudeGeometry(perfil,{depth:anchoM,bevelEnabled:false})
      .translate(0,0,-anchoM/2)
      .rotateY(Math.PI/2);
  });
  const cuerpo=new T.Mesh(geoCapota,matCapota);
  cuerpo.name='capota · cuerpo';
  cuerpo.userData.agrupar=false;
  cuerpo.userData.componente='capota/cuerpo';
  pivoteCapota.add(cuerpo);

  enCapota('remate-techo',matCapota,-semiTotal,semiTotal,bisagraY,techoCapota,bisagraZ,bisagraZ+16);

  const geoFranja=forma('pegatina',()=>new T.PlaneGeometry(1,1));
  const angCapota=-Math.atan2(vueloM,altoPanelM);
  for(const s of lados){
    const franja=new T.Mesh(geoFranja,matCapotaLat);
    franja.scale.set(.27,.30,1);
    franja.position.set(s*.72,-altoPanelM/2,vueloM/2-.0012);
    franja.rotation.set(angCapota,Math.PI,0);
    franja.name='capota · franja-'+(s<0?'der':'izq');
    franja.userData.agrupar=false;
    franja.userData.componente='capota/franja-'+(s<0?'der':'izq');
    pivoteCapota.add(franja);
  }

  // 2. Dintel de acero cepillado hueco y marco superior del vano integrados en la capota.
  for(const s of lados){
    const suf=s<0?'der':'izq';
    const px=(a,b)=>s>0?[a,b]:[-b,-a];
    enCapota(`dintel-${suf}`,matAcero,...px(semianchoVano,semiTotal),altoVanoInterior+2,baseCapota,frente,frente+28);
  }
  enCapota('marco-sup',matAcero,-semianchoVano,semianchoVano,altoVanoInterior,baseCapota,frente+24,frente+46);
  enCapota('marco-soffit',matAceroOscuro,-semianchoVano,semianchoVano,altoVanoInterior,altoVanoInterior+14,frente+46,frente+86);
  enCapota('junta',matJunta,-semiTotal,semiTotal,baseCapota-3,baseCapota+1,frente-.5,frente+4);

  // 3. Dos cerraduras de llave T montadas directamente en la capota.
  if(!simple){
    const geoAro=forma('bombin-capota-aro',()=>new T.CylinderGeometry(.0155,.0165,.004,8).rotateX(Math.PI/2));
    const geoFondo=forma('bombin-capota-fondo',()=>new T.CircleGeometry(.011,8));
    const yLock=(3054-bisagraY)/1000;
    const zBrow=vueloM;
    for(const s of lados){
      const suf=s<0?'der':'izq';
      const xLock=s*.645;
      const aro=new T.Mesh(geoAro,matAceroOscuro);
      aro.position.set(xLock,yLock,zBrow-.0015);
      aro.name='capota · bombin-'+suf;
      aro.userData.agrupar=false;
      aro.userData.componente='capota/bombin-'+suf;
      pivoteCapota.add(aro);
      const fondoLock=new T.Mesh(geoFondo,matJunta);
      fondoLock.position.set(xLock,yLock,zBrow-.0036);
      fondoLock.rotation.y=Math.PI;
      fondoLock.name='capota · bombin-fondo-'+suf;
      fondoLock.userData.agrupar=false;
      fondoLock.userData.componente='capota/bombin-fondo-'+suf;
      pivoteCapota.add(fondoLock);
      const teton=new T.Mesh(geoCubo,matAcero);
      teton.position.set(xLock,yLock,zBrow-.0036);
      teton.scale.set(.0042,.0042,.004);
      teton.name='capota · bombin-teton-'+suf;
      teton.userData.agrupar=false;
      teton.userData.componente='capota/bombin-teton-'+suf;
      pivoteCapota.add(teton);
      const ranura=new T.Mesh(geoCubo,matAcero);
      ranura.position.set(xLock,yLock,zBrow-.0038);
      ranura.scale.set(.015,.0036,.0024);
      ranura.rotation.z=.55;
      ranura.name='capota · bombin-ranura-'+suf;
      ranura.userData.agrupar=false;
      ranura.userData.componente='capota/bombin-ranura-'+suf;
      pivoteCapota.add(ranura);
    }
  }
  raiz.add(pivoteCapota);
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
    if(!ctx.simple){
      tramo('guia-sup-arriba',0x8a939c,8,borde-12,3068,3082,interior-26,interior);
      tramo('guia-sup-abajo',0x8a939c,8,borde-12,3028,3042,interior-26,interior);
      const ranura=new T.Mesh(ctx.forma('pegatina',()=>new T.PlaneGeometry(1,1)),ctx.material(0x232a32));
      ranura.scale.set((borde-20)/1000,.026,1);
      ranura.position.set(s*(8+borde-12)/2000,(3055-origen)/1000,(interior-4)/1000);
      ranura.rotation.y=Math.PI;
      ranura.name=hoja+' · guia-sup-ranura';
      ranura.userData.componente=hoja+'/guia-sup-ranura';
      raiz.add(ranura);
      tramo('guia-carro',0x6c757f,155,215,3082,3136,interior-26,interior-8);
    }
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
    if(m.pegatinaPreferente||['P3','P4'].includes(m.codigo)){
      ponerPegatina('hoja-a','pegatina-asiento-preferente-'+cara,'asiento-preferente.webp',120,120,-(cristalCerca+cristalLejos)/2,2580,z,rotY,false);
    }
  }
  if(m.serie===600){
    ponerPegatina('hoja-b','pegatina-pulsador-exterior','pulsador-puerta-der.webp',62,62,49,2050,exterior+2.2,0,true);
    ponerPegatina('hoja-b','pegatina-pulsador-interior','pulsador-puerta-izq.webp',62,62,49,2050,interior-2.6,Math.PI,true);
  }else{
    ponerPegatina('hoja-a','pegatina-pulsador-exterior','pulsador-puerta-izq.webp',62,62,-49,2055,exterior+2.2,0,true);
    ponerPegatina('hoja-a','pegatina-pulsador-interior','pulsador-puerta-der.webp',62,62,-49,2055,interior-2.6,Math.PI,true);
  }
  montarModuloInterior(ctx,interior);
}
