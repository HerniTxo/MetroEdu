import {leerContenido} from '../datos/contenidos.mjs';
import {recursoModelo} from '../datos/modelos.mjs';
import {liberarPieza} from '../motor/grafica.mjs';
import {parabrisas,proa} from '../planos/frontal-m.mjs';

export const idPupitre = 'pupitre-ut500';
export const idPupitre600 = 'pupitre-ut600';
export const esPupitre = id => id===idPupitre || id===idPupitre600;
export const posicionPupitre = {x:738, izquierda:-1285, derecha:1235, frente:355, alto:900};
const fondoRemate=proa(parabrisas.abajo)+20-posicionPupitre.x;
const ejeInversor = -377;
const placaArranque = {x:425, y:43, ancho:114, alto:66};

export function cotasPupitre(suelo){
  const {x,izquierda,derecha,frente,alto}=posicionPupitre;
  const semiancho=(derecha-izquierda)/2;
  return {x:[x+fondoRemate,x+frente],y:[-semiancho,semiancho],z:[suelo,suelo+alto]};
}

// Frente en +Z. Las cotas del montaje son aproximaciones a partir de las fotos.
export const elementosPupitre = [
  {id:'linea-pilotos', ficha:'linea-pilotos-pupitre', nombre:'Línea de pilotos del pupitre',
    zona:'frente', x:-25, y:136, z:35, ancho:1147, composicionMontaje:'horizontal',
    ajuste:{estados:{ato:'encendido'}, tapaManual:'cerrada', pruebaLamparas:false}},
  {id:'ikusi', ficha:'ikusi-ut500', zona:'lateral', x:-126, y:0, ancho:217},
  {id:'tetra', ficha:'tetra-ut500', zona:'lateral', x:117, y:0, ancho:221},
  {id:'iris', ficha:'iris-ut500', zona:'frente', x:-444, y:-13, ancho:231},
  {id:'velocimetro', ficha:'velocimetro', zona:'frente', x:-210, y:2, ancho:181, ajuste:{actual:0, objetivo:25}},
  {id:'botonera', ficha:'botonera-ut500', zona:'frente', x:89, y:5, ancho:388, ajuste:{teclasActivas:[]}},
  {id:'presiones', ficha:'presiones', zona:'frente', x:386, y:3, ancho:183},
  {id:'desacoplamiento', ficha:'pulsador-redondo', nombre:'Desacoplamiento de unidades', zona:'frente', x:514, y:-57, ancho:48,
    ajuste:{texto:'DESACOP. UNIDADES', placa:'roja', encendido:true}},
  {id:'conduccion', ficha:'selector-conduccion', zona:'mesa', x:-747, y:155, ancho:75},
  {id:'limpia', ficha:'selector-limpia', zona:'mesa', x:-665, y:111, ancho:68},
  {id:'retrovisor', ficha:'selector-retrovisor', zona:'mesa', x:-823, y:56, ancho:61},
  {id:'maneta-puertas', ficha:'maneta-puertas', zona:'mesa', x:-659, y:-78, ancho:140, ajuste:{posicion:'PI'}},
  {id:'apertura-condicionada', ficha:'pulsador-redondo', pulsable:true, nombre:'Apertura condicionada', zona:'mesa', x:-731, y:25, ancho:48,
    ajuste:{texto:'APERTURA COND.', placa:'roja'}},
  {id:'areneros', ficha:'pulsador-redondo', pulsable:true, nombre:'Areneros', zona:'mesa', x:-652, y:25, ancho:48,
    ajuste:{placa:'roja'}},
  {id:'senales-acusticas', ficha:'palanca-acustica', zona:'mesa', x:-491, y:-70, ancho:55},
  {id:'inversor', ficha:'alojamiento-inversor', zona:'mesa', x:ejeInversor, y:37, ancho:82, horizontal:true, ajuste:{insertado:true}},
  {id:'manipulador', ficha:'manipulador-ut500', zona:'mesa', x:305, y:43, ancho:92, horizontal:true},
  ...[-26,26].map((desplazamiento,i)=>({id:'arranque-'+(i+1),ficha:'arranque-ut500',pulsable:true,nombre:'Arranque '+(i===0?'izquierdo':'derecho'),zona:'mesa',x:placaArranque.x+desplazamiento,y:placaArranque.y,ancho:35,z:3})),
  {id:'habilitacion', ficha:'habilitacion-cabina', zona:'mesa', x:567, y:12, ancho:82, ajuste:{insercion:1, angulo:90}},
  {id:'pantografo', ficha:'pantografo', zona:'mesa', x:811, y:38, ancho:56},
  {id:'emergencia', ficha:'seta-emergencia', zona:'mesa', x:814, y:-66, ancho:80},
  {id:'bypass-traccion', ficha:'pulsador-torre', nombre:'Bypass tracción', zona:'mesa', x:913, y:11, ancho:56},
  {id:'freno-mano', ficha:'pulsador-redondo', pulsable:true, nombre:'Freno de mano', zona:'mesa', x:930, y:-58, ancho:56,
    ajuste:{texto:'FRENO DE MANO', placa:'roja'}},
  {id:'telefono', ficha:'telefono-cabina', zona:'mesa', x:-968, y:143, ancho:213, giro:-1.35, horizontal:true}
];

const cambios600 = {
  ikusi:{ficha:'ikusi-ut600', x:-54, ancho:360},
  tetra:{ficha:'tetra-ut600', zona:'frente', x:ejeInversor, y:-13, ancho:207},
  velocimetro:{x:-178},
  telefono:{zona:'lateral', x:168, y:0, ancho:174, giro:Math.PI/2, horizontal:false, deFrente:true},
  'maneta-puertas':{id:'botonera-puertas', ficha:'botonera-puertas-pasajeros', x:-702, y:-89, ancho:205, ajuste:{}},
  'apertura-condicionada':{x:-929,y:69},
  areneros:{x:-498,y:95},
  'arranque-1':{x:371},
  'arranque-2':{x:421},
  retrovisor:{x:-892,y:-40},
  limpia:{x:-815,y:113},
  conduccion:{x:-700,y:119}
};

export const elementosPupitre600 = [
  ...elementosPupitre.filter(({id})=>!['iris','botonera'].includes(id))
    .map(elemento=>({...elemento,...cambios600[elemento.id]})),
  {id:'cosmos',ficha:'cosmos-ut600',zona:'frente',x:94,y:-2,ancho:350},
  {id:'pulsador-ala-izquierda',ficha:'pulsador-redondo',nombre:'Pulsador rojo del ala izquierda',
    zona:'mesa',x:-968,y:-36,ancho:48,pulsable:true,ajuste:{texto:''}},
  {id:'selector-ala-izquierda',ficha:'selector-configurable',nombre:'Selector del ala izquierda',
    zona:'mesa',x:-606,y:116,ancho:54,ajuste:{posicionesGiro:[]}},
  {id:'cambio-cabina',ficha:'cambio-cabina-ut600',zona:'mesa',x:567,y:136,ancho:48,pulsable:true}
];

export const piezasPupitre = id => id===idPupitre600 ? elementosPupitre600 : elementosPupitre;

export function crearPupitre(T, id=idPupitre) {
  const elementos=piezasPupitre(id);
  const serie600=id===idPupitre600;
  const raiz = new T.Group();
  const gris = new T.MeshStandardMaterial({color:0x333333, roughness:.74});
  const negro = new T.MeshStandardMaterial({color:0x202126, roughness:.68});
  const azul = new T.MeshStandardMaterial({color:0x16458b, roughness:.51});
  const amarillo = new T.MeshStandardMaterial({color:0xd9a900, roughness:.56});

  function grupo(padre, nombre, x, y, z) {
    const nodo = new T.Group();
    nodo.name = nombre;
    nodo.position.set(x,y,z);
    padre.add(nodo);
    return nodo;
  }

  function placa(padre, nombre, x, y, z, ancho, alto, fondo, radio, material, contorno) {
    const a = ancho / 2 - radio;
    const b = alto / 2 - radio;
    const perfil = contorno ?? new T.Shape().moveTo(-a,-b).lineTo(a,-b).lineTo(a,b).lineTo(-a,b).closePath();
    const geometria = new T.ExtrudeGeometry(perfil, {
      depth:fondo-2*radio, bevelEnabled:true, bevelThickness:radio,
      bevelSize:radio, bevelSegments:1, curveSegments:8
    });
    geometria.translate(0,0,radio-fondo);
    const nodo = new T.Mesh(geometria, material);
    nodo.name = nombre;
    nodo.position.set(x,y,z);
    padre.add(nodo);
    return nodo;
  }

  placa(raiz,'Armario inferior izquierdo',-809,231,250,592,452,529,18,negro);
  placa(raiz,'Bajo pupitre',-154,415,150,721,84,462,10,negro);
  placa(raiz,'Armario inferior derecho',711,231,250,1048,452,550,18,negro);
  placa(raiz,'Tapa inferior izquierda',-779,226,255,490,371,12,4,gris);
  placa(raiz,'Tapa inferior derecha',704,225,255,902,375,12,4,gris);

  const mesa = grupo(raiz,'Mesa de mandos',0,563,0);
  mesa.rotation.x = -Math.PI / 2;
  const {izquierda,derecha}=posicionPupitre;

  // El canto gana profundidad frente a los mandos de la izquierda y vuelve
  // en curva hacia el espacio del conductor.
  function trazarCanto(perfil, retranqueo=0) {
    return perfil
      .lineTo(-916,-249+retranqueo)
      .bezierCurveTo(-736,-249+retranqueo,-557,-163+retranqueo,ejeInversor,-163+retranqueo)
      .lineTo(400,-163+retranqueo);
  }

  const radioMesa=22;
  const contornoMesa=trazarCanto(new T.Shape()
    .moveTo(izquierda+radioMesa,-330.5)
    .lineTo(-1060,-330.5)
    .lineTo(-1060,-209),48)
    .lineTo(464,-115)
    .lineTo(464,-330.5)
    .lineTo(derecha-radioMesa,-330.5)
    .lineTo(derecha-radioMesa,-fondoRemate-radioMesa)
    .lineTo(izquierda+radioMesa,-fondoRemate-radioMesa)
    .closePath();
  placa(mesa,'Mesa bajo el parabrisas',0,0,-8,
    derecha-izquierda,352.5-fondoRemate,72,radioMesa,negro,contornoMesa);

  const contornoAzul=trazarCanto(new T.Shape()
    .moveTo(-1003,308)
    .lineTo(-1003,-157)
    .quadraticCurveTo(-1003,-235,-916,-249))
    .quadraticCurveTo(433,-163,433,-127)
    .lineTo(433,308)
    .closePath();
  placa(mesa,'Consola azul',0,0,0,0,0,105,19,azul,contornoAzul);
  const contornoAmarillo = new T.Shape().moveTo(-137,-218).lineTo(135,-218)
    .quadraticCurveTo(143,-213,143,-191).quadraticCurveTo(115,66,-112,210)
    .quadraticCurveTo(-137,218,-137,180).closePath();
  placa(mesa,'Consola amarilla',925,-75,1,345,506,75,30,amarillo,contornoAmarillo);

  const recorridoCable = new T.CatmullRomCurve3((serie600 ? [
    [-691,209,94],[-674,232,55],[-658,237,17],[-631,191,9],[-594,158,9]
  ] : [
    [-1100,288,0],[-1075,185,5],[-1042,77,6],[-1006,25,6],[-980,25,6],[-945,41,15]
  ]).map(([x,y,z])=>new T.Vector3(x,y,z)));
  const cable = new T.Mesh(new T.TubeGeometry(recorridoCable,30,5,7,false),negro);
  cable.name = 'Cable del teléfono';
  mesa.add(cable);

  const frente = grupo(raiz,'Frontal de instrumentos',0,707,-228);
  frente.rotation.x = -.20;
  placa(frente,'Carcasa del frontal',-25,0,0,1186,312,158,26,negro);
  placa(frente,'Placa de instrumentos',-25,-8,3,1111,248,14,6,gris);

  const lateral = grupo(raiz,'Ala izquierda',-850,683,-139);
  lateral.rotation.set(-.23,.32,0,'YXZ');
  placa(lateral,'Carcasa lateral',0,0,0,523,257,115,22,negro);

  for (const [x, ancho] of [[serie600?-178:-208,215],[386,211]]) {
    placa(frente,'Visera de instrumento',x,92,55,ancho,19,58,4,negro);
  }

  if(!serie600)placa(mesa,'Placa de los pulsadores de arranque',placaArranque.x,placaArranque.y,2,placaArranque.ancho,placaArranque.alto,8,3,gris);

  async function montarElementos(fichas, vigente=()=>true, opciones={}) {
    const zonas = {frente,lateral,mesa};
    const resultados = await Promise.allSettled(elementos.map(async elemento=>{
      const ficha = fichas.get(elemento.ficha);
      const modulo = await import(recursoModelo(ficha.modulo));
      const extra = elemento.id==='linea-pilotos' && opciones.estadosPilotos
        ? {estados:opciones.estadosPilotos}
        : {};
      return modulo.modelo(T,{
        ...ficha,
        ...elemento.ajuste,
        ...extra,
        ...(elemento.composicionMontaje ? {composicion:elemento.composicionMontaje} : {}),
        detalleReducido:true
      });
    }));
    const fallo = resultados.find(resultado=>resultado.status==='rejected');
    if(fallo||!vigente()){
      for(const resultado of resultados)if(resultado.status==='fulfilled')liberarPieza(resultado.value);
      if(fallo)throw fallo.reason;
      return;
    }
    let lineaPilotos = null;
    for (const [i, elemento] of elementos.entries()) {
      const {id,ficha,zona,x,y,ancho,giro=0,horizontal,deFrente,nombre,z} = elemento;
      const soporte = grupo(zonas[zona],nombre??fichas.get(ficha).nombre,x,y,z??(zona==='mesa'?2:10));
      soporte.userData = {componente:id,panelSimplificado:true,elementoPupitre:id};
      const pieza = resultados[i].value;
      if(id==='linea-pilotos')lineaPilotos=pieza;
      if(horizontal||deFrente)pieza.rotation.x = Math.PI / 2;
      const caja = new T.Box3().setFromObject(pieza);
      const escala = ancho / (caja.max.x-caja.min.x);
      pieza.scale.multiplyScalar(escala);
      pieza.position.z = horizontal||deFrente ? -caja.min.z * escala : 0;
      soporte.rotation.z = giro;
      soporte.add(pieza);
    }
    if(lineaPilotos){
      raiz.userData.lineaPilotos = lineaPilotos;
      raiz.userData.actualizarPilotos = (datos, fase=true) => lineaPilotos.userData.actualizar?.(datos, fase);
    }
  }
  return {raiz,montarElementos};
}

export async function modelo(T, opciones={}) {
  const {raiz,montarElementos}=crearPupitre(T, opciones.id);
  try{
    await montarElementos(new Map((await leerContenido('biblioteca')).map(f=>[f.id,f])), ()=>true, opciones);
    return raiz;
  }catch(error){
    liberarPieza(raiz);
    throw error;
  }
}
