const colorPiloto = subido => subido ? '#70231d' : '#234731';
const ivory=0xe6dfce,black=0x202126
export function montarPerfilTermico(caja,x,y,z,ancho){
 return {
  cuerpo:caja(ivory,x,y,z,ancho,90,20),
  banda:caja(0xc8261a,x,y+39,z-11,ancho,8,2),
  palanca:caja(black,x,y,z-15,ancho-3,24,12)
 }
}

export function modelo(T,ficha){
let group,lever
function mesh(parent,geo,x,y,z,color){
 const obj=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.48}))
 obj.position.set(x,y,z);obj.castShadow=obj.receiveShadow=true;parent.add(obj);return obj
}
function box(parent,x,y,z,w,h,d,c,b=.012){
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
 box(group,x,.09,.404,.991,2.01,.108,ivory,.022)
 box(group,x,1.095,.44,.982,.205,.048,0xc8261a)
 print(x,.79,.469,.965,.84,c=>{
 c.fillStyle='white';c.font='bold .153px sans-serif';c.fillText('ABB',.033,.168)
 c.fillStyle='#353331';c.font='bold .109px sans-serif';c.fillText('S 28'+n,.06,.36);c.fillText('K 6 A',.06,.49)
 c.font='.074px sans-serif';c.fillText('10000',.075,.62)
 c.lineWidth=.009;c.strokeStyle='#363332';c.strokeRect(.058,.54,.27,.11)
 c.beginPath();c.moveTo(.5,.23);c.lineTo(.5,.76);c.moveTo(.736,.34);c.lineTo(.736,.43);c.moveTo(.66,.385);c.lineTo(.736,.56);c.lineTo(.736,.64);c.stroke()
 c.fillText(String(2*i+1),.71,.32);c.fillText(String(2*i+2),.71,.72)
 })
 box(group,x,0,.465,.81,.85,.045,0x151413)
 for(const side of [-1,1]){
 const cheek=mesh(group,new T.CylinderGeometry(.426,.426,.153,64),x+side*.407,0,.407,ivory)
 cheek.rotation.z=Math.PI/2
 }
 const drum=mesh(group,new T.CylinderGeometry(.395,.395,.654,64),x,0,.453,black)
 drum.rotation.z=Math.PI/2
 box(lever,x,0,.397,.62,.264,.378,0x151619,.038)
 box(group,x,-.68,.46,.39,.188,.031,0x938875)
 box(group,x,-.675,.478,.337,.135,.017,colorPiloto(ficha.subido),.006)
 for(const y of [-.99,-1.16])box(group,x,y,.413,.981,.145,.12,ivory,.034)
 }
 box(lever,0,0,.61,n-.247,.243,.21,black,.038)
 for(let i=-2;i<=2;i++)box(lever,0,i*.032,.716,n-.31,.012,.013,0x343638,.004)
 for(const [id,y] of [['superior',1.755],['inferior',-1.755]]){
 const text=ficha[id].trim()
 if(!text)continue
 const w=Math.max(1.45,n+.32)
 box(group,0,y,.034,w,.585,.075,0xbdb6a8)
 box(group,0,y,.082,w-.038,.542,.03,0x151518)
 print(0,y,.101,w,.53,c=>{
 c.fillStyle='#fcf5e8';c.textAlign='center';c.textBaseline='middle'
 c.font='bold .193px sans-serif'
 const words=text.split(' '),split=words.length>1&&text.length>13
 const rows=split?[words.shift(),words.join(' ')]:[text]
 rows.forEach((v,j)=>c.fillText(v,w/2,.265+(j-(rows.length-1)/2)*.215,w-.16))
 })
 }
 lever.name = 'accion';
 lever.rotation.x=ficha.subido?-.56:.56
 return group
}
}

export function vistaFrontal(ficha, soloCuerpo=false){
const {polos:n,subido:arriba,superior,inferior}=ficha
const perspectiva=false

const w=n*80,y=arriba?110:166
function bloque(x,y,w,h,d,c,l){
return (perspectiva?'<path d="M'+x+' '+y+'l'+d+' -'+d+'h'+w+'l-'+d+' '+d+'z M'+(x+w)+' '+y+'l'+d+' -'+d+'v'+h+'l-'+d+' '+d+'z" fill="'+l+'" stroke="#49433b" stroke-width="1"/>':'')+'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2" fill="'+c+'" stroke="#514b43" stroke-width="1"/>'
}
let s=''
for(let i=n-1;i>=0;i--){
const x=i*80
s+=bloque(x,55,79,218,23,'#e1d7be','#b2a68e')
s+=bloque(x+2,61,75,15,3,'#b73521','#8b281b')
s+=bloque(x+4,107,71,100,6,'#eee4ce','#b5a992')
s+=bloque(x+16,116,47,82,3,'#383432','#23211e')
s+='<g class="corredera" transform="translate(0 '+y+')">'+bloque(x+19,0,42,38,10,'#191a1c','#424348')+'</g>'
s+=bloque(x+26,220,27,13,2,colorPiloto(arriba),'#65574b')
for(const a of [246,259])s+=bloque(x+2,a,75,6,3,'#bcb097','#978b78')
}
s+='<g class="corredera" transform="translate(0 '+y+')">'+bloque(7,6,w-14,17,11,'#232427','#55565a')+'</g>'
for(const [a,t] of [[11,superior],[294,inferior]])if(t){
s+=bloque(0,a,w,27,3,'#15191d','#404549')
const seguro=t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))
s+='<text x="'+w/2+'" y="'+(a+18)+'" text-anchor="middle" fill="#faf7ef" font-family="sans-serif" font-weight="700" font-size="'+Math.min(15,(w-8)/Math.max(t.length*.65,1))+'">'+seguro+'</text>'
}
const encuadre=soloCuerpo?'0 55 '+w+' 218':'-38 -8 '+(w+85)+' 350'
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+encuadre+'">'+s+'</svg>'
}
