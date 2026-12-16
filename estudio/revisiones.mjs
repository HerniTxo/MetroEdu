import {normalizar} from '../datos/coleccion.mjs';

// Identificadores permanentes para poder citar una propuesta desde el móvil.
// Al cerrar una revisión se retira la fila sin renumerar las demás.
const propuestas=[
  ['R01','Complejidad','Armario BT','La primera muestra tiene 257 mallas y una geometría compartida. ¿Qué partes interiores necesitas accionar o señalar? Conservar la puerta y comprobar el cuadro antes de compactar.', 'tren-interior-cab_bt'],
  ['R02','Identidad','Térmicos del cuadro y térmico de biblioteca','Hay 480 referencias instaladas sin vista propia. ¿La ficha de biblioteca representa el mismo térmico? Comparar polos y acciones antes de vincularlos.', 'termico-modular','tren-termico-bt','tren-interior-cab_bt'],
  ['R03','Identidad','Bogies motores y remolque','Comparar bastidor, ejes y diferencias de posición. Las tres muestras tienen entre 7.008 y 7.520 triángulos. ¿Qué partes confirmas como comunes?', 'tren-motor-b1','tren-motor-std','tren-trailer-r','tren-eje'],
  ['R04','Complejidad','Ventiladores de cubierta','Cada muestra detallada usa 41 mallas frente a 9 en la versión simple. ¿Deben tener movimiento o basta el volumen exterior con cuatro dibujos?', 'tren-hvac-550','tren-hvac-600'],
  ['R05','Catálogo','Banco, plaza o tertulia','Hay 200 bancos y 100 agrupaciones de cuatro plazas. ¿Qué quieres seleccionar y qué debe tener ficha? El banco solo tiene 84 triángulos.', 'tren-interior-banco','tren-interior-tertulia'],
  ['R06','Identidad','Pupitres IRIS/TMS','Los pupitres de las UT 500 y 550 comparten nombre. Comparar distribución con la UT 600 y decidir si son variantes.', 'tren-interior-pupitre-500','tren-interior-pupitre-550','tren-interior-pupitre-600'],
  ['R07','Identidad','Convertidores auxiliares SEPSA','El mismo nombre aparece bajo dos identificadores. ¿Se trata del mismo equipo o hay diferencias que justifican dos fichas?', 'tren-caux','tren-14u01'],
  ['R08','Identidad','Pantógrafo y equipos de cubierta','Comparar el modelo interactivo con las instalaciones ABB y Schunk. ¿Qué debería compartir la parte móvil y qué pertenece a la base?', 'pantografo','tren-panto-bay-abb','tren-panto-bay-schunk'],
  ['R09','Catálogo','Puertas y pulsadores','Probar apertura y pulsación en ambas familias. ¿El pulsador merece ficha propia? ¿Necesitas seleccionar las hojas por separado?', 'tren-puerta-faiveley','tren-puerta-ife','tren-interior-apertura'],
  ['R10','Catálogo','Armarios interiores','Comparar carcasas, bisagras y contenido. Decidir qué armarios necesitan ficha individual y qué interiores habrá que desarrollar.', 'tren-interior-cab_aux','tren-interior-cab_aa','tren-interior-cab_esc'],
  ['R11','Complejidad','Onduladores y convertidores de tracción','Las muestras de las UT 500 y 550 usan 51 mallas en detalle y 3 en simple. Revisar aletas y relieves visibles de cada serie.', 'tren-traccion-500','tren-traccion-550','tren-traccion-600'],
  ['R12','Catálogo','Carenados y detalles de cubierta','¿Conviene mantener estas piezas en la colección o seleccionarlas solo dentro del coche?', 'tren-smooth-shroud','tren-rear-cap','tren-cab-ac-louver','tren-uhf-antenna'],
  ['R13','Catálogo','Mandos que comparten constructor','Revisar si las fichas separadas ayudan a enseñar la función. Compartir código no implica que sean el mismo objeto.', 'selector-limpia','selector-conduccion','llave-cabina','habilitacion-cabina','inversor-individual','alojamiento-inversor'],
  ['R14','Catálogo','Enganches y uniones','El Scharfenberg carece de vista aislada. ¿Qué elementos necesitas inspeccionar fuera del coche?', 'tren-scharfenberg','tren-semipermanente','tren-fuelle'],
  ['R15','Catálogo','Elementos sin vista independiente','Revisar las referencias restantes en contexto. Indica qué componentes merecen una geometría propia y cuáles deben permanecer como referencias.'],
  ['R16','Catálogo','Piezas que faltan','Busca una pieza en el coche. Si no puedes seleccionarla, describe la zona, el lado y qué necesitas hacer con ella. En local puedes marcar un punto o una zona.']
];
const $=id=>document.getElementById(id);
export function revisiones(modelos,abrir,inicio){
  const indice=new Map(modelos.map(f=>[f.id,f]));
  const conocidos=new Set(propuestas.flatMap(p=>p.slice(4)));
  const restantes=modelos.filter(f=>!f.modulo&&!f.montajes.length&&!conocidos.has(f.id));
  for(const [id,,titulo] of propuestas)$('proposal').add(new Option(id+' · '+titulo,id));
  const panel=$('backlog');
  for(const grupo of new Set(propuestas.map(p=>p[1])))$('groupReview').add(new Option(grupo,grupo));
  function mostrar(){
    const lista=$('proposals');
    lista.replaceChildren();
    for(const [id,grupo,titulo,detalle,...ids] of propuestas){
      if($('groupReview').value&&grupo!==$('groupReview').value)continue;
      const fichas=id==='R15'?restantes:ids.map(k=>indice.get(k));
      const texto=[id,grupo,titulo,detalle,...fichas.map(f=>f.texto)].join(' ');
      if(!normalizar(texto).includes(normalizar($('findReview').value)))continue;
      const art=document.createElement('article');
      art.id=id;
      const add=(tag,text)=>{
        const n=document.createElement(tag);
        n.textContent=text;
        art.append(n);
        return n;
      };
      add('small',id+' · '+grupo);
      add('h3',titulo);
      add('p',detalle);
      for(const f of fichas){
        const label=f.nombre+' · '+f.series.join('/');
        const m=f.montajes[0];
        if(m||f.modulo){
          add('button',label).onclick=()=>{panel.close();abrir(m?.id??f.id,id)};
        }else{
          const a=add('a',label+' ↗');
          a.href='../planos.html?elemento='+encodeURIComponent(f.usos[0].id);
          a.target='_blank';
          a.rel='noopener';
        }
      }
      lista.append(art);
    }
    $('countReview').textContent=lista.childElementCount+' de '+propuestas.length+' revisiones';
  }
  $('groupReview').onchange=$('findReview').oninput=mostrar;
  $('exitQueue').onclick=()=>panel.close();
  $('queue').onclick=()=>{mostrar();panel.showModal()};
  if(inicio)$('queue').click();
}
