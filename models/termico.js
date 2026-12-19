const colorPiloto = subido => subido ? '#70231d' : '#234731';
const ivory=0xe6dfce,black=0x202126
export function modelo(T,ficha,{simple=false}={}){
let group,lever
function mesh(parent,geo,x,y,z,color){
 const obj=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.48}))
 obj.position.set(x,y,z);obj.castShadow=obj.receiveShadow=true;parent.add(obj);return obj
}
function box(parent,x,y,z,w,h,d,c,b=.012){
 if(simple)return mesh(parent,new T.BoxGeometry(w,h,d),x,y,z,c)
 const a=w/2-b,k=h/2-b,shape=new T.Shape()
 shape.moveTo(-a,-k);shape.lineTo(a,-k);shape.lineTo(a,k);shape.lineTo(-a,k);shape.closePath()
 const g=new T.ExtrudeGeometry(shape,{depth:d-2*b,bevelSegments:3,bevelSize:b,bevelThickness:b})
 g.center();return mesh(parent,g,x,y,z,c)
}
function print(x,y,z,w,h,paint){
 const canvas=document.createElement('canvas');canvas.width=Math.round(512*w);canvas.height=Math.round(512*h)
 const ctx=canvas.getContext('2d');ctx.scale(512,512);paint(ctx)
 const obj=mesh(group,new T.PlaneGeometry(w,h),x,y,z,0xffffff)
 obj.material.map=new T.CanvasTexture(canvas);obj.material.map.colorSpace=T.SRGBColorSpace;obj.material.alphaTest=.35;obj.castShadow=false
}
{
 const n=ficha.polos
 group=new T.Group();lever=new T.Group();group.add(lever);lever.position.set(0,.01,.46)
 for(let i=0;i<n;i++){
 const x=i-(n-1)/2
 box(group,x,0,-.17,.994,2.55,1.12,ivory,.036)
 if(!simple)box(group,x,.09,.404,.991,2.01,.108,ivory,.022)
 box(group,x,1.095,.44,.982,.205,.048,0xc8261a)
 if(!simple)print(x,.79,.469,.965,.84,c=>{
 c.fillStyle='white';c.font='bold .153px sans-serif';c.fillText('ABB',.033,.168)
 c.fillStyle='#353331';c.font='bold .109px sans-serif';c.fillText('S 28'+n,.06,.36);c.fillText('K 6 A',.06,.49)
 c.font='.074px sans-serif';c.fillText('10000',.075,.62)
 c.lineWidth=.009;c.strokeStyle='#363332';c.strokeRect(.058,.54,.27,.11)
 c.beginPath();c.moveTo(.5,.23);c.lineTo(.5,.76);c.moveTo(.736,.34);c.lineTo(.736,.43);c.moveTo(.66,.385);c.lineTo(.736,.56);c.lineTo(.736,.64);c.stroke()
 c.fillText(String(2*i+1),.71,.32);c.fillText(String(2*i+2),.71,.72)
 })
 if(!simple){
 box(group,x,0,.465,.81,.85,.045,0x151413)
 for(const side of [-1,1]){
 const cheek=mesh(group,new T.CylinderGeometry(.426,.426,.153,64),x+side*.407,0,.407,ivory)
 cheek.rotation.z=Math.PI/2
 }
 const drum=mesh(group,new T.CylinderGeometry(.395,.395,.654,64),x,0,.453,black)
 drum.rotation.z=Math.PI/2
 }
 if(!simple)box(lever,x,0,.397,.62,.264,.378,0x151619,.038)
 if(!simple){
 box(group,x,-.68,.46,.39,.188,.031,0x938875)
 box(group,x,-.675,.478,.337,.135,.017,colorPiloto(ficha.subido),.006).name='piloto'
 for(const y of [-.99,-1.16])box(group,x,y,.413,.981,.145,.12,ivory,.034)
 }
 }
 box(lever,0,0,.61,n-.247,.243,.21,black,.038)
 if(!simple)for(let i=-2;i<=2;i++)box(lever,0,i*.032,.716,n-.31,.012,.013,0x343638,.004)
 for(const [id,y] of [['superior',1.755],['inferior',-1.755]]){
 const text=ficha[id]?.trim()
 if(!text)continue
 const w=Math.max(1.45,n+.32)
 if(!simple)box(group,0,y,.034,w,.585,.075,0xbdb6a8)
 box(group,0,y,.082,w-.038,.542,.03,0x151518)
 if(!simple)print(0,y,.101,w,.53,c=>{
 c.fillStyle='#fcf5e8';c.textAlign='center';c.textBaseline='middle'
 c.font='bold .193px sans-serif'
 const words=text.split(' '),split=words.length>1&&text.length>13
 const rows=split?[words.shift(),words.join(' ')]:[text]
 rows.forEach((v,j)=>c.fillText(v,w/2,.265+(j-(rows.length-1)/2)*.215,w-.16))
 })
 }
 if(simple)lever.traverse(n=>{n.userData.agrupar=false});
 lever.name = 'accion';
 lever.rotation.x=ficha.subido?-.56:.56
 return group
}
}
