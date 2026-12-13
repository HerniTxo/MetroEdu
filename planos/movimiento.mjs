// Cada acción sustituye la transición anterior desde el último fotograma visible.
export function movimiento() {
  let frame=0;
  function cancelar(){cancelAnimationFrame(frame);frame=0;}
  function iniciar(dibujar,ms=280){
    cancelar();
    const inicio=performance.now();
    function paso(t){
      const f=Math.min(1,Math.max(0,(t-inicio)/ms));
      dibujar(1-(1-f)**3);
      frame=f<1?requestAnimationFrame(paso):0;
    }
    frame=requestAnimationFrame(paso);
  }
  return {iniciar,cancelar};
}
