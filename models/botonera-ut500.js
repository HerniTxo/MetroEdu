import {panel,cajaPanel,componente,superficie} from './instrumentacion.mjs';
export const teclas=[
 ['automatico',42,63,170,98,'AUTOMÁTICO'],['manual',444,63,167,95,'MANUAL'],
 ['inicio',64,247,134,79,'INICIO|SECUENCIA'],['avance',64,375,135,80,'AVANCE'],['desconexion',65,505,135,78,'DESCONEXIÓN'],
 ['bateria',311,188,132,77,'BATERÍA'],['bajada',274,310,95,78,'BAJADA|PANTOGR.'],['subida',392,309,94,78,'SUBIDA|PANTOGR.'],
 ['convertidor',316,431,131,77,'CONVERTIDOR'],['control',612,246,128,76,'CONTROL'],
 ['con',578,367,90,77,'CON.|DISY'],['desc',690,365,90,77,'DESC.|DISY'],['compresor',614,485,129,79,'COMPRESOR'],
 ['exterior',849,196,131,77,'ALUMBRADO|EXTERIOR'],['interior',1071,194,124,75,'ALUMBRADO|INTERIOR'],
 ['faro',849,302,131,77,'REDUCCIÓN|DE FARO'],['aire',1071,300,126,77,'AIRE ACOND.|CABINA'],
 ['antivaho',850,408,132,77,'ANTIVAHO'],['aceleracion',1072,406,126,77,'ACELERACIÓN|REDUCIDA'],
 ['cabina',852,513,131,78,'CAMBIO|CABINA'],['velocidad',1072,509,127,78,'VELOCIDAD|PREFIJADA']
];
export function svg(activas=[],soloPanel=false){
 const on=new Set(activas);
 const botones=soloPanel?"":teclas.map(([id,x,y,w,h,t])=>{
   const filas=t.split('|'), tam=Math.min(25,(w-14)/(Math.max(...filas.map(s=>s.length))*.76));
   return `<g class="tecla" data-id="${id}" tabindex="0" role="button" aria-pressed="${on.has(id)}" aria-label="${filas.join(' ')}">
   <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${on.has(id)?'url(#luz-botonera)':'#17191a'}" stroke="${on.has(id)?'#fff2d6':'#747470'}" stroke-width="1.6"/>
   <text x="${x+w/2}" y="${y+h/2}" fill="${on.has(id)?'#29251e':'#dfdccf'}" font-size="${tam}">${filas.map((s,i)=>`<tspan x="${x+w/2}" dy="${i?tam*1.07:filas.length===1?0:-tam*.53}">${s}</tspan>`).join('')}</text></g>`;
 }).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1240 686" aria-label="Botonera plana de cabina">
 <defs>
 <linearGradient id="acabado-panel" x2=".22" y2="1"><stop stop-color="#656562"/><stop offset="1" stop-color="#444744"/></linearGradient>
 <radialGradient id="luz-botonera"><stop stop-color="#fffcef"/><stop offset="1" stop-color="#e4d7b8"/></radialGradient>
 <filter id="grano" x="0%" y="0%" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".69" numOctaves="3" seed="12" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
 </defs>
 <rect x="1" y="1" width="1238" height="684" rx="8" fill="url(#acabado-panel)" stroke="#272927" stroke-width="2"/>
 <rect width="1240" height="686" rx="8" filter="url(#grano)" opacity=".15" pointer-events="none"/>
 <path d="M527 190V580M443 224H522M531 286H609M487 347H522M532 406H574M447 470H522M533 527H612" fill="none" stroke="#1b1b1b" stroke-width="5"/>
 <path d="M527 188V580" stroke="#eee8d7" stroke-width="4"/>
 <g text-anchor="middle" dominant-baseline="central" font-family="DejaVu Sans,sans-serif" font-weight="700">
 <text x="527" y="174" fill="#f3da77" font-size="21">SECUENCIA</text>
 <text x="1013" y="97" fill="#b3b0a7" font-size="57" font-weight="900" font-style="italic" letter-spacing="-6">CAF</text>
 ${botones}
 <rect x="373" y="584" width="151" height="60" fill="#191310"/><text x="448.5" y="614" fill="#e1be56" font-size="22">CHEQUEO</text>
 <rect x="536" y="578" width="150" height="64" fill="#151515"/><text x="611" y="596" fill="#dfdccf" font-size="21">UNIDAD<tspan x="611" dy="24">DISPUESTA</tspan></text>
 </g></svg>`;
}

export async function modelo(T,ficha){
  const {raiz}=await panel(T,1240,686,svg([],true),{botonera:true});
  const pintar=teclas.map(([id,x,y,w,h,t])=>{
    const tecla=componente(raiz,cajaPanel(T,w-4,h-4,9,0x202121,6),'tecla/'+id);
    tecla.position.set(x+w/2-620,343-y-h/2,12);
    tecla.userData.tecla=id;
    const {plano,ctx,map}=superficie(T,w,h);
    componente(tecla,plano,'tecla/'+id+'/rotulo').position.z=1;
    plano.userData.tecla=id;
    const filas=t.split('|'), tam=Math.min(25,(w-14)/(Math.max(...filas.map(s=>s.length))*.76));
    let anterior;
    return activas=>{
      const activa=activas.has(id);
      if(activa===anterior)return;
      anterior=activa;
      tecla.position.z=activa?7:12;
      ctx.clearRect(0,0,w,h);
      ctx.beginPath();
      ctx.roundRect(0,0,w,h,7);
      ctx.fillStyle=activa?'#fff0cc':'#17191a';
      ctx.fill();
      ctx.fillStyle=activa?'#29251e':'#dfdccf';
      ctx.font='bold '+tam+'px sans-serif';
      ctx.textAlign='center';
      ctx.textBaseline='middle';
      filas.forEach((linea,i)=>ctx.fillText(linea,w/2,h/2+(i-(filas.length-1)/2)*tam*1.07));
      map.needsUpdate=true;
    };
  });
  raiz.userData.actualizar=({teclasActivas})=>{
    const activas=new Set(teclasActivas);
    pintar.forEach(fn=>fn(activas));
  };
  raiz.userData.actualizar(ficha);
  return raiz;
}
