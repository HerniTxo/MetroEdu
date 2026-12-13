import datos from '../Planos_Interiores_3D/cotas_interiores_maestras.json' with {type:'json'};
import {montarArmario} from './armario.mjs';

const g=datos.interior_envelope;
const grafito=0x293848, metal=0xc6ced4, naranja=0xf97316;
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
  const color=colores[m.objeto.slice('tren-interior-'.length)];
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
  m.paneles.forEach(([x,y,l,w],i)=>{
    const cx=x+l/2-x0,cy=y+w/2-y0;
    caja(0x151e2a,cx,cima-6,cy,l,8,w);
    caja(i===0&&m.serie===600?0xf59e0b:0xe9ecef,cx,cima-1,cy,l-20,2,w-20);
  });
}

export function construirCabina(ctx){
  const {m,a,caja,cilindro}=ctx;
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
    caja(grafito,0,0,0,a.largo,a.alto,a.ancho);
    caja(naranja,0,0,0,a.largo+2,a.alto-42,a.ancho-40);
    return;
  }
  if(m.codigo==='tabique'){
    const ancho=(a.ancho-g.cab_corridor_width)/2;
    for(const s of [-1,1]) caja(metal,10,0,s*(a.ancho-ancho)/2,20,a.alto,ancho);
    const dintel=a.alto-(2950-g.floor_z);
    caja(metal,10,(a.alto-dintel)/2,0,20,dintel,g.cab_corridor_width);
  }
}
