export function modelo(T,{pulsado=false}={}){
  const raiz=new T.Group();
  const carcasa=new T.MeshStandardMaterial({color:0x30312f,roughness:.48});
  const fondo=new T.MeshStandardMaterial({color:0x20211f,roughness:.65});
  const tecla=new T.MeshStandardMaterial({color:0x41423f,roughness:.5});

  function montar(perfil,material,nombre){
    const geometria=new T.LatheGeometry(perfil.map(([r,z])=>new T.Vector2(r,z)),20);
    const pieza=new T.Mesh(geometria,material);
    pieza.name=nombre;
    pieza.rotation.x=Math.PI/2;
    raiz.add(pieza);
    return pieza;
  }

  // Radios de la vista frontal del SVG en una escala normalizada.
  montar([[0,-.55],[.74,-.55],[.78,-.51],[.78,-.43],[.60,-.04],
    [.59,0],[.51,0],[.51,-.08],[0,-.08]],carcasa,'Carcasa');
  montar([[0,-.075],[.58,-.075],[.585,-.02],[.51,-.02],[.51,-.06],[0,-.06]],fondo,'Guía');
  const boton=montar([[0,-.03],[.48,-.03],[.48,.52],[.465,.55],[.43,.56],[0,.56]],tecla,'accion');
  boton.position.z=pulsado?-.54:0;
  return raiz;
}
