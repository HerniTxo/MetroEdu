import {panel} from './instrumentacion.mjs';
const pos=(a,r)=>[250+r*Math.cos(a*Math.PI/180),253+r*Math.sin(a*Math.PI/180)];
const limitar=(v,max)=>Math.round(Math.min(max,Math.max(0,Number(v)||0))*10)/10;
function arco(max,valor,lado,soloEscala){
 const ang=t=>90+lado*(10+150*t);
 function tramo(r,t1,t2){
  return `M${pos(ang(t1),r)} A${r} ${r} 0 0 ${Number(lado>0)} ${pos(ang(t2),r)}`;
 }
 const n=48, activos=Math.round(n*valor/max);
 let s='';
 for(let i=0;!soloEscala&&i<n;i++){
  const t=(i+.5)/n;
  s+=`<path class="${i<activos?'encendido':'apagado'}" d="${tramo(207,t-.427/n,t+.427/n)}" stroke="url(#${i<activos?'rojo-activo':'rojo-inactivo'})" stroke-width="24"/>`;
 }
 s+=`<path d="${tramo(199,0,1)}" fill="none" stroke="#ded3bb" stroke-width="4"/>`;
 for(let i=0;i<=max;i++){
  const a=ang(i/max),[x,y]=pos(a,168);
  s+=`<path d="M${pos(a,198)} L${pos(a,181)}" fill="none" stroke="#ded3bb" stroke-width="3"/><text x="${x}" y="${y}" dominant-baseline="central">${i}</text>`;
 }
 return s;
}
export function svg(tdp=9.4,freno=4,soloEscala=false){
 tdp=limitar(tdp,12);freno=limitar(freno,7);
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 515" role="img" aria-label="TDP ${tdp.toLocaleString('es-ES')} y cilindro ${freno.toLocaleString('es-ES')} kg/cm²">
 <defs>
 <radialGradient id="esfera"><stop stop-color="#292827"/><stop offset="1" stop-color="#0e1010"/></radialGradient>
 <radialGradient id="rojo-activo" gradientUnits="userSpaceOnUse" cx="250" cy="253" r="220"><stop offset=".81" stop-color="#8f0626"/><stop offset=".9" stop-color="#ff426a"/><stop offset=".95" stop-color="#fb0637"/><stop offset="1" stop-color="#9f0628"/></radialGradient>
 <radialGradient id="rojo-inactivo" gradientUnits="userSpaceOnUse" cx="250" cy="253" r="220"><stop stop-color="#31181b"/><stop offset=".93" stop-color="#4f2027"/><stop offset="1" stop-color="#301317"/></radialGradient>
 <linearGradient id="ventana" x2="0" y2="1"><stop stop-color="#3c090e"/><stop offset=".5" stop-color="#67171b"/><stop offset="1" stop-color="#400b13"/></linearGradient>
 </defs>
 <rect x="4" y="4" width="492" height="507" rx="13" fill="#17191a" stroke="#343735" stroke-width="4"/>
 <rect x="17" y="17" width="466" height="480" rx="7" fill="url(#esfera)" stroke="#080909"/>
 <g fill="none" stroke-linecap="butt" text-anchor="middle" font-family="DejaVu Sans,sans-serif" font-weight="700" font-size="21">
 <g fill="#e2d7bf" data-escala="tdp">${arco(12,tdp,1,soloEscala)}</g><g fill="#e2d7bf" data-escala="freno">${arco(7,freno,-1,soloEscala)}</g></g>
 <g fill="#ded3bb" text-anchor="middle" font-family="DejaVu Sans,sans-serif" font-weight="700">
 <text x="250" y="251" font-size="18" letter-spacing=".7">SEPSA</text>
 <text x="250" y="373" font-size="24">kg/cm²</text></g>
 <rect x="202" y="282" width="96" height="47" rx="1" fill="url(#ventana)" stroke="#541f25"/>
 <path d="M234 283V328M266 283V328" stroke="#28070e" stroke-opacity=".5"/>
 </svg>`;
}

export async function modelo(T,ficha){
  const {raiz,pintar}=await panel(T,500,515,svg(0,0,true));
  raiz.userData.actualizar=({presiones})=>pintar(ctx=>{
    for(const [id,max,lado] of [['tdp',12,1],['freno',7,-1]]){
      const activos=Math.round(48*limitar(presiones[id],max)/max);
      const ang=i=>(90+lado*(10+150*i/48))*Math.PI/180;
      for(let i=0;i<48;i++){
        ctx.beginPath();
        ctx.arc(250,253,209,ang(i+.073),ang(i+.927),lado<0);
        ctx.strokeStyle=i<activos?'#fb2248':'#472127';
        ctx.lineWidth=19;
        ctx.stroke();
      }
    }
  });
  raiz.userData.actualizar(ficha);
  return raiz;
}
