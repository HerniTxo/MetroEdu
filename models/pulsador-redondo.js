import {superficie} from './instrumentacion.mjs';

const placa='#181617', roja='#831e20';
const perfil=[[1.03,.04],[1.025,.14],[.99,.23],[.965,.26],[.735,.26],[.705,.235],[.705,.045]];
const contorno='M-1.09 -1.6H1.09V0A1.09 1.09 0 0 1 -1.09 0Z';
const limpiar=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function crear(T,reducido,colorLente,colorLuz){
 const raiz=new T.Group();
 function torno(perfil,material){
  const m=new T.Mesh(new T.LatheGeometry(perfil.map(([r,z])=>new T.Vector2(r,z)),reducido?20:96),material);
  m.rotation.x=Math.PI/2;raiz.add(m);return m;
 }
 torno(perfil,new T.MeshStandardMaterial({color:0xbab9af,metalness:.48,roughness:.36,side:T.DoubleSide}));
 const lente=torno([[0,.26],[.63,.26],[.682,.25],[.695,.226],[.695,.03],[0,.03]],new T.MeshPhysicalMaterial({color:colorLente??0xa90c20,roughness:.27,clearcoat:1,side:T.DoubleSide}));
 const support=new T.Shape();
 support.moveTo(-1.09,-1.6);support.lineTo(1.09,-1.6);support.lineTo(1.09,0);support.absarc(0,0,1.09,0,Math.PI,false);support.closePath();
 const base=new T.Mesh(new T.ExtrudeGeometry(support,{depth:.045,bevelEnabled:false,curveSegments:32}),new T.MeshStandardMaterial({color:placa,roughness:.42}));
 base.position.z=-.055;raiz.add(base);
 const canvas=document.createElement('canvas');canvas.width=960;canvas.height=190;
 const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const rotulo=new T.Mesh(new T.PlaneGeometry(2.06,.40),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
 rotulo.position.set(0,-1.31,-.008);raiz.add(rotulo);
 lente.material.emissive.set(colorLuz??0xff032c);
 lente.userData.iluminar = encendido => { lente.material.emissiveIntensity = encendido ? .88 : 0; };
 function cambiar(p){
  base.visible=rotulo.visible=p.placa!=='sin';base.material.color.set(p.placa==='roja'?roja:placa);
  lente.name = 'accion';
  lente.position.z=p.pulsado?-.17:0;
  lente.userData.iluminar(p.encendido);
  ctx.clearRect(0,0,960,190);ctx.font='76px sans-serif';ctx.fillStyle='#fff9ef';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(p.texto,480,95,890);map.needsUpdate=true;
 }
 return {raiz,cambiar,lente};
}

export function modelo(T, ficha) {
 if(ficha.arranque){
  const raiz=new T.Group();
  const aro=new T.Mesh(new T.CylinderGeometry(17.5,17.5,4,24),
    new T.MeshStandardMaterial({color:0xbcb9af,metalness:.48,roughness:.36}));
  aro.rotation.x=Math.PI/2;
  const tecla=new T.Group();
  tecla.name='accion';
  tecla.position.z=ficha.pulsado?1:3.5;
  const lente=new T.Mesh(new T.CylinderGeometry(13,13,3,24),
    new T.MeshStandardMaterial({color:0xe9b924,roughness:.55}));
  lente.rotation.x=Math.PI/2;
  const {plano,ctx,map}=superficie(T,26,10,8);
  ctx.font='bold 5px sans-serif';
  ctx.fillStyle='#32280d';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.fillText('ARRANCAR',13,5);
  map.needsUpdate=true;
  plano.position.z=1.6;
  tecla.add(lente,plano);
  raiz.add(aro,tecla);
  return raiz;
 }
 const pulsador = crear(T,ficha.detalleReducido,ficha.colorLente,ficha.colorLuz);
 pulsador.cambiar(ficha);
 return pulsador.raiz;
}
