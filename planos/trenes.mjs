import {controlarApertura,plataCarroceria as plata,colorInteriorPuerta,colorZocaloInterior} from './modelos-puerta.mjs';
import { crearGenerador } from './generador.mjs';
import { crearMarcas3D, marcasDeCoche } from './marcas.mjs';
import { revestirPMR } from './senal-pmr.mjs';
import interiores from '../datos/interiores.mjs';
import {movimientoPantografo} from '../models/pantografo-captacion.mjs';
import {negroCarroceria as negro, franjaLateral} from '../models/librea-tren.mjs';
import {objetoAsientoDoble} from '../models/asiento-doble.mjs';

import {crearVentana} from '../models/ventana.mjs';
import {ventanaPuertaCabina} from './puerta.mjs';

const naranja=0xea580c;
const parabrisas={abajo:1810,arriba:3110,semiancho:990};
const lados=[-1,1];
const inicioCurvaFrontal=3350, alturaTecho=3550, avanceCurva=130;
const pendienteFrontal=390/1690;
const semianchoMascara=1080;
const puntosFrontal=[[820,150],[900,40],[1050,0],[1200,0],[1800,130]];

// Intersecciones del perfil YZ con el contorno delantero del alzado M.
function proa(z) {
  if(z>=1800){
    const t=Math.max(0,Math.min(1,(z-inicioCurvaFrontal)/(alturaTecho-inicioCurvaFrontal)));
    return 130+(z-1800)*pendienteFrontal+avanceCurva*(1-Math.sqrt(1-t*t));
  }
  const i=puntosFrontal.findIndex(([alto])=>alto>=z);
  if (i===0) return puntosFrontal[0][1];
  const [a,x]=puntosFrontal[i-1], [b,y]=puntosFrontal[i];
  return x+(z-a)*(y-x)/(b-a);
}

function normalFrontal(z) {
  const altura=alturaTecho-inicioCurvaFrontal;
  const t=(Math.max(inicioCurvaFrontal,z)-inicioCurvaFrontal)/altura;
  const coseno=Math.sqrt(Math.max(0,1-t*t));
  const ny=pendienteFrontal*coseno+avanceCurva/altura*t;
  const modulo=Math.hypot(coseno,ny);
  return [-coseno/modulo,ny/modulo,0];
}

function tramosSinHuecos(huecos,inicio,fin){
  const tramos=[];
  for(const [a,b] of huecos){
    if(a>=fin)break;
    if(a>inicio)tramos.push([inicio,a]);
    inicio=Math.max(inicio,b);
  }
  if(inicio<fin)tramos.push([inicio,fin]);
  return tramos;
}

function huecosLaterales(modelo,semiancho){
  const puertas=modelo.doors_x.map(x=>({x:[x-semiancho,x+semiancho],abajo:1050,arriba:3100}));
  const ventanas=interiores.cars[modelo.code].ext_window_bays.flatMap(
    tramo=>tramo.panes.map(x=>({x,abajo:1960,arriba:3040})));
  return lados.map(s=>{
    const huecos=[...puertas,...ventanas];
    if(modelo.is_m){
      if(s>0){
        huecos.push({x:[1120,1870],abajo:1050,arriba:3220});
      }else{
        const {centroX,centroY,ancho,alto}=ventanaPuertaCabina;
        huecos.push({x:[centroX-375,centroX+375],abajo:centroY-alto/2,arriba:centroY+alto/2});
      }
    }
    return huecos.sort((a,b)=>a.x[0]-b.x[0]);
  });
}

function tramosLaterales(huecos,abajo,arriba,inicio,fin){
  return tramosSinHuecos(huecos.filter(h=>abajo>=h.abajo&&arriba<=h.arriba).map(h=>h.x),inicio,fin);
}

// Las franjas y el revestimiento son superficies. El recorte de los vanos
// no añade caras laterales ocultas a cada fragmento del panel.
function panelLateral({T,caja,forma},color,a,b,abajo,arriba,z,sentido){
  const panel=caja(color,(a+b)/2,(abajo+arriba)/2,z,b-a,arriba-abajo,1);
  panel.geometry=forma('panel-lateral-plano',()=>new T.PlaneGeometry());
  if(sentido<0)panel.rotation.y=Math.PI;
}

function envolvente(T,modelo,g,capa,huecos) {
  const paso=interiores.interior_envelope.gangway_clear_width/2;
  const dintel=3050;
  const niveles=g.cross_section_half_profile_yz.filter(([y])=>y>0);
  niveles.push([g.half_width,1200],[g.half_width,1800],[g.half_width,dintel]);
  if(modelo.is_m){
    const hombro=niveles.filter(([,z])=>z>=inicioCurvaFrontal);
    for(const grados of [15,30,45,60,75]){
      const z=inicioCurvaFrontal+(alturaTecho-inicioCurvaFrontal)*Math.sin(grados*Math.PI/180);
      const i=hombro.findIndex(([,alto])=>alto>z);
      const [y0,z0]=hombro[i-1], [y1,z1]=hombro[i];
      niveles.push([y0+(y1-y0)*(z-z0)/(z1-z0),z]);
    }
  }
  const cortes=new Set(huecos.flatMap(lado=>lado.flatMap(({abajo,arriba})=>[abajo,arriba])));
  if(modelo.is_m)for(const y of [parabrisas.abajo,parabrisas.arriba])cortes.add(y);
  niveles.sort((a,b)=>a[1]-b[1]);
  for(const y of cortes){
    const i=niveles.findIndex(([,z])=>z>=y);
    const [x2,y2]=niveles[i];
    if(y2!==y){
      const [x1,y1]=niveles[i-1];
      niveles.splice(i,0,[x1+(x2-x1)*(y-y1)/(y2-y1),y]);
    }
  }
  const geo=new T.BufferGeometry(), vertices=[];
  const normalesFrontal=[];
  const borde=niveles.map(([y,z])=>{
    const inicio=modelo.is_m ? proa(z) : 0;
    return [[inicio,z,-y],[inicio,z,y],[modelo.length,z,y],[modelo.length,z,-y]];
  });
  function cara(a,b,c,d,material,parte,suavizar=false) {
    if(capa==='sin-techo' ? parte==='techo' : capa && parte!==capa) return;
    geo.addGroup(vertices.length/3,6,material);
    for(const v of [a,b,c,a,c,d]){
      if(suavizar)normalesFrontal.push([vertices.length/3,normalFrontal(v[1])]);
      vertices.push(...v.map(n=>n/1000));
    }
  }
  for (let i=1;i<borde.length;i++) {
    const abajo=borde[i-1],arriba=borde[i];
    for(let j=0;j<4;j++) {
      const k=(j+1)%4;
      const base=niveles[i][1]<=g.floor_height_z;
      const parte=base?'base':j===0?'frontal':niveles[i][1]>3350?'techo':['base','izquierdo','base','derecho'][j];
      if(modelo.is_m&&j===0&&!base){
        const [a,b]=abajo, [d,c]=arriba;
        const aNegro=[a[0],a[1],-semianchoMascara], bNegro=[b[0],b[1],semianchoMascara];
        const dNegro=[d[0],d[1],-semianchoMascara], cNegro=[c[0],c[1],semianchoMascara];
        const suavizar=a[1]>=1800;
        if(a[2]<aNegro[2]||d[2]<dNegro[2]){
          cara(a,aNegro,dNegro,d,0,parte,suavizar);
          cara(bNegro,b,c,cNegro,0,parte,suavizar);
        }
        const hueco=a[1]>=parabrisas.abajo&&d[1]<=parabrisas.arriba;
        if(hueco){
          const punto=(v,z)=>[v[0],v[1],z];
          const w=parabrisas.semiancho;
          cara(aNegro,punto(a,-w),punto(d,-w),dNegro,2,parte,suavizar);
          cara(punto(b,w),bNegro,cNegro,punto(c,w),2,parte,suavizar);
        }else cara(aNegro,bNegro,cNegro,dNegro,2,parte,suavizar);
        continue;
      }
      if((j===1||j===3)&&!base&&niveles[i][1]<=g.cantrail_z){
        const tramos=tramosLaterales(huecos[j===1?1:0],abajo[j][1],arriba[j][1],0,modelo.length);
        for(const [x,y] of tramos){
          const punto=(fila,t)=>[t===0?fila[1][0]:t,fila[j][1],fila[j][2]];
          const [a,b]=j===1?[x,y]:[y,x];
          cara(punto(abajo,a),punto(abajo,b),punto(arriba,b),punto(arriba,a),0,parte);
        }
        continue;
      }
      const testero=j===2 || (j===0 && !modelo.is_m);
      if(testero && !base && niveles[i][1]<=dintel){
        const signo=j===0?-1:1;
        const jamba=(v,s)=>[v[0],v[1],s*paso];
        cara(abajo[j],jamba(abajo[j],signo),jamba(arriba[j],signo),arriba[j],0,parte);
        cara(jamba(abajo[k],-signo),abajo[k],arriba[k],jamba(arriba[k],-signo),0,parte);
        continue;
      }
      cara(abajo[j],abajo[k],arriba[k],arriba[j],base?1:0,parte);
    }
  }
  cara(...borde[0].slice().reverse(),2,'base');
  cara(...borde.at(-1),2,'techo');
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.computeVertexNormals();
  const normal=geo.getAttribute('normal');
  for(const [i,n] of normalesFrontal)normal.setXYZ(i,...n);
  return geo;
}

function cabina(ctx,serie,motor,lateral) {
  const {T,caja,cilindro,barra,simple,material,raiz}=ctx;
  const ang=-Math.atan(pendienteFrontal);
  function frente(color,z,y,w,h,prof=12) {
    caja(color,proa(z)-prof/2-3,z,y,prof,h,w).rotation.z=ang;
  }
  const {abajo,arriba,semiancho}=parabrisas;
  const y=(abajo+arriba)/2;
  const luna=crearVentana(ctx,proa(y),y,0,2*semiancho,Math.hypot(arriba-abajo,proa(arriba)-proa(abajo)));
  luna.rotation.set(0,Math.PI/2,ang,'ZYX');
  if (serie===600) frente(0xff9a22,3255,0,1640,170,34);
  else {
    frente(0x596956,3255,-670,380,170,34);
    frente(0x596956,3255,260,1200,170,34);
  }
  for (const s of lados) {
    for (const [y,color] of [[575,0xfffbef],[795,0xe74136]])
      cilindro(color,proa(1380)-54,1380,s*y,68,35,'x');
    lateral(s).caja(negro,830,2520,s*1410,180,880,34);
    lateral(s).caja(negro,810,1510,s*1404,60,660,23);
  }
  crearVentana(lateral(-1),1495,2500,-1400,750,1200);
  caja(negro,1495,925,1370,670,170,80);
  frente(naranja,1112,0,220,75,32);
  const aro=motor.forma('marca-frontal',()=>new T.TorusGeometry(.126,.01225,6,28));
  for (const y of [616.5,690,763.5]) {
    const marca=new T.Mesh(aro,material(naranja));
    marca.position.set((proa(1820)-55)/1000,1.82,y/1000);
    marca.rotation.set(0,-Math.PI/2,ang,'ZYX');
    raiz.add(marca);
  }
  if (!simple) {
    barra(negro,[proa(1860)-50,1860,0],[proa(2840)-50,2840,-310],20);
    barra(negro,[proa(2960)-55,2960,-350],[proa(2220)-55,2220,-270],28);
  }
}

function revestirCostado(ctx,modelo,vanos,s){
  const {T,forma,material,raiz,g}=ctx;
  const {floor_z:piso,interior_wall_half_width_y:pared}=interiores.interior_envelope;
  const inicio=modelo.is_m?proa(3350):0;
  const cortes=[piso,1900,1960,3040,3100,3220,3350];
  for(let i=1;i<cortes.length;i++){
    const abajo=cortes[i-1], arriba=cortes[i];
    for(const [izq,der] of tramosLaterales(vanos,abajo,arriba,inicio,modelo.length))
      panelLateral(ctx,colorInteriorPuerta,izq,der,abajo,arriba,s*pared,-s);
  }
  const cantos=forma('cantos-vanos-'+modelo.code+s,()=>{
    const vertices=[];
    function cara(a,b){
      const ext=p=>[...p,s*g.half_width];
      const int=p=>[...p,s*pared];
      const puntos=s<0?[ext(a),ext(b),int(b),int(a)]:[ext(b),ext(a),int(a),int(b)];
      for(const punto of [puntos[0],puntos[1],puntos[2],puntos[0],puntos[2],puntos[3]])
        vertices.push(...punto.map(valor=>valor/1000));
    }
    for(const {x:[izq,der],abajo,arriba} of vanos){
      cara([izq,abajo],[izq,arriba]);
      cara([der,arriba],[der,abajo]);
      cara([izq,arriba],[der,arriba]);
      if(abajo>piso)cara([der,abajo],[izq,abajo]);
    }
    const geometria=new T.BufferGeometry();
    geometria.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geometria.computeVertexNormals();
    return geometria;
  });
  raiz.add(new T.Mesh(cantos,material(plata)));
}

const tienePegatinasSuelo=(modelo,serie)=>modelo.is_m&&(serie===500||serie===550);

function revestirSuelo(motor,base,modelo,serie) {
  const {floor_z:piso,interior_wall_half_width_y:pared}=interiores.interior_envelope;
  const l=modelo.length;
  const {caja}=motor.primitivas(base);
  caja(0x687782,l/2,piso-15,0,l,30,2*pared).name='Suelo del salón';
  const zonaPMR=interiores.cars[modelo.code].pmr_zone;
  if(zonaPMR&&!tienePegatinasSuelo(modelo,serie)) revestirPMR(motor,base,zonaPMR,piso);
  for(const s of lados) caja(0xa6afb5,l/2,piso-8,s*(pared+45),l,16,90);
}

function montarPegatinasSuelo(motor,base,modelo) {
  const {floor_z:piso,interior_wall_half_width_y:pared}=interiores.interior_envelope;
  const vanos=interiores.cars[modelo.code].ext_window_bays;
  const [inicio,fin]=vanos.flatMap(vano=>vano.panes).find(([a])=>a>modelo.doors_x[0]);
  const [a,b]=vanos.find(vano=>vano.type==='end_e2').panes[0];
  const xPrimeraVentana=(inicio+fin)/2;
  const montajes=[
    ['pegatina-suelo-silla-ruedas',xPrimeraVentana,1],
    ['pegatina-suelo-cochecito',xPrimeraVentana,-1],
    ['pegatina-suelo-surf-bicicleta',(a+b)/2,1]
  ];
  const {pegatinaCatalogo}=motor.primitivas(base);
  for(const [id,x,lado] of montajes){
    const rotulo=pegatinaCatalogo(id,.384);
    if(!rotulo)continue;
    rotulo.position.set(x/1000,(piso+1)/1000,lado*(pared-260)/1000);
    rotulo.rotation.x=-Math.PI/2;
    if(lado>0)rotulo.rotateZ(Math.PI);
    rotulo.raycast=()=>{};
    base.add(rotulo);
  }
}

function revestir(motor,capas,modelo,huecos) {
  const g=interiores.interior_envelope, l=modelo.length;
  const piso=g.floor_z, pared=g.interior_wall_half_width_y;
  const {caja}=motor.primitivas(capas.base);
  const frontal=motor.primitivas(capas.frontal).caja;
  if(modelo.is_m){
    // Revestimiento aproximado que sigue el quiebro del frontal.
    const {abajo,arriba,semiancho}=parabrisas;
    for(const [a,b] of [[1050,1200],[1200,1800],[1800,abajo],[abajo,arriba],[arriba,3350]]){
      const dx=proa(b)-proa(a);
      const tramos=a===abajo?[[-pared,-semiancho],[semiancho,pared]]:[[-pared,pared]];
      for(const [izq,der] of tramos){
        frontal(plata,(proa(a)+proa(b))/2+35,(a+b)/2,(izq+der)/2,45,Math.hypot(dx,b-a),der-izq)
          .rotation.z=-Math.atan2(dx,b-a);
      }
    }
  }
  const techo=motor.primitivas(capas.techo);
  // Retranquear el revestimiento con respecto a la envolvente inclinada.
  const inicio=modelo.is_m?proa(g.structural_arch_top_z+20)+12:0;
  techo.caja(0xe4e7e8,(l+inicio)/2,g.structural_arch_top_z+10,0,l-inicio,20,2500);
  for(const s of lados){
    const muro=motor.primitivas(s>0?capas.izquierdo:capas.derecho);
    const a=modelo.is_m?proa(3350):0;
    for(const [izq,der] of tramosLaterales(huecos[s>0?1:0],piso,piso+110,a,l))
      muro.caja(colorZocaloInterior,(izq+der)/2,piso+55,s*(pared-5),der-izq,110,10);
  }
  for(const x of modelo.is_m?[l-30]:[30,l-30]){
    const muro=x===30?frontal:caja;
    for(const s of lados) muro(0xd9dcd9,x,2200,s*(pared+g.gangway_clear_width/2)/2,50,2300,pared-g.gangway_clear_width/2);
    muro(0xd9dcd9,x,3200,0,50,300,g.gangway_clear_width);
  }
}

function montarUniones({caja,cilindro,g,simple},modelo) {
  const fondo=g.semi_gangway_depth;
  const ancho=g.gangway_outer_width;
  const alto=g.gangway_z_max-g.gangway_z_min;
  const altura=(g.gangway_z_max+g.gangway_z_min)/2;
  const enganche=g.inter_car_gap/2;
  const pliegues=simple?3:8;
  const oscuro=0x303b46;
  for(const extremo of modelo.is_m?[modelo.length]:[0,modelo.length]){
    const sentido=extremo===0?-1:1;
    const x=extremo+sentido*fondo/2;
    for(const lado of lados){
      caja(negro,x,altura,lado*(ancho/2-100),fondo,alto,200);
      caja(negro,x,altura+lado*(alto/2-100),0,fondo,200,ancho);
      for(let i=0;i<pliegues;i++){
        caja(oscuro,x+fondo*((i+.5)/pliegues-.5),altura,lado*(ancho/2-5),22,alto,55);
      }
    }
    const centro=extremo+sentido*enganche/2;
    cilindro(0x667380,centro,g.coupler_z,0,110,enganche,'x');
    caja(oscuro,centro,g.coupler_z-146,0,enganche-60,85,420);
  }
}

function carroceria(motor,raiz,modelo,coche,capas,techo) {
  const ctx=motor.primitivas(raiz);
  const {T,caja,material,g}=ctx, l=modelo.length;
  const huecos=huecosLaterales(modelo,g.passenger_door_width/2);
  for(const [parte,grupo] of Object.entries(capas??{'sin-techo':raiz,techo})){
    const geo=motor.forma('caja-'+modelo.code+parte,()=>envolvente(T,modelo,g,parte,huecos));
    grupo.add(new T.Mesh(geo,[material(plata),material(naranja),material(negro)]));
  }
  revestirSuelo(motor,raiz,modelo,coche.serie);
  if(capas) revestir(motor,capas,modelo,huecos);
  montarUniones(ctx,modelo);
  const lateral=s=>capas?motor.primitivas(s>0?capas.izquierdo:capas.derecho):ctx;
  const inicio=modelo.is_m?920:100;
  const cristalReservado=coche.interior.cristalAsientosReservados;
  for (const s of lados) {
    const contexto=lateral(s);
    const {caja,raiz}=contexto;
    const lado=s>0?'izquierdo':'derecho';
    revestirCostado(contexto,modelo,huecos[s>0?1:0],s);
    const {desde,hasta}=franjaLateral;
    const cortes=[desde,1960,3040,hasta];
    for(let i=1;i<cortes.length;i++){
      const abajo=cortes[i-1], arriba=cortes[i];
      for(const [a,b] of tramosLaterales(huecos[s>0?1:0],abajo,arriba,inicio,l-100))
        panelLateral(contexto,negro,a,b,abajo,arriba,s*1402,s);
    }
    for(const tramo of interiores.cars[modelo.code].ext_window_bays) {
      for(const [a,b] of tramo.panes){
        const cristal=crearVentana(contexto,(a+b)/2,2500,s*1400,b-a,1080);
        if(cristalReservado?.lado===lado&&cristalReservado.x>=a&&cristalReservado.x<b){
          const rotulo=contexto.pegatinaCatalogo('pegatina-asiento-reservado-cristal',.165);
          if(rotulo){
            // Cara interior, a un milímetro del cristal y cerca de su borde inferior.
            rotulo.position.set(cristalReservado.x/1000,2.15,cristal.position.z-s*.003);
            rotulo.rotation.y=s>0?Math.PI:0;
            rotulo.raycast=()=>{};
            raiz.add(rotulo);
          }
        }
      }
      if(tramo.opaque) {
        const [a,b]=tramo.opaque;
        caja(0x111418,(a+b)/2,2500,s*1407,b-a,1080,12);
      }
    }
    caja(0x818b93,(inicio+l)/2,3350,s*1375,l-inicio,14,9);
    if (modelo.is_m) {
      const aro=motor.forma('marca',()=>new T.TorusGeometry(.223,.023,6,28));
      for(const x of [2280,2410,2540]) {
        const marca=new T.Mesh(aro,material(naranja));
        marca.position.set(x/1000,2.5,s*1.41);
        raiz.add(marca);
      }
    }
  }
  if (modelo.is_m) cabina(capas?motor.primitivas(capas.frontal):ctx,coche.serie,motor,lateral);
}

function vincularPuerta(T,grupo,indices,limites,m){
  const piezas=[];
  grupo.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const cadena=[];
    for(let n=mesh;n!==grupo.parent;n=n.parent)cadena.unshift(n);
    piezas.push({mesh,cadena,boton:cadena.some(n=>n.userData.id===m.pulsador)});
  });
  const matriz=new T.Matrix4(), caja=new T.Box3();
  return controlarApertura(grupo,()=>{
    grupo.parent.updateWorldMatrix(true,false);
    const total=limites.get(m.id).makeEmpty(), boton=limites.get(m.pulsador).makeEmpty();
    for(const pieza of piezas){
      const {mesh,cadena}=pieza;
      matriz.identity();
      for(const nodo of cadena){
        nodo.updateMatrix();
        matriz.multiply(nodo.matrix);
      }
      const instancia=indices.get(mesh);
      if(instancia){
        const {lote,i}=instancia;
        lote.setMatrixAt(i,matriz);
        lote.instanceMatrix.needsUpdate=true;
        lote.boundingSphere=lote.boundingBox=null;
      }
      if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
      caja.copy(mesh.geometry.boundingBox).applyMatrix4(matriz).applyMatrix4(grupo.parent.matrixWorld);
      total.union(caja);
      if(pieza.boton)boton.union(caja);
    }
  });
}

// Agrupar geometrías repetidas sin perder el origen de cada impacto del ratón.
// Las matrices del lote están en coordenadas del coche. Los nodos originales
// conservan su transformación local aunque ya no se dibujen por separado.
function agrupar(T,raiz,indices) {
  const lotes=new Map();
  raiz.updateMatrixWorld(true);
  raiz.traverse(mesh=>{
    if (!mesh.isMesh || mesh.isInstancedMesh || mesh.userData.agrupar===false || Array.isArray(mesh.material) ||
        mesh.userData.componente?.startsWith('puerta-armario/')) return;
    const key=mesh.geometry.uuid+mesh.material.uuid;
    if (!lotes.has(key)) lotes.set(key,[]);
    lotes.get(key).push(mesh);
  });
  for (const meshes of lotes.values()) {
    if (meshes.length<2) continue;
    const lote=new T.InstancedMesh(meshes[0].geometry,meshes[0].material,meshes.length);
    if(meshes.some(mesh=>mesh.userData.componente)){
      lote.userData.componentes=meshes.map(mesh=>mesh.userData.componente);
    }
    lote.userData.ids=meshes.map((mesh,i)=>{
      lote.setMatrixAt(i,mesh.matrixWorld);
      let padre=mesh;
      while(padre && !padre.userData.id) padre=padre.parent;
      if(mesh.userData.componente)indices.set(mesh,{lote,i});
      mesh.removeFromParent();
      return padre?.userData.id;
    });
    raiz.add(lote);
  }
}

export function montarTren(T,datos,catalogo,unidad,aislado=null) {
  const motor=crearGenerador(T,datos,catalogo,{simple:!aislado});
  const marcas=crearMarcas3D(T);
  const raiz=new T.Group(), limites=new Map();
  const capas=aislado?{base:new T.Group(),techo:new T.Group(),izquierdo:new T.Group(),derecho:new T.Group(),
    frontal:new T.Group(),cabina:new T.Group()}:null;
  const porId=new Map(), puertasArmario=new Map();
  const pantografos=new Map(), puertas=new Map(), indices=new WeakMap();
  const techos=[];
  const rotulosPendientes=new Map();
  for (const p of unidad.coches) {
    if (aislado && aislado!==p.id) continue;
    const c=catalogo.coches.get(p.id);
    const coche=new T.Group();
    coche.name=c.id;
    coche.userData.id=c.id;
    if(capas) coche.add(...Object.values(capas));
    const techo=capas?.techo??new T.Group();
    if(!capas) coche.add(techo);
    techos.push(techo);
    const base=capas?.base??coche,modelo=datos.cars[c.modelo];
    carroceria(motor,base,modelo,c,capas,techo);
    const rotulos=[];
    if(tienePegatinasSuelo(modelo,c.serie))rotulos.push(()=>montarPegatinasSuelo(motor,base,modelo));
    for(const id of [...c.zonas.salon,...c.zonas.paredes,...c.zonas.cabina,...c.zonas.armarios]){
      const m=catalogo.montajes.get(id);
      if(m.hoja || (!aislado && m.objeto!==objetoAsientoDoble && !m.pegatinaArmario)) continue;
      const parte=m.zona==='paredes'?m.lado:['pupitre','butaca'].includes(m.codigo)?'cabina':'base';
      const soporte=capas?.[parte]??coche;
      const frontalDotacion=id===p.dotacion.armario?p.dotacion.frontal:undefined;
      const grupo=motor.pieza(id,{frontalDotacion,diferirRotulo:montar=>rotulos.push(montar)});
      soporte.add(grupo);
      if(m.armarioModular) puertasArmario.set(id,grupo.getObjectByName('puerta-armario'));
      if(m.codigo==='paso'){
        grupo.updateMatrixWorld(true);
        const bisagra=grupo.getObjectByName('puerta-paso');
        const marco=new T.Box3().setFromObject(grupo,true);
        puertas.set(id,{
          aplicar:progreso=>{
            bisagra.rotation.y=bisagra.userData.anguloAbierto*progreso;
            limites.get(id).copy(marco).union(new T.Box3().setFromObject(bisagra,true));
          },
          progreso:0,abierta:false,duracion:550,curva:f=>1-(1-f)**3
        });
      }
      if(m.cuadroBT) porId.set(m.cuadroBT,soporte);
      porId.set(id,soporte);
    }
    if(rotulos.length)rotulosPendientes.set(techo,rotulos);
    for (const id of c.exteriores) {
      const grupo=motor.conjunto(id);
      if (!grupo) continue;
      const m=catalogo.montajes.get(id);
      const parte=m.zona==='cubierta'?'techo':m.zona==='caja'?m.lado:'base';
      const soporte=parte==='techo'?techo:capas?.[parte]??coche;
      soporte.add(grupo);
      if(m.pulsador)puertas.set(id,{aplicar:vincularPuerta(T,grupo,indices,limites,m),progreso:0,abierta:false});
      if(m.codigo==='cabina'){
        const bisagra=grupo.getObjectByName('puerta-cabina');
        let marco=null;
        puertas.set(id,{
          aplicar:progreso=>{
            marco??=limites.get(id).clone();
            bisagra.rotation.y=bisagra.userData.anguloAbierto*progreso;
            grupo.updateMatrixWorld(true);
            limites.get(id).copy(marco).union(new T.Box3().setFromObject(bisagra,true));
          },
          progreso:0,abierta:false,duracion:550,curva:f=>1-(1-f)**3
        });
      }
      grupo.traverse(n=>{
        const {id,objeto,parteCubierta}=n.userData;
        if(objeto&&(capas||parteCubierta)) porId.set(id,soporte);
        if(parteCubierta==='pantografo'){
          pantografos.set(id,{nodo:n,aplicar:movimientoPantografo(n),progreso:0});
        }
      });
    }
    coche.updateMatrixWorld(true);
    coche.traverse(n=>{
      if(n.userData.objeto) limites.set(n.userData.id,new T.Box3().setFromObject(n,true));
    });
    coche.traverse(n=>{
      if(n.userData.bogie) limites.set(n.userData.id,new T.Box3().setFromObject(n,true));
    });
    if(capas) for(const grupo of Object.values(capas)) agrupar(T,grupo,indices);
    else {
      coche.remove(techo);
      agrupar(T,coche,indices);
      agrupar(T,techo,indices);
      coche.add(techo);
    }
    for(const marca of marcasDeCoche(unidad,c,!!aislado)){
      for(const lado of [-1,1]){
        const pared=capas?.[lado>0?'izquierdo':'derecho']??coche;
        marcas.montar(pared,lado,marca,false);
        if(capas) marcas.montar(pared,lado,marca,true);
      }
    }
    if (!aislado) {
      coche.position.x=p.origenX/1000;
      coche.rotation.y=p.sentido===1?0:Math.PI;
    } else if (p.sentido===-1) {
      coche.position.x=modelo.length/1000;
      coche.rotation.y=Math.PI;
    }
    raiz.add(coche);
    coche.updateMatrixWorld(true);
    for (const [id,box] of limites) {
      if(catalogo.montajes.get(id)?.coche===c.id) box.applyMatrix4(coche.matrixWorld);
    }
    limites.set(c.id,new T.Box3().setFromObject(coche));
  }
  function prepararPegatinasInterior(){
    // Cargar las texturas al abrir la vista interior de cada coche.
    for(const [techo,rotulos] of rotulosPendientes){
      if(techo.visible)continue;
      for(const montar of rotulos)montar();
      rotulosPendientes.delete(techo);
    }
  }
  function liberar() {
    raiz.traverse(n=>{if(n.isInstancedMesh&&n.userData.ids)n.dispose();});
    puertas.clear();
    rotulosPendientes.clear();
    motor.liberar();
    marcas.liberar();
  }
  return {raiz,limites,liberar,capas,techos,puertas,puertasArmario,pantografos,prepararPegatinasInterior,actualizarPaneles:motor.actualizarPaneles,
    soporte:id=>porId.get(id),visible:id=>porId.get(id)?.visible??true};
}
