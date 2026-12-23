import {indicador} from './instrumentacion.mjs';

// El fondo conserva las coordenadas del SVG, incluida la marca roja a -4°.
const escala=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
<defs>
<linearGradient id="frame" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#41423e"/><stop offset=".5" stop-color="#1c1d1b"/><stop offset="1" stop-color="#30312e"/></linearGradient>
<linearGradient id="face" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#333230"/><stop offset="1" stop-color="#20211f"/></linearGradient>
</defs>
<g id="base">
<rect x="3" y="3" width="294" height="294" rx="5" fill="url(#frame)" stroke="#62645d" stroke-width="1.2"/>
<rect x="13" y="13" width="274" height="274" rx="4" fill="#080908"/>
<rect x="17" y="17" width="266" height="266" rx="3" fill="#242523" stroke="#42443e" stroke-width="1.2"/>
<path d="M18 18H282L263 37H37Z" fill="#41423c"/>
<path d="M18 282H282L263 263H37Z" fill="#484943"/>
<path d="M18 18L37 37V263L18 282Z" fill="#343531"/>
<path d="M282 18L263 37V263L282 282Z" fill="#292a26"/>
<rect x="37" y="37" width="226" height="226" fill="#1d1e1c"/>
<circle cx="150" cy="150" r="94" fill="url(#face)" stroke="#484943" stroke-width="1.3"/>
<path d="M73.79 194.00L82.45 189.00 M63.34 134.72L73.18 136.46 M93.43 82.59L99.86 90.25 M150.00 62.00L150.00 72.00 M206.57 82.59L200.14 90.25 M236.66 134.72L226.82 136.46 M226.21 194.00L217.55 189.00" fill="none" stroke="#efd0a9" stroke-width="2.5" stroke-linecap="round"/>
<path d="M68.41 182.97L73.97 180.72 M64.61 171.29L70.44 169.84 M62.48 159.20L68.45 158.57 M62.05 146.93L68.05 147.14 M66.31 122.81L72.01 124.66 M70.91 111.42L76.30 114.05 M77.04 100.79L82.02 104.15 M84.60 91.12L89.06 95.13 M103.37 75.37L106.55 80.46 M114.21 69.61L116.65 75.09 M125.74 65.41L127.40 71.18 M137.75 62.86L138.59 68.80 M162.25 62.86L161.41 68.80 M174.26 65.41L172.60 71.18 M185.79 69.61L183.35 75.09 M196.63 75.37L193.45 80.46 M215.40 91.12L210.94 95.13 M222.96 100.79L217.98 104.15 M229.09 111.42L223.70 114.05 M233.69 122.81L227.99 124.66 M237.95 146.93L231.95 147.14 M237.52 159.20L231.55 158.57 M235.39 171.29L229.56 169.84 M231.59 182.97L226.03 180.72" fill="none" stroke="#efd0a9" stroke-width="1.6" stroke-linecap="round"/>
<path d="M143.86 62.21L145.33 83.16" stroke="#dc2837" stroke-width="3" stroke-linecap="round"/>
<text fill="#f2d9b6" font-family="Arial Narrow, Liberation Sans Narrow, sans-serif" font-weight="bold" text-anchor="middle" font-size="20"><tspan x="96" y="185">0</tspan><tspan x="109" y="112">50</tspan><tspan x="191" y="112">100</tspan><tspan x="201" y="185">150</tspan><tspan x="150" y="205" font-size="29">V</tspan><tspan x="150" y="219" font-size="13">Tensión de Batería</tspan></text>
</g>
</svg>`;

export function grados(valor){
  return -120+Math.max(0,Math.min(150,valor))*1.6;
}

export async function modelo(T,{medida:{valor},retroiluminado=false}){
  const frontal=retroiluminado?escala.replaceAll('#efd0a9','#ffd069')
    .replaceAll('#f2d9b6','#ffdb83').replace('#333230','#553614').replace('#20211f','#35260e'):escala;
  const pieza=await indicador(T,frontal,grados(valor),{centroY:250,longitud:440/3,radioEje:50});
  if(retroiluminado)pieza.getObjectByName('aguja').material.color.setHex(0xffca52);
  return pieza;
}
