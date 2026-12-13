import { crearGenerador } from './generador.mjs';

const plata=0xd4d8dd, naranja=0xea580c, negro=0x171f28, vidrio=0x344354;
const lados=[-1,1];

// Intersecciones del perfil YZ con el contorno delantero del alzado M.
function proa(z) {
  const puntos=[[820,150],[900,40],[1050,0],[1200,0],[1800,130],[3490,520],[3550,620]];
  const i=puntos.findIndex(([alto])=>alto>=z);
  if (i===0) return puntos[0][1];
  const [a,x]=puntos[i-1], [b,y]=puntos[i];
  return x+(z-a)*(y-x)/(b-a);
}

function envolvente(T,modelo,g) {
  const niveles=g.cross_section_half_profile_yz.filter(([y])=>y>0);
  niveles.push([g.half_width,1200],[g.half_width,1800]);
  niveles.sort((a,b)=>a[1]-b[1]);
  const geo=new T.BufferGeometry(), vertices=[];
  const borde=niveles.map(([y,z])=>{
    const inicio=modelo.is_m ? proa(z) : 0;
    return [[inicio,z,-y],[inicio,z,y],[modelo.length,z,y],[modelo.length,z,-y]];
  });
  function cara(a,b,c,d,material) {
    geo.addGroup(vertices.length/3,6,material);
    for(const v of [a,b,c,a,c,d]) vertices.push(...v.map(n=>n/1000));
  }
  for (let i=1;i<borde.length;i++) {
    const abajo=borde[i-1],arriba=borde[i];
    for(let j=0;j<4;j++) {
      const k=(j+1)%4;
      cara(abajo[j],abajo[k],arriba[k],arriba[j],niveles[i][1]<=g.floor_height_z?1:0);
    }
  }
  cara(...borde[0].slice().reverse(),2);
  cara(...borde.at(-1),0);
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.computeVertexNormals();
  return geo;
}

function cabina({T,caja,cilindro,barra,simple,material,raiz},serie,motor) {
  // La pendiente del parabrisas sigue la línea del alzado entre 1800 y 3490 mm.
  const ang=-Math.atan(390/1690);
  function frente(color,z,y,w,h,prof=12) {
    caja(color,proa(z)-prof/2-3,z,y,prof,h,w).rotation.z=ang;
  }
  frente(negro,2640,0,2110,1670,18);
  frente(vidrio,2460,0,1980,1300,32);
  frente(negro,1470,0,2200,740,18);
  if (serie===600) frente(0xff9a22,3255,0,1640,170,34);
  else {
    frente(0x596956,3255,-670,380,170,34);
    frente(0x596956,3255,260,1200,170,34);
  }
  for (const s of lados) {
    frente(0x515c66,1380,s*690,420,260,32);
    for (const [y,color] of [[575,0xfffbef],[795,0xe74136]])
      cilindro(color,proa(1380)-54,1380,s*y,68,35,'x');
    caja(negro,830,2520,s*1410,180,880,34);
    caja(negro,810,1510,s*1404,60,660,23);
  }
  caja(vidrio,1495,2500,1406,750,1200,9);
  caja(negro,1495,925,-1370,670,170,80);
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

function carroceria(motor,raiz,modelo,serie) {
  const ctx=motor.primitivas(raiz);
  const {T,caja,material,g}=ctx, l=modelo.length;
  const geo=motor.forma('caja-'+modelo.car_type,()=>envolvente(T,modelo,g));
  raiz.add(new T.Mesh(geo,[material(plata),material(naranja),material(negro)]));
  const inicio=modelo.is_m?920:100;
  for (const s of lados) {
    caja(negro,(inicio+l-100)/2,2500,s*1400,l-inicio-100,1200,4);
    for(const [a,b,doble] of modelo.window_bays) {
      for(const x of doble?[a+1225,b-1225]:[(a+b)/2])
        caja(vidrio,x,2500,s*1407,1750,1080,12);
    }
    caja(0x818b93,(inicio+l)/2,3350,s*1375,l-inicio,14,9);
    for (const x of modelo.doors_x) ctx.cilindro(naranja,x,1750,s*1456,32,12,'z');
    if (modelo.is_m) {
      const aro=motor.forma('marca',()=>new T.TorusGeometry(.223,.023,6,28));
      for(const x of [2280,2410,2540]) {
        const marca=new T.Mesh(aro,material(naranja));
        marca.position.set(x/1000,2.5,s*1.41);
        raiz.add(marca);
      }
    }
  }
  if (modelo.is_m) cabina(ctx,serie,motor);
  for(const x of modelo.is_m?[l]:[0,l]) {
    caja(negro,x,2170,0,15,2300,2100);
    caja(0x48515a,x,2050,0,25,2000,1600);
  }
}

// Agrupar geometrías repetidas sin perder el origen de cada impacto del ratón.
function agrupar(T,raiz) {
  const lotes=new Map();
  raiz.updateMatrixWorld(true);
  raiz.traverse(mesh=>{
    if (!mesh.isMesh || Array.isArray(mesh.material)) return;
    const key=mesh.geometry.uuid+mesh.material.uuid;
    if (!lotes.has(key)) lotes.set(key,[]);
    lotes.get(key).push(mesh);
  });
  for (const meshes of lotes.values()) {
    if (meshes.length<2) continue;
    const lote=new T.InstancedMesh(meshes[0].geometry,meshes[0].material,meshes.length);
    lote.userData.ids=meshes.map((mesh,i)=>{
      lote.setMatrixAt(i,mesh.matrixWorld);
      let padre=mesh;
      while(padre && !padre.userData.id) padre=padre.parent;
      mesh.removeFromParent();
      return padre?.userData.id;
    });
    raiz.add(lote);
  }
}

export function montarTren(T,datos,catalogo,unidad,aislado=null) {
  const motor=crearGenerador(T,datos,catalogo,{simple:!aislado});
  const raiz=new T.Group(), limites=new Map();
  for (const p of unidad.coches) {
    if (aislado && aislado!==p.id) continue;
    const c=catalogo.coches.get(p.id);
    const coche=new T.Group();
    coche.name=c.id;
    coche.userData.id=c.id;
    carroceria(motor,coche,datos.cars[c.modelo],c.serie);
    for (const id of Object.values(c.zonas).flat()) {
      const grupo=motor.conjunto(id);
      if (grupo) coche.add(grupo);
    }
    coche.updateMatrixWorld(true);
    coche.traverse(n=>{
      if(n.userData.objeto) limites.set(n.name,new T.Box3().setFromObject(n,true));
    });
    agrupar(T,coche);
    if (!aislado) {
      coche.position.x=p.origenX/1000;
      coche.rotation.y=p.sentido===1?0:Math.PI;
    }
    raiz.add(coche);
    coche.updateMatrixWorld(true);
    for (const [id,box] of limites) {
      if(catalogo.montajes.get(id)?.coche===c.id) box.applyMatrix4(coche.matrixWorld);
    }
    limites.set(c.id,new T.Box3().setFromObject(coche));
  }
  function liberar() {
    raiz.traverse(n=>{if(n.isInstancedMesh)n.dispose();});
    motor.liberar();
  }
  return {raiz,limites,liberar};
}
