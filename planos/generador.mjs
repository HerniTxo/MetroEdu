import {crearMateriales} from '../motor/materiales.mjs';
import { construirPieza } from './piezas.mjs';
import { variantes3D } from './variantes.mjs';
import { distribuirPanel, montarPanelBT } from './panel-bt-3d.mjs';
import { crearTechoNR, objetoTechoNR } from '../models/techo-n-r.mjs';
import { crearTechoM, objetoTechoM } from '../models/techo-m.mjs';
import { crearRejilla } from '../models/rejilla.mjs';
import { crearAsientoDoble, crearTapizadoAsiento, objetoAsientoDoble, anchoAsientoDoble, planoTraseroAsiento,
  alturaSuperficieAsiento, rotuloRespaldoReservado } from '../models/asiento-doble.mjs';
import { liberarPieza } from '../motor/grafica.mjs';
import {esPanelNeumatico,montarPanelNeumatico} from './panel-neumatico.mjs';
import {crearMaterialPegatina} from '../models/pegatina.js';
import {modelo as crearTapaExtintor} from '../models/tapa-extintor.js';
import {crearPupitre,esPupitre,posicionPupitre} from '../models/pupitre-ut500.js';

const constructoresCubierta = new Map([[objetoTechoNR, crearTechoNR], [objetoTechoM, crearTechoM]]);

// Mirando hacia E1 (−X), la izquierda del maquinista corresponde a +Z.
export const metros = ([x,y,z]) => [x/1000,z/1000,y/1000];
const centro = valor => Array.isArray(valor) ? (valor[0]+valor[1])/2 : valor;
const medida = valor => Array.isArray(valor) ? valor[1]-valor[0] : null;

export function anclaje(m, g) {
  const p = m.posicion;
  if (!p || p.referencia) return null;
  const altura = m.zona==='cubierta' ? g.roof_top_body_z :
    m.zona==='bogies' && !m.padre ? 0 : centro(p.z);
  const origen = [centro(p.x)+(m.armarioModular?.desplazamientoX??0),centro(p.y),altura];
  if (!origen.every(Number.isFinite)) return null;
  const giro = m.armarioModular?.frente==='E1' ? 0 :
    ({derecho:Math.PI,E1:-Math.PI/2,E2:Math.PI/2}[m.lado] ?? 0);
  return {origen,giro,largo:medida(p.x),alto:medida(p.z),ancho:medida(p.y)};
}

// Una sesión comparte los recursos de todas sus piezas. Las fábricas solo reciben
// el grupo visual, separado del anclaje que mantiene la posición y la identidad.
export function crearGenerador(T, datos, catalogo, {simple=false, variantes=variantes3D,alCargar=()=>{}}={}) {
  const g=datos.shared_geometry;
  const {material,liberarMateriales}=crearMateriales(T);
  const formas=new Map();
  const materialesPegatina=new Map();
  const tapasExtintor=new Map();
  const panelesNeumaticos=new Set();
  const techos=new Set();
  const instancias=new Set();
  const piezasPropias=new Set();
  let asientoDoble;
  let tapizadoReservado;
  let liberado=false;
  function panelBT(id){
    const cuadro=catalogo.montajes.get(id);
    const {ancho,chaflan}=catalogo.montajes.get(cuadro.padre).armarioModular;
    const distribucion=distribuirPanel(cuadro,catalogo);
    const {grupo}=montarPanelBT(T,distribucion,{primitivas,ancho:ancho-chaflan-68,alto:575});
    grupo.traverse(n=>{if(n.isInstancedMesh)instancias.add(n)});
    grupo.name=id;
    grupo.userData={id,objeto:cuadro.objeto,fuente:cuadro.fuente,estado:cuadro.estado,panelSimplificado:true};
    return grupo;
  }
  function forma(id, crear) {
    if (!formas.has(id)) formas.set(id,crear());
    return formas.get(id);
  }
  function tapaExtintor(id) {
    const ficha=catalogo.objetos.get(id);
    if(!ficha)return null;
    if(!tapasExtintor.has(id))tapasExtintor.set(id,crearTapaExtintor(T,ficha));
    const tapa=tapasExtintor.get(id).clone();
    tapa.name=id;
    tapa.traverse(n=>{
      n.userData.integrado=true;
      if(n.isMesh)n.raycast=()=>{};
    });
    return tapa;
  }
  function primitivas(raiz) {
    function malla(geo,color,x,y,z,w,h,d) {
      const mesh=new T.Mesh(geo,material(color));
      mesh.position.set(x/1000,y/1000,z/1000);
      mesh.scale.set(w/1000,h/1000,d/1000);
      raiz.add(mesh);
      return mesh;
    }
    function caja(color,x,y,z,w,h,d) {
      return malla(forma('cubo',()=>new T.BoxGeometry()),color,x,y,z,w,h,d);
    }
    function rejilla(x,y,z,giro,{metal,sombra,...medidas}){
      const grupo=crearRejilla(T,{...medidas,metal:material(metal),sombra:material(sombra),
        cubo:forma('cubo',()=>new T.BoxGeometry())});
      grupo.position.set(x/1000,y/1000,z/1000);
      grupo.rotation.y=giro;
      grupo.scale.setScalar(.001);
      grupo.traverse(n=>{if(n.isInstancedMesh)instancias.add(n)});
      raiz.add(grupo);
      return grupo;
    }
    function cilindro(color,x,y,z,r,h,eje='y') {
      const geo=forma('cilindro',()=>new T.CylinderGeometry(1,1,1,simple?12:32));
      const pieza=malla(geo,color,x,y,z,r,h,r);
      if (eje==='z') pieza.rotation.x=Math.PI/2;
      if (eje==='x') pieza.rotation.z=Math.PI/2;
      return pieza;
    }
    function barra(color,a,b,grosor) {
      const v=new T.Vector3(...a), delta=new T.Vector3(...b).sub(v);
      const medio=v.addScaledVector(delta,.5);
      const pieza=caja(color,...medio.toArray(),grosor,delta.length(),grosor);
      pieza.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
    }
    function pegatina({imagen,ancho,alto,transp=false,dobleCara=false}){
      const clave=`${imagen}|${transp}|${dobleCara}`;
      if(!materialesPegatina.has(clave)){
        materialesPegatina.set(clave,crearMaterialPegatina(T,{imagen,transp,dobleCara}));
      }
      const mesh=new T.Mesh(forma('pegatina',()=>new T.PlaneGeometry(1,1)),materialesPegatina.get(clave));
      mesh.scale.set(ancho,alto,1);
      mesh.name=imagen;
      return mesh;
    }
    function pegatinaCatalogo(id,alto){
      const ficha=catalogo.objetos.get(id);
      if(!ficha)return null;
      const mesh=pegatina({...ficha,ancho:alto*ficha.proporcion,alto});
      mesh.userData.integrado=true;
      return mesh;
    }
    return {caja,cilindro,barra,rejilla,pegatina,pegatinaCatalogo,raiz,material,forma,simple,T,g};
  }
  function pieza(id,{diferirRotulo=montar=>montar(),frontalDotacion}={}) {
    const montaje=catalogo.montajes.get(id);
    if (!montaje) throw Error('Montaje desconocido: '+id);
    const m=frontalDotacion?{...montaje,...frontalDotacion}:montaje;
    if(m.objeto==='tren-cuadro-termicos-bt')return panelBT(id);
    const a=anclaje(m,g);
    if (!a) return null;
    const ancla=new T.Group(), visual=new T.Group();
    ancla.name=id;
    ancla.position.set(...metros(a.origen));
    ancla.rotation.y=a.giro;
    ancla.add(visual);
    const variante=variantes.get(id) ?? variantes.get(m.objeto);
    ancla.userData={id,objeto:m.objeto,fuente:m.fuente,estado:m.estado,
      geometria:variante?.estado ?? 'Aproximada', referencias:variante?.referencias ?? []};
    const construir=variante?.construir ?? construirPieza;
    const crearCubierta=constructoresCubierta.get(m.objeto);
    if(crearCubierta&&!variante){
      const techo=crearCubierta(T);
      visual.scale.setScalar(.001);
      const partes=new Map(m.hijos.map(id=>[catalogo.montajes.get(id).parteCubierta,id]));
      techo.traverse(n=>{
        if(n.isMesh)n.userData.agrupar=false;
        const idParte=partes.get(n.userData.parteCubierta);
        if(idParte){
          n.userData.id=idParte;
          n.userData.objeto=catalogo.montajes.get(idParte).objeto;
        }
      });
      visual.add(techo);
      techos.add(techo);
    }else if(m.objeto===objetoAsientoDoble){
      asientoDoble??=crearAsientoDoble(T);
      const asiento=asientoDoble.clone();
      const sentido=m.sentido*(m.lado==='derecho'?-1:1);
      asiento.rotation.y=sentido*Math.PI/2;
      asiento.scale.x=a.ancho/1000/anchoAsientoDoble;
      // Apoya la cara trasera en el extremo de la huella y conserva la cota de sentada.
      asiento.position.set(-sentido*(a.largo/2000+planoTraseroAsiento),
        (m.alturaAsiento-a.origen[2])/1000-alturaSuperficieAsiento,0);
      if(m.reservado){
        tapizadoReservado??=crearTapizadoAsiento(T,true);
        asiento.remove(asiento.getObjectByName('Tapizado'));
        asiento.add(tapizadoReservado.clone());
        const {alto,y,z}=rotuloRespaldoReservado;
        const rotulo=primitivas(asiento).pegatinaCatalogo('pegatina-asiento-reservado-respaldo',alto);
        if(rotulo){
          rotulo.position.set(0,y,z);
          asiento.add(rotulo);
        }
      }
      visual.add(asiento);
    }else if(esPupitre(m.objeto)){
      const {raiz,montarElementos}=crearPupitre(T,m.objeto);
      const {x,izquierda,derecha}=posicionPupitre;
      raiz.position.set(-(izquierda+derecha)/2000,-a.alto/2000,(x-a.origen[0])/1000);
      raiz.scale.setScalar(.001);
      ancla.userData.panelSimplificado=true;
      visual.add(raiz);
      piezasPropias.add(raiz);
      if(!simple&&catalogo.objetos.get(m.objeto)?.modulo){
        montarElementos(catalogo.objetos,()=>!liberado)
          .then(()=>{if(!liberado)alCargar()})
          .catch(error=>console.error('Pupitre de cabina',error));
      }
    }else if(esPanelNeumatico(m)){
      ancla.userData.panelSimplificado=true;
      const {raiz}=montarPanelNeumatico(T,a);
      panelesNeumaticos.add(raiz);
      visual.add(raiz);
    }else construir({...primitivas(visual),a,m,panelBT,tapaExtintor,diferirRotulo,registrarRecurso:x=>piezasPropias.add(x)});
    if (!visual.children.length) throw Error('Pieza sin geometría: '+id);
    if(m.hoja){
      ancla.userData.componente='pulsador';
      ancla.userData.hoja=m.hoja;
    }
    if(m.pulsador){
      const boton=pieza(m.pulsador);
      ancla.attach(boton);
    }
    return ancla;
  }
  function conjunto(id) {
    const montaje=catalogo.montajes.get(id);
    const principal=pieza(id);
    if (!principal) return null;
    const grupo=new T.Group();
    grupo.add(principal);
    grupo.userData.id=id;
    for (const hijo of montaje.hijos) {
      if(hijo===montaje.cuadroBT||catalogo.montajes.get(hijo).parteCubierta)continue;
      const sub=pieza(hijo);
      if (sub) grupo.add(sub);
    }
    if(montaje.zona==='bogies') grupo.userData.bogie=true;
    return grupo;
  }
  function perfil(puntos,longitud) {
    // Barrido del semiperfil YZ documentado y su reflejo en el plano medio.
    const key=JSON.stringify(puntos);
    const geo=forma(key,()=>{
      const curva=[...puntos,...puntos.slice().reverse().map(([y,z])=>[-y,z])];
      const forma2D=new T.Shape(curva.map(([y,z])=>new T.Vector2(y,z)));
      const geo=new T.ExtrudeGeometry(forma2D,{depth:1,bevelEnabled:false});
      return geo.rotateY(Math.PI/2);
    });
    const malla=new T.Mesh(geo,material(0xc8cfd5));
    malla.scale.set(longitud/1000,.001,.001);
    return malla;
  }
  function liberar() {
    liberado=true;
    liberarPieza(tapizadoReservado);
    tapizadoReservado=null;
    if(asientoDoble){
      liberarPieza(asientoDoble);
      asientoDoble=null;
    }
    for (const techo of techos){
      techo.traverse(n=>{if(n.isInstancedMesh)n.dispose()});
      liberarPieza(techo);
    }
    techos.clear();
    for (const instancia of instancias) instancia.dispose();
    instancias.clear();
    for (const recurso of formas.values()) recurso.dispose();
    formas.clear();
    for (const mat of materialesPegatina.values()) {
      mat.map?.dispose();
      mat.dispose();
    }
    materialesPegatina.clear();
    for (const tapa of tapasExtintor.values()) liberarPieza(tapa);
    tapasExtintor.clear();
    for(const panel of panelesNeumaticos)liberarPieza(panel);
    panelesNeumaticos.clear();
    for(const propia of piezasPropias)liberarPieza(propia);
    piezasPropias.clear();
    liberarMateriales();
  }
  return {pieza,conjunto,perfil,primitivas,forma,liberar,actualizarPaneles:()=>{}};
}
