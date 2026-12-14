import {indicador} from './instrumentacion.mjs';
export const angulo = valor => valor * 120 / 140;
const marcas = Array.from({length:29},(_,i)=>{
 const v=(i-14)*10;
 const principal=v===0||Math.abs(v)%50===0||Math.abs(v)===140;
 const giro=angulo(v);
 const a=(giro-90)*Math.PI/180;
 const r=Math.abs(v)===140?113:97;
 const etiqueta=principal&&v!==0?`<text x="${250+r*Math.cos(a)}" y="${267+r*Math.sin(a)}" dominant-baseline="central" font-size="${Math.abs(v)===140?15:24}">${Math.abs(v)}</text>`:'';
 return `<path transform="rotate(${giro} 250 267)" d="M250 ${principal?154:145}V133" stroke="#edc9a5" stroke-width="${principal?4.6:2.6}" stroke-linecap="round"/>${etiqueta}`;
}).join('');
export function esfuerzo(valor){
 const n=Number(valor);
 return Number.isFinite(n)?Math.min(140,Math.max(-140,n)):0;
}
export function svg(valor=0,soloEscala=false){
 const v=esfuerzo(valor);
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" role="img" aria-label="${v<0?"Frenado":v>0?"Tracción":"Esfuerzo"}: ${Math.abs(v)} kN">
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
 <text x="250" y="351" font-size="37">kN</text>
 <text x="173" y="351" font-size="17">Frenado</text><text x="327" y="351" font-size="17">Tracción</text>
 <text x="250" y="395" font-size="10">4–20 mA</text></g>
 <g fill="#1e1e1c" stroke="#3b3934"><circle cx="209" cy="317" r="7"/><circle cx="294" cy="317" r="7"/></g>
 <path d="M206 321L212 313M290 317H298" stroke="#777168" stroke-width="1.5"/>
 ${soloEscala?"":` <g id="aguja" transform="rotate(${angulo(v)} 250 267)">
 <path d="M245 274L246 161L249 153L250 132L251 153L254 161L255 274Z" fill="#f2e8d0" stroke="#645c4b" stroke-width=".7"/>
 <path d="M248 259L248 163L250 155" fill="none" stroke="#fff9eb" stroke-width="1.3"/>
 </g>
 <circle cx="250" cy="267" r="46" fill="url(#cubo)" stroke="#191919"/>
`} <rect x="39" y="39" width="422" height="422" rx="4" fill="url(#vidrio)" stroke="#9e9c91" stroke-opacity=".23"/>
 </svg>`;
}

export const grados=valor=>angulo(esfuerzo(valor));
export function modelo(T,{medida:{valor}}){
  return indicador(T,svg(valor,true),grados(valor));
}
