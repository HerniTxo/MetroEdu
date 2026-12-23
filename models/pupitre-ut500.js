import {leerContenido} from '../datos/contenidos.mjs';
import {recursoModelo} from '../datos/modelos.mjs';
import {liberarPieza} from '../motor/grafica.mjs';
import {parabrisas,proa} from '../planos/frontal-m.mjs';
import {superficie} from './instrumentacion.mjs';

export const idPupitre = 'pupitre-ut500';
export const posicionPupitre = {x:738, izquierda:-1285, derecha:1235, frente:355, alto:900};
const fondoRemate=proa(parabrisas.abajo)+20-posicionPupitre.x;
const avanceMandosIzquierdos=72;

export function cotasPupitre(suelo){
  const {x,izquierda,derecha,frente,alto}=posicionPupitre;
  const semiancho=(derecha-izquierda)/2;
  return {x:[x+fondoRemate,x+frente],y:[-semiancho,semiancho],z:[suelo,suelo+alto]};
}

const verde='#38a947', ambar='#e6ac21', rojo='#cc2a23', azulPiloto='#287eb9';
const franjas = [
  [
    ['ATO',verde,'ato'],['ATP',ambar,'atp'],['MANUAL','#f16e27','manual'],['CONFIRMAR',rojo,'confirmar'],
    ['', '#777873',null,'círculo'],['','#696764',null,'ondas'],
    ['LENTO',azulPiloto,null,'luz'],['NORMAL',azulPiloto,null,'luz'],['RÁPIDO',azulPiloto]
  ],
  [
    ['ESPECIAL',rojo],['COCHE SIN|FREN. SERV.',ambar],['VELOCIDAD|PREFIJADA',ambar],
    ['ACELER.|REDUCIDA',ambar],['MANIOBRA',ambar],['ACOPLAM.',ambar],['COCHE SIN|SERVICIO',ambar],['BOGIE|SECCION.',ambar]
  ],
  [
    ['FRENO|MANO',verde],['HOMBRE|MUERTO',rojo],['PUERTAS',verde],['MINUSVALIDO',ambar],
    ['DISYUNTOR|ABIERTO',rojo],['CONVERT.|ABIERTO',rojo],['TRACCIÓN|SOCORRO',ambar],
    ['SOBRE|VELOCIDAD',rojo],['','#edcd22','amarillo-final']
  ]
];
const centroFranja=i=>-410+i*385;
const centroPiloto=(j,total)=>357*((j+.5)/total-.5);
const pulsadoresFranja=franjas.flatMap((luces,i)=>luces.flatMap(([texto,color,id],j)=>id?[{
  id, ficha:'pulsador-cabina', pulsable:true, nombre:texto||'Pulsador amarillo de la fila superior',
  zona:'frente', x:centroFranja(i)+centroPiloto(j,luces.length), y:136, z:36, ancho:33,
  ajuste:{texto:texto?[texto]:[],color,tapa:id==='manual'?'cerrada':'sin',encendido:id==='ato',pupitreFijo:true}
}]:[]));


// Frente en +Z. Las cotas del montaje son aproximaciones a partir de las fotos.
export const elementosPupitre = [
  {id:'ikusi', ficha:'ikusi-ut500', zona:'lateral', x:-126, y:0, ancho:217},
  {id:'tetra', ficha:'tetra-ut500', zona:'lateral', x:117, y:0, ancho:221},
  {id:'iris', ficha:'iris-ut500', zona:'frente', x:-444, y:-13, ancho:231},
  {id:'velocimetro', ficha:'velocimetro', zona:'frente', x:-210, y:2, ancho:181, ajuste:{actual:0, objetivo:25}},
  {id:'botonera', ficha:'botonera-ut500', zona:'frente', x:89, y:5, ancho:388, ajuste:{teclasActivas:[]}},
  {id:'presiones', ficha:'presiones', zona:'frente', x:386, y:3, ancho:183},
  {id:'desacoplamiento', ficha:'pulsador-redondo', nombre:'Desacoplamiento de unidades', zona:'frente', x:514, y:-57, ancho:48,
    ajuste:{texto:'DESACOP. UNIDADES', placa:'roja', encendido:true}},
  {id:'conduccion', ficha:'selector-conduccion', zona:'mesa', x:-858, y:175-avanceMandosIzquierdos, ancho:75},
  {id:'limpia', ficha:'selector-limpia', zona:'mesa', x:-783, y:107-avanceMandosIzquierdos, ancho:68},
  {id:'retrovisor', ficha:'selector-retrovisor', zona:'mesa', x:-772, y:-66-avanceMandosIzquierdos, ancho:61},
  {id:'maneta-puertas', ficha:'maneta-puertas', zona:'mesa', x:-628, y:68-avanceMandosIzquierdos, ancho:140, ajuste:{posicion:'PI'}},
  {id:'areneros', ficha:'pulsador-redondo', nombre:'Areneros', zona:'mesa', x:-674, y:169-avanceMandosIzquierdos, ancho:48, ajuste:{encendido:true}},
  {id:'senales-acusticas', ficha:'palanca-acustica', zona:'mesa', x:-491, y:-122, ancho:55},
  {id:'inversor', ficha:'alojamiento-inversor', zona:'mesa', x:-377, y:37, ancho:82, horizontal:true, ajuste:{insertado:false}},
  {id:'manipulador', ficha:'manipulador-ut500', zona:'mesa', x:305, y:43, ancho:92, horizontal:true},
  ...[399,451].map((x,i)=>({id:'arranque-'+(i+1),ficha:'arranque-ut500',pulsable:true,nombre:'Arranque '+(i===0?'izquierdo':'derecho'),zona:'mesa',x,y:82,ancho:35,z:3})),
  {id:'habilitacion', ficha:'habilitacion-cabina', zona:'mesa', x:498, y:3, ancho:82},
  {id:'pantografo', ficha:'pantografo', zona:'mesa', x:817, y:111, ancho:56},
  {id:'emergencia', ficha:'seta-emergencia', zona:'mesa', x:830, y:-32, ancho:80},
  {id:'bypass-traccion', ficha:'pulsador-torre', nombre:'Bypass tracción', zona:'mesa', x:918, y:46, ancho:56},
  {id:'freno-mano', ficha:'pulsador-redondo', nombre:'Freno de mano', zona:'mesa', x:952, y:-55, ancho:56,
    ajuste:{texto:'FRENO DE MANO', placa:'roja', encendido:true}},
  {id:'telefono', ficha:'telefono-cabina', zona:'mesa', x:-961, y:-13-avanceMandosIzquierdos, ancho:213, giro:-.68, horizontal:true},
  ...pulsadoresFranja
];

export function crearPupitre(T) {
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

  function cara(padre, nombre, x, y, z, ancho, alto, pintar) {
    const {plano, ctx, map} = superficie(T, ancho, alto, 1);
    plano.name = nombre;
    plano.position.set(x,y,z);
    pintar(ctx);
    map.needsUpdate = true;
    padre.add(plano);
    return plano;
  }

  function rotulo(ctx, texto, x, y, tam, color, fuente='sans-serif') {
    ctx.fillStyle = color;
    ctx.font = 'bold ' + tam + 'px ' + fuente;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(texto,x,y);
  }

  placa(raiz,'Armario inferior izquierdo',-809,278,250,592,546,529,18,negro);
  placa(raiz,'Bajo pupitre',-154,462,220,721,178,532,10,negro);
  placa(raiz,'Armario inferior derecho',711,273,250,1048,536,550,18,negro);
  placa(raiz,'Tapa inferior izquierda',-779,267,255,490,453,12,4,gris);
  placa(raiz,'Tapa inferior derecha',704,266,255,902,457,12,4,gris);

  const mesa = grupo(raiz,'Mesa de mandos',0,563,0);
  mesa.rotation.x = -Math.PI / 2;
  const {izquierda,derecha}=posicionPupitre;
  const anchoMesa=derecha-izquierda;
  // El canto trasero llega al revestimiento bajo el parabrisas.
  placa(mesa,'Mesa bajo el parabrisas',(izquierda+derecha)/2,-(352.5+fondoRemate)/2,-8,
    anchoMesa,352.5-fondoRemate,72,22,negro);
  placa(mesa,'Consola azul',-285,-9,0,1476,688,84,29,azul);
  const contornoAmarillo = new T.Shape().moveTo(-137,-218).lineTo(135,-218)
    .quadraticCurveTo(143,-213,143,-191).quadraticCurveTo(115,66,-112,210)
    .quadraticCurveTo(-137,218,-137,180).closePath();
  placa(mesa,'Consola amarilla',925,-75,1,345,506,75,30,amarillo,contornoAmarillo);

  const recorridoCable = new T.CatmullRomCurve3([
    [-1128,4,0],[-1146,-63,5],[-1122,-153,6],[-1049,-190,6],[-956,-185,15],
    [-889,-148,15],[-858,-103,15],[-877,-80,28]
  ].map(punto=>new T.Vector3(punto[0],punto[1]-avanceMandosIzquierdos,punto[2])));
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

  for (const [i, luces] of franjas.entries()) {
    const x = centroFranja(i);
    placa(frente,'Franja de indicadores '+(i+1),x,136,35,377,73,71,10,negro);
    cara(frente,'Pilotos de la franja '+(i+1),x,136,36,371,66,ctx=>{
      luces.forEach(([texto,color,id,simbolo],j)=>{
        if(id)return; // Los cinco pulsadores tienen su propia lente y ficha.
        const x = 185.5+centroPiloto(j,luces.length);
        ctx.fillStyle = '#0c0d0f';
        ctx.fillRect(x-16,16,32,31);
        ctx.fillStyle = color;
        ctx.fillRect(x-13,19,26,24);
        ctx.fillStyle = '#ffffff46';
        ctx.fillRect(x-13,19,26,3);
        if(simbolo==='luz'){
          ctx.fillStyle='#ffae20';
          ctx.fillRect(x-11,21,22,20);
        }else if(simbolo){
          ctx.strokeStyle='#c9c4b8';
          ctx.strokeRect(x-14,18,28,26);
          ctx.beginPath();
          for(const radio of [4,7,10]){
            const angulo=simbolo==='círculo'?Math.PI:Math.PI*.26;
            for(const orientacion of [0,Math.PI]){
              ctx.moveTo(x+radio*Math.cos(orientacion-angulo),31+radio*Math.sin(orientacion-angulo));
              ctx.arc(x,31,radio,orientacion-angulo,orientacion+angulo);
            }
          }
          ctx.stroke();
        }
        texto.split('|').forEach((fila,k)=>rotulo(ctx,fila,x,texto.includes('|')?27+8*k:31,5,'#27231a'));
      });
    });
  }

  for (const [x, ancho] of [[-208,215],[386,211]]) {
    placa(frente,'Visera de instrumento',x,92,55,ancho,19,58,4,negro);
  }

  placa(mesa,'Placa de los pulsadores de arranque',425,82,2,114,66,8,3,gris);

  async function montarElementos(fichas, vigente=()=>true) {
    const zonas = {frente,lateral,mesa};
    const resultados = await Promise.allSettled(elementosPupitre.map(async elemento=>{
      const ficha = fichas.get(elemento.ficha);
      const modulo = await import(recursoModelo(ficha.modulo));
      return modulo.modelo(T,{...ficha,...elemento.ajuste,detalleReducido:true});
    }));
    const fallo = resultados.find(resultado=>resultado.status==='rejected');
    if(fallo||!vigente()){
      for(const resultado of resultados)if(resultado.status==='fulfilled')liberarPieza(resultado.value);
      if(fallo)throw fallo.reason;
      return;
    }
    for (const [i, elemento] of elementosPupitre.entries()) {
      const {id,ficha,zona,x,y,ancho,giro=0,horizontal,nombre,z} = elemento;
      const soporte = grupo(zonas[zona],nombre??fichas.get(ficha).nombre,x,y,z??(zona==='mesa'?2:10));
      soporte.userData = {componente:id,panelSimplificado:true,elementoPupitre:id};
      const pieza = resultados[i].value;
      if(horizontal)pieza.rotation.x = Math.PI / 2;
      const caja = new T.Box3().setFromObject(pieza);
      const escala = ancho / (caja.max.x-caja.min.x);
      pieza.scale.multiplyScalar(escala);
      pieza.position.z = horizontal ? -caja.min.z * escala : 0;
      soporte.rotation.z = giro;
      soporte.add(pieza);
    }
  }
  return {raiz,montarElementos};
}

export async function modelo(T) {
  const {raiz,montarElementos}=crearPupitre(T);
  try{
    await montarElementos(new Map((await leerContenido('biblioteca')).map(f=>[f.id,f])));
    return raiz;
  }catch(error){
    liberarPieza(raiz);
    throw error;
  }
}
