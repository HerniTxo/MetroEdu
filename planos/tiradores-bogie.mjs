import {movimiento} from './movimiento.mjs';

// Separación estimada en la foto, como fracción de la distancia entre ejes.
export function posicionesTiradores(g){
  return [-.145*g.bogie_wheelbase,.145*g.bogie_wheelbase];
}

export function montarTiradores(ctx){
  const {T,g,raiz,forma,material,simple}=ctx;
  const soporte=forma('soporte-tirador-bogie',()=>new T.BoxGeometry(.093,.155,.058));
  const gancho=forma('gancho-tirador-bogie',()=>{
    const perfil=new T.Shape();
    perfil.moveTo(-.025,.032).lineTo(.14,-.024)
      .quadraticCurveTo(.18,-.038,.171,-.08).lineTo(.151,-.087)
      .quadraticCurveTo(.154,-.053,.119,-.058)
      .lineTo(.022,-.051).lineTo(-.025,-.025).closePath();
    const geo=new T.ExtrudeGeometry(perfil,{depth:.044,bevelEnabled:false,curveSegments:2});
    geo.translate(0,0,-.022);
    return geo.rotateY(-Math.PI/2);
  });
  const cable=forma('cable-tirador-bogie-'+simple,()=>{
    const curva=new T.CubicBezierCurve3(
      new T.Vector3(0,-.1,-.022),
      new T.Vector3(0,-.61,-.025),
      new T.Vector3(.28,-.38,-.16),
      new T.Vector3(.48,-.17,-.37)
    );
    return new T.TubeGeometry(curva,simple?8:14,.009,simple?4:6,false);
  });
  for(const lado of [-1,1])for(const x of posicionesTiradores(g)){
    const conjunto=new T.Group();
    conjunto.name='Tirador '+(x<0?1:2)+' · '+(lado>0?'izquierdo':'derecho');
    conjunto.position.set(x/1000,.736,lado*1.235);
    conjunto.rotation.y=lado<0?Math.PI:0;
    raiz.add(conjunto);

    const fijo=new T.Mesh(soporte,material(0x656361));
    fijo.name='Soporte del tirador';
    fijo.position.set(0,.01,-.039);
    const movil=new T.Mesh(gancho,material(0x99938c));
    movil.name='Gancho abatible';
    movil.userData.tiradorBogie=true;
    movil.userData.agrupar=false;
    const funda=new T.Mesh(cable,material(0x85584e));
    funda.name='Cable del tirador';
    funda.scale.x=Math.sign(x)*lado;
    conjunto.add(fijo,movil,funda);
  }
}

export function marcarTiradores(ctx,modelo,lado){
  const {T,g,raiz,forma,material}=ctx;
  const anchoA=.028, superior=954, inferior=864;
  function superficie(altura){
    const perfil=g.cross_section_half_profile_yz.filter(([y])=>y>0);
    const i=perfil.findIndex(([,z])=>z>=altura);
    const [y0,z0]=perfil[i-1], [y1,z1]=perfil[i];
    return (y0+(y1-y0)*(altura-z0)/(z1-z0))/1000+.002;
  }
  const geo=forma('flecha-tirador-bogie',()=>{
    const forma=new T.BufferGeometry();
    forma.setAttribute('position',new T.Float32BufferAttribute([
      -anchoA,superior/1000,superficie(superior),0,inferior/1000,superficie(inferior),
      anchoA,superior/1000,superficie(superior)
    ],3));
    forma.computeVertexNormals();
    return forma;
  });
  for(const centro of modelo.bogie_centers)for(const x of posicionesTiradores(g)){
    const marca=new T.Mesh(geo,material(0xffffff));
    marca.name='Flecha del tirador';
    marca.position.x=(centro+x)/1000;
    marca.rotation.y=lado<0?Math.PI:0;
    raiz.add(marca);
  }
}

const maniobras=new WeakMap();

export function alternarTirador(nodo,dibujar){
  if(!nodo?.userData.tiradorBogie)return false;
  if(!maniobras.has(nodo))maniobras.set(nodo,movimiento());
  const origen=nodo.rotation.x;
  nodo.userData.levantado=!nodo.userData.levantado;
  const destino=nodo.userData.levantado?-Math.PI*.34:0;
  maniobras.get(nodo).iniciar(t=>{
    nodo.rotation.x=origen+(destino-origen)*t;
    dibujar();
  });
  return true;
}
