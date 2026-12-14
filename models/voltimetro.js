import {indicador} from './instrumentacion.mjs';
const marcas = Array.from({length:41},(_,i)=>{
 const angulo=-120+i*6, principal=i%10===0, medio=i%5===0;
 const rojo=i===30;
 const r=principal?112:medio?118:123;
 const a=(angulo-90)*Math.PI/180;
 const texto=(i/20).toLocaleString('es-ES');
 return `<path transform="rotate(${angulo} 250 267)" d="M250 ${267-r}V133" stroke="${rojo?'#df2431':'#edc9a5'}" stroke-width="${principal?4.6:2.6}" stroke-linecap="round"/>${principal?`<text x="${250+97*Math.cos(a)}" y="${267+97*Math.sin(a)}" dominant-baseline="central">${texto}</text>`:''}`;
}).join('');
export function tension(valor){
 const n=Number(valor);
 return Number.isFinite(n)?Math.min(2,Math.max(0,n)):0;
}
export function svg(valor=1.7,soloEscala=false){
 const v=tension(valor);
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" role="img" aria-label="Tensión de línea: ${v.toLocaleString('es-ES')} kV">
 <defs>
 <linearGradient id="marco" x2=".8" y2="1"><stop stop-color="#565755"/><stop offset=".18" stop-color="#282927"/><stop offset=".75" stop-color="#151615"/><stop offset="1" stop-color="#3b3c39"/></linearGradient>
 <radialGradient id="esfera" cx=".35" cy=".27" r=".83"><stop stop-color="#353332"/><stop offset="1" stop-color="#141413"/></radialGradient>
 <linearGradient id="cubo" x2="0" y2="1"><stop stop-color="#1b1b1a"/><stop offset=".48" stop-color="#080808"/><stop offset="1" stop-color="#020202"/></linearGradient>
 <linearGradient id="vidrio" x2=".78" y2="1"><stop stop-color="#edf0eb" stop-opacity=".16"/><stop offset=".44" stop-color="#edf0eb" stop-opacity="0"/><stop offset=".78" stop-color="#edf0eb" stop-opacity=".025"/><stop offset="1" stop-color="#edf0eb" stop-opacity=".1"/></linearGradient>
 </defs>
 <rect x="18" y="18" width="464" height="464" rx="8" fill="url(#marco)" stroke="#686963" stroke-width="2"/>
 <rect x="36" y="36" width="428" height="428" rx="5" fill="#141514" stroke="#080908" stroke-width="4"/>
 <path d="M39 40H461L432 70H68Z" fill="#363632"/><path d="M39 460H461L432 426H68Z" fill="#41423d"/>
 <path d="M39 40L68 70V426L39 460Z" fill="#242522"/><path d="M461 40L432 70V426L461 460Z" fill="#262723"/>
 <circle cx="250" cy="267" r="141" fill="url(#esfera)" stroke="#46423b" stroke-width="2"/>
 <g fill="#f3d9b8" font-family="DejaVu Sans,sans-serif" font-weight="700" font-size="24" text-anchor="middle">${marcas}
 <text x="250" y="351" font-size="37">kV</text>
 <text x="250" y="375" font-size="18" letter-spacing="1">Tensión de Línea</text>
 <text x="250" y="395" font-size="10">1500 V · 50 mA</text></g>
 <g fill="#1e1e1c" stroke="#3b3934"><circle cx="209" cy="317" r="7"/><circle cx="294" cy="317" r="7"/></g>
 <path d="M206 321L212 313M290 317H298" stroke="#777168" stroke-width="1.5"/>
 ${soloEscala?"":` <g id="aguja" transform="rotate(${-120+v*120} 250 267)">
 <path d="M245 274L246 161L249 153L250 132L251 153L254 161L255 274Z" fill="#f2e8d0" stroke="#645c4b" stroke-width=".7"/>
 <path d="M248 259L248 163L250 155" fill="none" stroke="#fff9eb" stroke-width="1.3"/>
 </g>
 <circle cx="250" cy="267" r="46" fill="url(#cubo)" stroke="#191919"/>
`} <rect x="39" y="39" width="422" height="422" rx="4" fill="url(#vidrio)" stroke="#9e9c91" stroke-opacity=".23"/>
 </svg>`;
}

export const grados=valor=>-120+tension(valor)*120;
export function modelo(T,{medida:{valor}}){
  return indicador(T,svg(valor,true),grados(valor));
}
