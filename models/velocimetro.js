import {panel} from './instrumentacion.mjs';
const angulo = v => (105+v*3.3)*Math.PI/180;
const punto = (v,r) => [250+r*Math.cos(angulo(v)),244+r*Math.sin(angulo(v))];
function tramo(v,r,a) {
  return `M${punto(v-a,r)} A ${r} ${r} 0 ${a*6.6>180?1:0} 1 ${punto(v+a,r)}`;
}
const escala = Array.from({length:21},(_,i)=>{
 const v=i*5, mayor=i%2===0;
 const [x,y]=punto(v,148);
 return `<path d="M${punto(v,mayor?165:179)} L${punto(v,205)}" stroke="#ded4bb" stroke-width="${mayor?3.8:2.6}"/>${mayor?`<text x="${x}" y="${y}" dominant-baseline="central">${v}</text>`:''}`;
}).join('');
const trazos=['5,2 24,2 20,6 8,6','25,3 22,19 18,17 21,7','21,21 18,37 14,33 17,23','3,38 8,34 14,34 18,38','3,36 0,32 3,22 7,23','4,19 7,4 10,7 8,17','5,20 9,17 17,17 20,20 16,23 8,23'];
const digitos=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
export function estado(actual,objetivo){
 const limitar = v => Math.round(Math.min(100,Math.max(0,Number(v)||0)));
 actual=limitar(actual);objetivo=limitar(objetivo);
 return {actual,objetivo,aviso:actual>objetivo};
}
export function svg(velocidad,limite,soloEscala=false){
 const {actual,objetivo,aviso}=estado(velocidad,limite);
 const cifras=String(actual);
 const leds=soloEscala?"":Array.from({length:101},(_,i)=>`<path d="${tramo(i,215,.36)}" stroke="${i<=actual?'#45ef39':'#233c31'}" stroke-width="14"/>`).join('');
 const display=soloEscala?"":[...cifras].map((n,i)=>`<g transform="translate(${207+(3-cifras.length+i)*32} 321)">${trazos.map((p,j)=>digitos[n].includes('abcdefg'[j])?`<polygon points="${p}"/>`:'').join('')}</g>`).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 490" role="img" aria-label="Velocidad ${actual} km/h. Objetivo ${objetivo} km/h.${aviso?' Sobrevelocidad.':''}">
 <defs><radialGradient id="fondo"><stop stop-color="#292a2b"/><stop offset="1" stop-color="#0e1011"/></radialGradient><filter id="brillo" x="-60%" y="-80%" width="220%" height="260%"><feGaussianBlur stdDeviation="3"/></filter></defs>
 <rect x="4" y="4" width="492" height="482" rx="14" fill="#17191b" stroke="#363c40" stroke-width="4"/>
 <rect x="18" y="18" width="464" height="454" rx="7" fill="url(#fondo)" stroke="#080909"/>
 <path d="${tramo(50,187,50)}" fill="none" stroke="#502326" stroke-width="17"/>
 ${leds}
 <path d="${tramo(50,198,50)}" fill="none" stroke="#d7ccb1" stroke-width="5"/>
 <g text-anchor="middle" fill="#e7dcc1" font-family="sans-serif" font-weight="700" font-size="21">${escala}<text x="250" y="302" font-size="22">km/h</text></g>
 ${soloEscala?"":`<path d="${tramo(objetivo,187,.36)}" stroke="#ff2355" stroke-width="21" filter="url(#brillo)"/>
 <path d="${tramo(objetivo,187,.36)}" stroke="#ff647f" stroke-width="18"/>`}
 <rect x="193" y="310" width="114" height="59" rx="4" fill="#340a18" stroke="#4d1929"/>
 <g class="${aviso?'cifras parpadeo':'cifras'}"><g fill="#ff0047" filter="url(#brillo)">${display}</g><g fill="#ff6384">${display}</g></g>
 </svg>`;
}

export async function modelo(T,ficha){
  const {raiz,pintar}=await panel(T,500,490,svg(0,0,true));
  const segmentos=Array.from({length:101},(_,i)=>new Path2D(tramo(i,215,.36)));
  const barras=trazos.map(d=>new Path2D('M'+d+'Z'));
  raiz.userData.actualizar=({actual,objetivo},visible=true)=>{
    const datos=estado(actual,objetivo);
    pintar(ctx=>{
      ctx.lineWidth=14;
      segmentos.forEach((s,i)=>{
        ctx.strokeStyle=i<=datos.actual?'#45ef39':'#233c31';
        ctx.stroke(s);
      });
      ctx.strokeStyle='#ff647f';
      ctx.lineWidth=18;
      ctx.stroke(new Path2D(tramo(datos.objetivo,187,.36)));
      if(datos.aviso&&!visible)return;
      const texto=String(datos.actual);
      ctx.fillStyle='#ff6384';
      ctx.save();
      ctx.translate(207+(3-texto.length)*32,321);
      for(const n of texto){
        barras.forEach((b,j)=>{if(digitos[n].includes('abcdefg'[j]))ctx.fill(b)});
        ctx.translate(32,0);
      }
      ctx.restore();
    });
  };
  raiz.userData.actualizar(ficha);
  return raiz;
}
