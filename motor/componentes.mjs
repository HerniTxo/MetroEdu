// Un índice por objeto montado, antes de agrupar mallas para renderizado.
export function indexarComponentes(raiz){
  const componentes=new Map();
  raiz.traverse(nodo=>{
    const id=nodo.userData.componente;
    if(!id)return;
    if(componentes.has(id))throw Error('Componente duplicado: '+id);
    componentes.set(id,nodo);
  });
  return componentes;
}
