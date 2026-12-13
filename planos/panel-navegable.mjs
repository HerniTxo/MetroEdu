import {movimiento} from './movimiento.mjs';

export function navegarPanel(marco, panel, {ajustar}){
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
    if(e.button!==0) return;
    transicion.cancelar();
    const actual=punto(e);
    if(!puntos.size){
      inicio=actual;
      arrastre=false;
    }
    puntos.set(e.pointerId,actual);
    e.target.setPointerCapture(e.pointerId);
    if(puntos.size>1) arrastre=true;
  };
  marco.onpointermove=e=>{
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
  marco.onpointerup=marco.onpointercancel=marco.onlostpointercapture=e=>puntos.delete(e.pointerId);
  return {
    encajar,
    cancelar:()=>{transicion.cancelar();puntos.clear();arrastre=false;},
    permiteClic:e=>e.detail===0 || !arrastre,
    centrar:pieza=>{
      const rect=pieza.getBoundingClientRect(), marcoRect=marco.getBoundingClientRect();
      const x=marco.scrollLeft,y=marco.scrollTop;
      const dx=rect.left-marcoRect.left+(rect.width-marco.clientWidth)/2;
      const dy=rect.top-marcoRect.top+(rect.height-marco.clientHeight)/2;
      transicion.iniciar(k=>marco.scrollTo(x+dx*k,y+dy*k));
    }
  };
}
