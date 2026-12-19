import datos from '../datos/interiores.mjs';
import {montarArmario} from './armario.mjs';
import {colorInteriorPuerta as claro,colorZocaloInterior as zocalo} from './modelos-puerta.mjs';
import {crearPegatina} from '../models/pegatina.js';
import {modelo as bombinLlaveT} from '../models/bombin-llave-t.js';
import {modelo as manillaPuerta} from '../models/manilla-puerta.js';

const g=datos.interior_envelope;
const grafito=0x293848, metal=0xc6ced4, acero=0xb4b8bc, negro=0x111418, blanco=0xf1f3f5, alturaZocalo=720;
const colores={cab_bt:0x1e3a5f,cab_aux:0x2563eb,cab_aa:0x0f766e,cab_esc:0xb45309};

// Extrusión de una planta local X,Y sobre el eje vertical de Three.js.
function extruir({T,raiz,forma,material},perfil,altura,centro,color){
  const geo=forma('planta-'+JSON.stringify(perfil),()=>{
    const planta=new T.Shape(perfil.map(([x,y])=>new T.Vector2(x,-y)));
    return new T.ExtrudeGeometry(planta,{depth:1,bevelEnabled:false}).rotateX(-Math.PI/2);
  });
  const pieza=new T.Mesh(geo,material(color));
  pieza.scale.set(.001,altura/1000,.001);
  pieza.position.y=(centro-altura/2)/1000;
  raiz.add(pieza);
}

function armario(ctx){
  const {m,a,caja}=ctx;
  const x=a.largo/2,y=a.ancho/2,h=a.alto;
  const color=colores[m.armarioModular?.tipo ?? m.objeto.slice('tren-interior-'.length)];
  if(m.armarioModular) return montarArmario(ctx,color,m.armarioModular,
    (perfil,altura,centro)=>extruir(ctx,perfil,altura,centro,color));
  if(m.chaflan){
    const d=m.chaflan;
    extruir(ctx,[[-x,-y+d],[-x+d,-y],[x,-y],[x,y],[-x,y]],h,0,color);
  }else caja(color,0,0,0,a.largo,h,a.ancho);
  // La cara de acceso mira al pasillo. Herrajes aproximados.
  const d=m.chaflan;
  caja(grafito,d/2,0,-y-2,a.largo-d-32,h-50,5);
  caja(color,d/2,0,-y-6,a.largo-d-48,h-70,6);
  caja(metal,x-68,0,-y-22,22,190,28);
}

function pupitre(ctx){
  const {m,a,caja}=ctx;
  const [x0,y0]=a.origen;
  const perfil=m.perfil.map(([x,y])=>[x-x0,y-y0]);
  const cima=a.alto/2;
  extruir(ctx,perfil,84,cima-52,0x334155);
  for(const s of [-1,1]) caja(grafito,30,-47,s*890,420,a.alto-94,740);
  caja(0x475569,-114,-47,0,180,a.alto-94,1040);
  m.paneles.forEach(([x,y,l,w])=>{
    const cx=x+l/2-x0,cy=y+w/2-y0;
    caja(0x151e2a,cx,cima-6,cy,l,8,w);
    caja(0xe9ecef,cx,cima-1,cy,l-20,2,w-20);
  });
}

function redondeado(T,ancho,alto,radio,curva=6){
  const w=ancho/2, h=alto/2, r=Math.min(radio,w,h);
  const s=new T.Shape();
  s.moveTo(-w+r,-h);
  s.lineTo(w-r,-h);
  s.absarc(w-r,-h+r,r,-Math.PI/2,0,false);
  s.lineTo(w,h-r);
  s.absarc(w-r,h-r,r,0,Math.PI/2,false);
  s.lineTo(-w+r,h);
  s.absarc(-w+r,h-r,r,Math.PI/2,Math.PI,false);
  s.lineTo(-w,-h+r);
  s.absarc(-w+r,-h+r,r,Math.PI,3*Math.PI/2,false);
  return new T.ShapeGeometry(s,curva);
}

function herrajesPaso({T,forma,material,registrarRecurso},pivote,largoHoja,anchoHoja){
  const marcar=(nodo,componente,integrado=false)=>{
    nodo.traverse(n=>{
      if(!n.isMesh)return;
      n.userData.agrupar=false;
      if(integrado)n.userData.integrado=true;
      else if(componente)n.userData.componente=componente;
    });
    return nodo;
  };
  const poner=(nodo,x,y,z,rotY=0)=>{
    nodo.position.set(x/1000,y/1000,z/1000);
    if(rotY)nodo.rotation.y=rotY;
    pivote.add(nodo);
    return nodo;
  };
  const cajaLocal=(color,x,y,z,w,h,d,comp)=>{
    const m=new T.Mesh(forma('cubo',()=>new T.BoxGeometry()),material(color));
    m.scale.set(w/1000,h/1000,d/1000);
    return marcar(poner(m,x,y,z),comp);
  };

  // Pegatinas exteriores (+X)
  const centroZ=anchoHoja/2;
  for(const [imagen,ancho,alto,y,transp,comp] of [
    ['prohibido-paso.webp',96,96,605,false,'puerta-paso/pegatina-prohibido-paso'],
    ['prohibiciones-salon.webp',430,91,380,true,'puerta-paso/pegatina-prohibiciones'],
    ['utzi-atea-libre.webp',430,91,235,true,'puerta-paso/pegatina-utzi-atea-libre']
  ]){
    const p=crearPegatina(T,{imagen,ancho:ancho/1000,alto:alto/1000,transp});
    registrarRecurso?.(p);
    poner(marcar(p,comp),largoHoja+.8,y,centroZ,Math.PI/2);
  }

  // Lector Salto exterior (+X)
  const zMando=anchoHoja-78;
  cajaLocal(acero,largoHoja+2,90,zMando,4,72,46,'puerta-paso/lector-salto');
  cajaLocal(negro,largoHoja+8,90,zMando,10,68,42,'puerta-paso/lector-salto');
  cajaLocal(0x22c55e,largoHoja+13.3,115,zMando+2,1.2,4.5,2.5,'puerta-paso/lector-salto');
  cajaLocal(0xef4444,largoHoja+13.3,115,zMando-2,1.2,4.5,2.5,'puerta-paso/lector-salto');

  // Cerradura Llave T exterior (+X)
  const escudoGeo=forma('escudo-llave-t-paso',()=>{
    const s=new T.Shape();
    const w=.028, r=.028, d=.034;
    s.absarc(0,d,r,0,Math.PI,false);
    s.lineTo(-w,-d);
    s.absarc(0,-d,r,Math.PI,0,false);
    return new T.ExtrudeGeometry(s,{depth:.004,bevelEnabled:false,curveSegments:10});
  });
  const escudo=new T.Mesh(escudoGeo,material(acero));
  poner(marcar(escudo,'puerta-paso/cerradura-llave-t'),largoHoja,-65,zMando,Math.PI/2);
  const collarGeo=forma('collar-llave-t-paso',()=>new T.CylinderGeometry(.022,.023,.011,14).rotateZ(Math.PI/2));
  const collar=new T.Mesh(collarGeo,material(acero));
  poner(marcar(collar,'puerta-paso/cerradura-llave-t'),largoHoja+7.5,-32,zMando);
  const bombin=bombinLlaveT(T,{segmentos:12});
  bombin.scale.setScalar(.015);
  registrarRecurso?.(bombin);
  poner(marcar(bombin,'puerta-paso/cerradura-llave-t'),largoHoja+12.2,-32,zMando,Math.PI/2);

  // Asa exterior embutida (+X)
  const aroAsaGeo=forma('asa-aro-paso',()=>{
    const s=new T.Shape();
    s.absarc(0,0,.027,0,Math.PI*2,false);
    const hueco=new T.Path();
    hueco.moveTo(-.018,-.003);
    hueco.lineTo(.018,-.003);
    hueco.absarc(0,-.003,.018,0,Math.PI,true);
    s.holes.push(hueco);
    return new T.ExtrudeGeometry(s,{depth:.014,bevelEnabled:false,curveSegments:12});
  });
  poner(marcar(new T.Mesh(aroAsaGeo,material(acero)),'puerta-paso/asa'),largoHoja,-180,zMando,Math.PI/2);
  const fondoAsaGeo=forma('asa-fondo-paso',()=>new T.CylinderGeometry(.022,.022,.004,12).rotateZ(Math.PI/2));
  poner(marcar(new T.Mesh(fondoAsaGeo,material(0x4b5158)),'puerta-paso/asa'),largoHoja+2,-180,zMando);

  // Placa negra pintada en la cara interior (-X), no es un elemento independiente
  const placaGeo=forma('placa-negra-paso',()=>redondeado(T,.36,.36,.018,6));
  poner(marcar(new T.Mesh(placaGeo,material(negro)),null,true),-.6,380,centroZ,-Math.PI/2);

  // Electrónica Lector Salto interior (-X) + canaleta y cable hasta el borde de bisagras
  cajaLocal(blanco,-8,90,zMando,16,78,46,'puerta-paso/electronica-salto');
  cajaLocal(0x374151,-16.2,58,zMando,1,4,4,'puerta-paso/electronica-salto');
  const finCanaleta=22, inicioCanaleta=zMando-23;
  cajaLocal(blanco,-5,74,(finCanaleta+inicioCanaleta)/2,10,14,inicioCanaleta-finCanaleta,'puerta-paso/cable-salto');
  cajaLocal(negro,-3,74,finCanaleta/2,4,4,finCanaleta,'puerta-paso/cable-salto');

  // Manilla Puerta interior (-X)
  const manilla=manillaPuerta(T,{segmentos:10});
  manilla.scale.setScalar(.1);
  registrarRecurso?.(manilla);
  poner(marcar(manilla,'puerta-paso/manilla'),0,-65,zMando,-Math.PI/2);
}

export function construirCabina(ctx){
  const {T,raiz,m,a,caja,cilindro}=ctx;
  if(m.zona==='armarios') return armario(ctx);
  if(m.codigo==='pupitre') return pupitre(ctx);
  if(m.codigo==='butaca'){
    const suelo=-a.alto/2;
    cilindro(grafito,0,suelo+20,0,190,40);
    cilindro(metal,0,suelo+240,0,65,400);
    caja(0x475569,0,suelo+490,0,a.largo,100,a.ancho);
    caja(grafito,a.largo/2-48,suelo+800,0,96,520,a.ancho);
    caja(0x475569,a.largo/2-48,suelo+1115,0,96,110,310);
    return;
  }
  if(m.codigo==='paso'){
    const marco=20, marcoAlto=21;
    for(const s of [-1,1]){
      caja(grafito,0,0,s*(a.ancho-marco)/2,a.largo,a.alto,marco);
      caja(grafito,0,s*(a.alto-marcoAlto)/2,0,a.largo,marcoAlto,a.ancho-2*marco);
    }
    const pivote=new T.Group();
    pivote.name='puerta-paso';
    pivote.userData.componente='puerta-paso';
    pivote.userData.anguloAbierto=-1.43;
    const largoHoja=36, altoHoja=a.alto-2*marcoAlto, anchoHoja=a.ancho-2*marco;
    const altoZocalo=alturaZocalo-marcoAlto, altoSuperior=altoHoja-altoZocalo;
    pivote.position.set(-a.largo/2000,0,-anchoHoja/2000);
    for(const [nombre,color,x,y,largo,alto] of [
      ['hoja-superior',claro,largoHoja/2,(altoHoja-altoSuperior)/2,largoHoja,altoSuperior],
      ['hoja-cabina',claro,largoHoja/4,(altoZocalo-altoHoja)/2,largoHoja/2,altoZocalo],
      ['hoja-salon',zocalo,3*largoHoja/4,(altoZocalo-altoHoja)/2,largoHoja/2,altoZocalo]
    ]){
      const malla=caja(color,x,y,anchoHoja/2,largo,alto,anchoHoja);
      malla.userData.agrupar=false;
      malla.userData.componente='puerta-paso/'+nombre;
      pivote.add(malla);
    }
    herrajesPaso(ctx,pivote,largoHoja,anchoHoja);
    raiz.add(pivote);
    return;
  }
  if(m.codigo==='tabique'){
    const ancho=(a.ancho-g.cab_corridor_width)/2;
    const altoSuperior=a.alto-alturaZocalo;
    for(const s of [-1,1]){
      const z=s*(a.ancho-ancho)/2;
      caja(claro,10,(a.alto-altoSuperior)/2,z,20,altoSuperior,ancho);
      caja(claro,5,(alturaZocalo-a.alto)/2,z,10,alturaZocalo,ancho);
      caja(zocalo,15,(alturaZocalo-a.alto)/2,z,10,alturaZocalo,ancho);
    }
    const dintel=a.alto-(2950-g.floor_z);
    caja(claro,10,(a.alto-dintel)/2,0,20,dintel,g.cab_corridor_width);
  }
}
