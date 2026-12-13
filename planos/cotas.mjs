import { metros } from './generador.mjs';
import { enUnidad } from './catalogo.mjs';

// Los extremos proceden de las cotas del catálogo, nunca de la malla de visualización.
function segmentos(g,cat,unidad,aislado,id) {
  const m=cat.montajes.get(id);
  const coche=cat.coches.get(m?.coche ?? id ?? aislado);
  const p=m?.posicion;
  const global=!aislado && coche && unidad.coches.find(c=>c.id===coche.id);
  const convertir=v=>metros(global?enUnidad(global,v):v);
  const resultado=[];
  function linea(a,b) {
    resultado.push([convertir(a),convertir(b),Math.round(Math.hypot(...a.map((v,i)=>v-b[i])))]);
  }
  if(!m){
    const l=coche?.longitud ?? unidad.longitud;
    linea([0,0,g.roof_shroud_top_z],[l,0,g.roof_shroud_top_z]);
    linea([0,-g.half_width,g.floor_height_z],[0,g.half_width,g.floor_height_z]);
    linea([0,0,0],[0,0,g.floor_height_z]);
  } else if(p && !p.referencia){
    const ejes=[p.x,p.y,p.z];
    const base=ejes.map((v,i)=>Array.isArray(v)?v[0]:v);
    if(m.zona==='cubierta') base[2]=g.roof_top_body_z;
    if(m.zona==='bogies' && !m.padre) base[2]=0;
    if(base.every(Number.isFinite)){
      ejes.forEach((v,i)=>{
        if(!Array.isArray(v)) return;
        const fin=base.slice();
        fin[i]=v[1];
        linea(base,fin);
      });
      if(m.objeto==='tren-eje') linea([p.x,0,0],[p.x,0,g.wheel_diameter_new]);
      if(m.objeto==='tren-scharfenberg') linea(base,[-g.scharfenberg_extended_protrusion,0,p.z]);
    }
  }
  return resultado;
}

export function crearCotas(T,marco,datos,cat,unidad,aislado) {
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');
  marco.append(svg);
  function nodo(tag,attrs){
    const e=document.createElementNS(ns,tag);
    for(const [k,v] of Object.entries(attrs)) e.setAttribute(k,v);
    svg.append(e);
    return e;
  }
  return (cam,id,activo)=>{
    svg.replaceChildren();
    if(!activo) return;
    const w=marco.clientWidth,h=marco.clientHeight;
    function proyectar(p){
      const v=new T.Vector3(...p).project(cam);
      return new T.Vector2((v.x+1)*w/2,(1-v.y)*h/2);
    }
    const etiquetas=[];
    for(const [a,b,mm] of segmentos(datos.shared_geometry,cat,unidad,aislado,id)){
      const u=proyectar(a),v=proyectar(b);
      const d=v.clone().sub(u);
      if(d.length()<12) continue;
      const centro=u.clone().lerp(v,.5);
      const normal=new T.Vector2(-d.y,d.x).normalize();
      if(normal.dot(centro.clone().sub(new T.Vector2(w/2,h/2)))<0) normal.negate();
      const punto=(p,k)=>p.clone().addScaledVector(normal,k).toArray().join(',');
      const pos=centro.addScaledVector(normal,28);
      pos.x=T.MathUtils.clamp(pos.x,50,w-50);
      pos.y=T.MathUtils.clamp(pos.y,14,h-14);
      if(etiquetas.some(p=>Math.abs(p.x-pos.x)<88 && Math.abs(p.y-pos.y)<21)) continue;
      etiquetas.push(pos);
      nodo('path',{d:'M'+punto(u,0)+' L'+punto(u,22)+' M'+punto(u,15)+' L'+punto(v,15)+
        ' M'+punto(v,0)+' L'+punto(v,22),stroke:'#009987','stroke-width':2,fill:'none'});
      nodo('text',{x:pos.x,y:pos.y+5,'text-anchor':'middle'}).textContent=mm.toLocaleString('es-ES')+' mm';
    }
  };
}
