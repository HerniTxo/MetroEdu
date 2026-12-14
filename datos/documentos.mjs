export const documentos=[
  ['manual','Manual de actuación ante averías','manual/original.pdf'],
  ['planos','Planos técnicos exteriores A3','Planos_3D_coches/Planos_Tecnicos_Trenes_Metro_Bilbao_A3.pdf'],
  ['interiores','Planos interiores A3','Planos_Interiores_3D/Planos_Interiores_Trenes_Metro_Bilbao_A3.pdf'],
  ['equipos','Guía técnica de equipos y planos','Planos_3D_coches/Guia_Tecnica_Equipos_y_Planos.pdf'],
  ['equipamiento','Guía técnica de equipamiento interior','Planos_Interiores_3D/Guia_Tecnica_Equipamiento_Interior.pdf'],
  ['esquema-m','Cuadro de térmicos UT 600 · M','planos/referencias/panel-termicos-ut600-m.webp'],
  ['esquema-n','Cuadro de térmicos UT 600 · N','planos/referencias/panel-termicos-ut600-n.webp']
].map(([id,nombre,ruta])=>({id,nombre,ruta}));

export function titulosA3(datos){
  const modelos=Object.values(datos.cars);
  const titulos = ['Resumen y comparativa',...modelos.flatMap(m=>[
    m.car_type+' · UT '+m.series+' · Alzados',m.car_type+' · UT '+m.series+' · Plantas y secciones'
  ]),'Bajos y paneles · UT 500 y 550','Bajos y paneles · UT 600','Tres tipos de bogie','Enganches y sección maestra'];
  titulos.push('Interior · Resumen',...modelos.flatMap(m=>['Planta','Paredes y secciones'].map(t=>
    'Interior · '+m.car_type+' · UT '+m.series+' · '+t)),
    'Interior · Composiciones','Interior · Pupitres y armarios','Interior · Ventanas extremas');
  return titulos;
}
