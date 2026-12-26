import {movimiento} from './movimiento.mjs';

export function navegarPanel(marco, panel, {ajustar}){
  const eventos=new AbortController();
  const transicion=movimiento();
  const puntos=new Map();
  let escala=1, arrastre=false, inicio;
  let medidas;
  function ajuste(){
    medidas??={ancho:panel.offsetWidth,alto:panel.offsetHeight};
    // Dar margen al redondeo de cada térmico cuando CSS aplica el zoom.
    return Math.min(1,(marco.clientWidth-4)/medidas.ancho,(marco.clientHeight-4)/medidas.alto);
  }
  function punto(e){
    const rect=marco.getBoundingClientRect();
    return {x:e.clientX-rect.left-marco.clientLeft,y:e.clientY-rect.top-marco.clientTop};
  }
  function ampliar(valor,x=marco.clientWidth/2,y=marco.clientHeight/2,animar=true){
    transicion.cancelar();
    const anterior=escala, destino=Math.max(ajuste(),Math.min(4,valor));
    const izquierda=(marco.scrollLeft+x)/anterior, arriba=(marco.scrollTop+y)/anterior;
    function aplicar(k){
      escala=anterior+(destino-anterior)*k;
      panel.style.zoom=escala;
      marco.scrollTo(izquierda*escala-x,arriba*escala-y);
    }
    if(animar) transicion.iniciar(aplicar);
    else aplicar(1);
  }
  function encajar(animar=true){
    transicion.cancelar();
    const anterior=escala, destino=ajuste();
    const x=marco.scrollLeft,y=marco.scrollTop;
    function aplicar(k){
      escala=anterior+(destino-anterior)*k;
      panel.style.zoom=escala;
      marco.scrollTo(x*(1-k),y*(1-k));
    }
    if(animar) transicion.iniciar(aplicar);
    else aplicar(1);
  }
  let ultW=marco.clientWidth, ultH=marco.clientHeight;
  const observador=new ResizeObserver(()=>{
    const w=marco.clientWidth, h=marco.clientHeight;
    if(w===ultW && h===ultH) return;
    ultW=w; ultH=h;
    encajar(false);
  });
  observador.observe(marco);
  ajustar.onclick=()=>encajar();
  marco.onwheel=e=>{
    e.preventDefault();
    const {x,y}=punto(e);
    ampliar(escala*(e.deltaY<0?1.18:1/1.18),x,y,false);
  };
  marco.onkeydown=e=>{
    const desplazamientos={ArrowLeft:[-48,0],ArrowRight:[48,0],ArrowUp:[0,-48],ArrowDown:[0,48]};
    const desplazamiento=desplazamientos[e.key];
    if(desplazamiento){
      e.preventDefault();
      marco.scrollBy(...desplazamiento);
    }else if(['+','=','-','0'].includes(e.key)){
      e.preventDefault();
      if(e.key==='0') encajar();
      else ampliar(escala*(e.key==='-'?1/1.35:1.35));
    }
  };
  marco.onpointerdown=e=>{
    if(e.pointerType==='touch' || e.button!==0) return;
    transicion.cancelar();
    const actual=punto(e);
    if(!puntos.size){
      inicio=actual;
      arrastre=false;
    }
    puntos.set(e.pointerId,actual);
    try{e.target.setPointerCapture(e.pointerId);}catch{}
    if(puntos.size>1) arrastre=true;
  };
  marco.onpointermove=e=>{
    if(e.pointerType==='touch') return;
    const previo=puntos.get(e.pointerId);
    if(!previo) return;
    const actual=punto(e);
    if(!arrastre && Math.hypot(actual.x-inicio.x,actual.y-inicio.y)<6) return;
    const desde=arrastre?previo:inicio;
    arrastre=true;
    const otro=[...puntos].find(([id])=>id!==e.pointerId)?.[1];
    if(otro){
      const distancia=p=>Math.max(1,Math.hypot(p.x-otro.x,p.y-otro.y));
      ampliar(escala*distancia(actual)/distancia(previo),(previo.x+otro.x)/2,(previo.y+otro.y)/2,false);
      marco.scrollBy((previo.x-actual.x)/2,(previo.y-actual.y)/2);
    }else marco.scrollBy(desde.x-actual.x,desde.y-actual.y);
    puntos.set(e.pointerId,actual);
  };
  marco.onpointerup=marco.onpointercancel=e=>{
    if(e.pointerType==='touch') return;
    puntos.delete(e.pointerId);
  };
  let toque=null, multitoque=false;
  function medidaToque(a,b){
    const pA=punto(a), pB=punto(b);
    return {mx:(pA.x+pB.x)/2,my:(pA.y+pB.y)/2,dist:Math.max(1,Math.hypot(pB.x-pA.x,pB.y-pA.y))};
  }
  marco.addEventListener('touchstart',e=>{
    transicion.cancelar();
    if(e.touches.length>=2){
      e.preventDefault();
      multitoque=true;
      arrastre=true;
      toque={tipo:2,...medidaToque(e.touches[0],e.touches[1])};
    }else if(e.touches.length===1 && !multitoque){
      arrastre=false;
      const p=punto(e.touches[0]);
      toque={tipo:1,x:p.x,y:p.y,inicioX:p.x,inicioY:p.y};
    }
  },{passive:false,signal:eventos.signal});
  marco.addEventListener('touchmove',e=>{
    e.preventDefault();
    if(e.touches.length===2){
      arrastre=true;
      const m=medidaToque(e.touches[0],e.touches[1]);
      if(!toque || toque.tipo!==2){toque={tipo:2,...m};return;}
      ampliar(escala*(m.dist/toque.dist),toque.mx,toque.my,false);
      marco.scrollBy(toque.mx-m.mx,toque.my-m.my);
      toque={tipo:2,...m};
    }else if(e.touches.length===1 && !multitoque && toque?.tipo===1){
      const p=punto(e.touches[0]);
      if(!arrastre && Math.hypot(p.x-toque.inicioX,p.y-toque.inicioY)<6) return;
      arrastre=true;
      marco.scrollBy(toque.x-p.x,toque.y-p.y);
      toque.x=p.x; toque.y=p.y;
    }
  },{passive:false,signal:eventos.signal});
  const finToque=e=>{
    if(e.touches.length===0){
      multitoque=false;
      toque=null;
      setTimeout(()=>{arrastre=false;},0);
    }else if(e.touches.length===2) toque={tipo:2,...medidaToque(e.touches[0],e.touches[1])};
    else toque=null;
  };
  marco.addEventListener('touchend',finToque,{passive:false,signal:eventos.signal});
  marco.addEventListener('touchcancel',finToque,{passive:false,signal:eventos.signal});
  return {
    encajar,
    cancelar:()=>{
      observador.disconnect();
      eventos.abort();
      ajustar.onclick=marco.onwheel=marco.onkeydown=null;
      marco.onpointerdown=marco.onpointermove=marco.onpointerup=marco.onpointercancel=null;
      transicion.cancelar();
      puntos.clear();
    },
    permiteClic:e=>e.detail===0 || !arrastre,
    centrar:pieza=>{
      const rect=pieza.getBoundingClientRect(), marcoRect=marco.getBoundingClientRect();
      const x=marco.scrollLeft,y=marco.scrollTop;
      const dx=rect.left-marcoRect.left+(rect.width-marco.clientWidth)/2;
      const dy=rect.top-marcoRect.top+(rect.height-marco.clientHeight)/2;
      transicion.iniciar(k=>marco.scrollTo(x+dx*k,y+dy*k));
    },
    enfocarZona:({x,y,ancho,alto},{margen=2.4,maxEscala=1.45,duracion=680}={})=>{
      transicion.cancelar();
      const w=marco.clientWidth, h=marco.clientHeight;
      if(!w || !h) return;
      const base=ajuste();
      const escalaZona=Math.min((w-16)/Math.max(1,ancho*margen),(h-16)/Math.max(1,alto*margen));
      const destino=Math.min(4,Math.max(base*1.45,Math.min(maxEscala,escalaZona,base*2.15)));
      const anterior=escala;
      const sx0=marco.scrollLeft, sy0=marco.scrollTop;
      const cx=x+ancho/2, cy=y+alto/2;
      const sx1=Math.max(0,cx*destino-w/2);
      const sy1=Math.max(0,cy*destino-h/2);
      transicion.iniciar(k=>{
        escala=anterior+(destino-anterior)*k;
        panel.style.zoom=escala;
        marco.scrollTo(sx0+(sx1-sx0)*k,sy0+(sy1-sy0)*k);
      },duracion,f=>f*f*(3-2*f));
    }
  };
}
