// Ambas fichas construyen la misma llave en coordenadas locales.
export function modelo(T,ficha){
 const fijo=Boolean(ficha.manipulador)
 const montado=fijo||ficha.id==='alojamiento-inversor'
 const reducido=Boolean(ficha.detalleReducido)
  function group(parent){
   const g=new T.Group()
   parent.add(g)
   return g
  }
  const world=new T.Group(),pivot=group(world),key=group(pivot),base=group(world)
  const surface=(color,roughness=.5,metalness=.05)=>new T.MeshStandardMaterial({color,roughness,metalness})
  const rubber=surface(0x242322,.46),metal=surface(0xbcb4a6,.34,.47),black=surface(0x090909),blue=surface(0x154e86,.32)
  const noise=new Uint8Array(256*256)
  let semilla=71
  function muestra(){
   semilla=(Math.imul(1664525,semilla)+1013904223)>>>0
   return semilla/4294967296
  }
  for(let i=0;i<noise.length;i++)noise[i]=muestra()*256
  const texture=new T.DataTexture(noise,256,256,T.RedFormat)
  texture.magFilter=T.LinearFilter
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.needsUpdate=true
  rubber.bumpMap=texture
  rubber.bumpScale=.008
  function mesh(parent,geometry,material,x=0,y=0,z=0){
   const obj=new T.Mesh(geometry,material)
   obj.position.set(x,y,z)
   parent.add(obj)
   return obj
  }
  function solid(parent,shape,depth,r,material){
   const geo=new T.ExtrudeGeometry(shape,{depth,bevelSize:r,bevelThickness:r,bevelSegments:1,curveSegments:reducido?4:10})
   geo.translate(0,0,-depth/2)
   return mesh(parent,geo,material)
  }
  const fork=new T.Shape()
  fork.moveTo(-.25,-.54)
  fork.lineTo(-.25,.04)
  fork.lineTo(.25,.04)
  fork.lineTo(.25,-.54)
  fork.bezierCurveTo(.59,-.54,.8,.42,.16,.57)
  fork.lineTo(.16,1.25)
  fork.lineTo(-.16,1.25)
  fork.lineTo(-.16,.57)
  fork.bezierCurveTo(-.8,.42,-.59,-.54,-.25,-.54)
  const blade=solid(key,fork,.16,.022,metal)
  function pin(radius,length,y,z,material){
   const o=mesh(key,new T.CylinderGeometry(radius,radius,length,reducido?12:20),material,0,y,z)
   o.rotation.x=Math.PI/2
  }
  pin(.095,.174,.31,.181,metal)
  pin(.084,.014,.31,.273,metal)
  const coupling=group(key)
  coupling.add(blade,key.children[1],key.children[2])
  coupling.rotation.y=-Math.PI/2
  coupling.scale.z=.75
  mesh(key,new T.CylinderGeometry(.187,.187,.12,reducido?12:20),metal,0,1.08,0)
  const profile=new T.Shape()
  profile.moveTo(-.36,1.24)
  profile.lineTo(.29,1.24)
  profile.quadraticCurveTo(.38,1.24,.39,1.38)
  profile.lineTo(.41,2.22)
  profile.quadraticCurveTo(.41,2.51,.76,2.57)
  profile.lineTo(1.05,2.62)
  profile.bezierCurveTo(1.58,2.72,1.47,3.38,1.03,3.4)
  profile.lineTo(.11,3.4)
  profile.bezierCurveTo(-.49,3.39,-.54,2.8,-.52,2.27)
  profile.lineTo(-.49,1.38)
  profile.quadraticCurveTo(-.49,1.24,-.36,1.24)
  solid(key,profile,1.12,.15,rubber).rotation.y=-Math.PI/2
  const barGeo=reducido?new T.BoxGeometry(.032,1.08,.055):new T.CapsuleGeometry(.032,1.08,3,6)
  const bars=new T.InstancedMesh(barGeo,rubber,11)
  const dummy=new T.Object3D()
  dummy.rotation.z=Math.PI/2
  for(let i=0;i<11;i++){
   dummy.position.set(0,3.55,.06+i*.098)
   dummy.updateMatrix()
   bars.setMatrixAt(i,dummy.matrix)
  }
  bars.instanceMatrix.needsUpdate=true;bars.computeBoundingBox();bars.computeBoundingSphere()
  key.add(bars)
  const sideGeo=reducido?new T.BoxGeometry(.046,.53,.046):new T.CapsuleGeometry(.023,.53,3,6)
  const sideBars=new T.InstancedMesh(sideGeo,rubber,6)
  dummy.rotation.set(0,0,0)
  for(let i=0;i<6;i++){
   dummy.position.set(.568,1.91,.24+i*.047)
   dummy.updateMatrix()
   sideBars.setMatrixAt(i,dummy.matrix)
  }
  sideBars.instanceMatrix.needsUpdate=true;sideBars.computeBoundingBox();sideBars.computeBoundingSphere()
  key.add(sideBars)
  pin(.13,.05,1.86,.567,metal)
  pin(.082,.055,1.86,.57,black)
  mesh(key,new T.BoxGeometry(.14,.02,.012),metal,0,1.86,.602).rotation.z=.6
  if(montado){
  const shell=new T.Shape()
  shell.moveTo(-2.2,0)
  shell.quadraticCurveTo(0,2.1,2.2,0)
  shell.closePath()
  for(const side of [-1,1]){
   const wall=solid(base,shell,.052,.012,blue)
   wall.position.z=side*.9
  }

  base.rotation.y=-Math.PI/2
  const height=x=>1.05*(1-x*x/4.84)
  const width=x=>.39*Math.sqrt(Math.max(0,1-(x/1.66)**4))*(1+.19*Math.cos(3*x))
  function strip(edge1,edge2,material){
   const points=[],indices=[]
   const pasos=reducido?20:48
   for(let i=0;i<=pasos;i++){
    const x=i/pasos*4.4-2.2
    points.push(x,...edge1(x),x,...edge2(x))
    const j=i*2
    if(i)indices.push(j-2,j-1,j,j,j-1,j+1)
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
   geo.setIndex(indices)
   geo.computeVertexNormals()
   material.side=T.DoubleSide
   mesh(base,geo,material)
  }
  const worn=surface(0xa19781,.64,.32)
  const bristles=[],colors=[]
  for(const side of [-1,1]){
   const rim=x=>width(x)+(Math.abs(x)<1.66?.025+.012*Math.sin(91*x):0)
   strip(x=>[height(x),side*rim(x)],x=>[height(x),side*.91],blue)
   strip(x=>[height(x),side*rim(x)],x=>[Math.max(0,height(x)-.025),side*width(x)],worn)
   strip(x=>[Math.max(0,height(x)-.025),side*width(x)],x=>[Math.max(0,height(x)-.14),side*width(x)],black)
   for(let i=0;i<(reducido?0:180);i++){
    const x=3.31*(muestra()-.5),y=height(x)-.04-muestra()*.11
    const gap=.61*Math.exp(-((x/.65)**4))+.07+muestra()*.14
    bristles.push(x,y,side*width(x),x+.08*muestra(),y-.1*muestra(),side*width(x)*gap)
    const c=.015+.095*muestra()**3
    colors.push(c,c*.87,c*.72,c*.62,c*.56,c*.5)
   }
   mesh(base,new T.BoxGeometry(.83,.35,.08),surface(0x413c35),0,.46,side*.22)
  }
  const fibers=new T.BufferGeometry()
  fibers.setAttribute('position',new T.Float32BufferAttribute(bristles,3))
  fibers.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  base.add(new T.LineSegments(fibers,new T.LineBasicMaterial({vertexColors:true})))
  mesh(base,new T.BoxGeometry(4.18,.08,1.8),black,0,.045,0)
  }
  key.rotation.y=Math.PI
  key.scale.set(1.38,.85,.86)
  key.name=key.userData.componente='inversor'
  coupling.name=coupling.userData.componente='inversor/acoplamiento'
  if(montado){
    base.name=base.userData.componente='alojamiento'
    pivot.name=pivot.userData.componente='pivote'
    key.visible=fijo||Boolean(ficha.insertado)
    key.position.y=.55
    pivot.rotation.x=-(ficha.marcha||0)*.61
    world.userData.transicion=({insertado,marcha})=>{
      const y=key.visible?key.position.y:1.9,a=pivot.rotation.x
      const instalado=fijo||insertado
      const destino=instalado?.55:1.9
      return t=>{
        key.visible=instalado||t<1
        key.position.y=key.visible?y+(destino-y)*t:.55
        pivot.rotation.x=t===1?-marcha*.61:a+(-marcha*.61-a)*t
      }
    }
  }else{
    world.remove(base)
    key.position.y=-1.28
  }
  return world
}
