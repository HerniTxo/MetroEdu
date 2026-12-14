const faiveley = {proveedor:'Faiveley', hoja:'derecha', series:'500–550'};
const ife = {proveedor:'IFE', hoja:'izquierda', series:'600'};

export function modeloPuerta(serie){
  return serie===600 ? ife : faiveley;
}
