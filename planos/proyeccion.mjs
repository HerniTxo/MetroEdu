// Rectángulos de selección en el sistema de coordenadas del SVG original.
// Las áreas de pulsación esquemáticas no proporcionan cotas al modelo 3D.
export const capas = {
  guides_axes:'Ejes', bogies_couplers:'Bogies y enganches', underframe:'Bajos',
  carbody:'Carrocería', windows_doors:'Ventanas y puertas',
  roof_equipment:'Cubierta', details:'Detalles'
};

export function proyectar(svg, vista, coche, catalogo) {
  const zonas = [];
  const lateral = vista.startsWith('alzado');
  const derecho = vista === 'alzado_derecho';
  const bajos = vista === 'planta_bajo_bastidor';
  const cubierta = vista === 'planta_cubierta';
  const frontal = vista === 'vista_frontal_cabina';
  const testero = vista === 'vista_testero_seccion';
  const rects = [...svg.querySelectorAll('#underframe rect')].map(e =>
    ['x','y','width','height'].map(k=>Number(e.getAttribute(k))));
  function area(item, capa, rect) {
    if (!svg.querySelector('#'+capa)) return;
    const node = document.createElementNS(svg.namespaceURI,'rect');
    for (const [i,k] of ['x','y','width','height'].entries()) node.setAttribute(k,rect[i]);
    node.dataset.component = item.id;
    const title = document.createElementNS(svg.namespaceURI,'title');
    title.textContent = item.codigo + ' · ' + catalogo.objetos.get(item.objeto).nombre;
    node.append(title);
    zonas.push({item,capa,node});
  }
  for (const id of Object.values(coche.zonas).flat()) {
    const m = catalogo.montajes.get(id);
    const {x,y,z} = m.posicion;
    const ancho = Array.isArray(x) ? x[1]-x[0] : 0;
    const u = ancho && derecho ? coche.longitud-x[1] : x?.[0];
    const planta = () => [x[0],-y[1],ancho,y[1]-y[0]];
    const perfil = () => [u,-z[1],ancho,z[1]-z[0]];
    if (m.zona === 'caja' && lateral && vista.endsWith(m.lado)) area(m,'windows_doors',perfil());
    if (m.zona === 'cubierta') {
      if (cubierta) area(m,'roof_equipment',planta());
      const panto = m.codigo === '01Y01';
      if (lateral) area(m,'roof_equipment',panto ? [u,-4500,ancho,950] : [u,-3850,ancho,300]);
      if ((frontal || testero) && panto) area(m,'roof_equipment',[-680,-4500,1360,640]);
    }
    if (m.zona === 'bajos' && ancho) {
      if (bajos) area(m,'underframe',planta());
      if (lateral && rects.some(r=>r.every((n,i)=>n===perfil()[i]))) area(m,'underframe',perfil());
      if (m.codigo.startsWith('BF-') && (bajos || derecho)) {
        const panel = catalogo.montajes.get(id+'-panel');
        const rect = rects.find(([a,b,w,h])=>a>u && a+w<u+ancho &&
          (bajos ? b===960 && h===200 : b===-765 && h===320));
        if (rect) area(panel,'underframe',rect);
      }
    }
    if (m.zona === 'bogies') {
      if (lateral) area(m,'bogies_couplers',[u,-840,ancho,840]);
      if (bajos) area(m,'bogies_couplers',[u,-960,ancho,1920]);
      if (lateral) for (const child of m.hijos) {
        const eje = catalogo.montajes.get(child);
        const cx = derecho ? coche.longitud-eje.posicion.x : eje.posicion.x;
        area(eje,'bogies_couplers',[cx-180,-600,360,360]);
      }
    }
    if (m.zona === 'uniones') {
      if (ancho) {
        if (lateral) area(m,'bogies_couplers',perfil());
        if (cubierta || bajos) area(m,'bogies_couplers',planta());
        if (testero && m.lado==='E2') area(m,'bogies_couplers',[-1050,-3320,2100,2300]);
      } else if (m.objeto==='tren-scharfenberg') {
        if (frontal) area(m,'bogies_couplers',[-220,-895,440,230]);
        if (lateral) area(m,'bogies_couplers',[derecho ? coche.longitud : -590,-990,590,420]);
        if (cubierta || bajos) area(m,'bogies_couplers',[-590,-210,590,420]);
      } else if (testero && m.lado==='E2') area(m,'bogies_couplers',[-120,-900,240,240]);
    }
  }
  svg.append(...zonas.map(z=>z.node));
  return zonas;
}
