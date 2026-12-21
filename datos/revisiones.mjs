export const revisiones = [
  {
    id: 'ut500-m-fila-3',
    estado: 'Pendiente',
    titulo: 'Recuento de la fila 3',
    meta: '505-M3 · Armario BT',
    detalle: 'La nota menciona un monopolar sin identificación en la fila 3. La transcripción recoge nueve térmicos y todos llevan código. Confirmar con la foto si hay un décimo térmico.',
    enlaces: [
      ['Cuadro del M3 de la serie 500', 'planos.html?elemento=ut500-m3-arm-bt-m-cuadro-termicos']
    ]
  },
  {
    id: 'ut550-m-alumbrado-exterior',
    estado: 'Pendiente',
    titulo: 'Rótulos de alumbrado exterior',
    meta: '555-M3 · Armario BT',
    detalle: 'La transcripción muestra «ALUMBRADO EXTERIOR» en 1-Q103 y 1-Q110. Confirmar ambos rótulos en la foto y, si coinciden, comprobar en el esquema qué distingue los dos circuitos.',
    enlaces: [
      ['1-Q103', 'planos.html?elemento=ut550-m3-arm-bt-m-cuadro-termicos-1-q103'],
      ['1-Q110', 'planos.html?elemento=ut550-m3-arm-bt-m-cuadro-termicos-1-q110']
    ]
  },
  {
    id: 'ut600-m-sin-rotulo',
    estado: 'Pendiente',
    titulo: 'Monopolar sin rótulo',
    meta: '609-M3 · Armario BT',
    detalle: 'El último térmico de la fila 3 aparece sin placas en la transcripción. Comprobar si el esquema permite identificar su referencia y función.',
    enlaces: [
      ['Fila 3, posición 17', 'planos.html?elemento=ut600-m3-arm-bt-m-cuadro-termicos-sin-rotulo-3-17']
    ]
  },
  {
    id: 'ut600-n-06q03',
    estado: 'Pendiente',
    titulo: 'Rótulo de 06Q03',
    meta: '609-N4 · Armario BT',
    detalle: 'La transcripción dice «ALUMBRADO NO NOEMERGENCIA». Comprobar en la foto si el primer «NO» está repetido en la placa.',
    enlaces: [
      ['06Q03', 'planos.html?elemento=ut600-n4-arm-bt-n-cuadro-termicos-06q03']
    ]
  },
  {
    id: 'R18',
    estado: 'Pendiente',
    titulo: 'Ubicación pegatina asiento preferente',
    meta: 'R18 · Catálogo',
    detalle: 'Confirmar en qué puertas y series (incluida la serie 600) se instala la pegatina cuadrada de asiento preferente (persona embarazada, perro guía y persona mayor con bastón).',
    enlaces: [
      ['Pegatina asiento preferente', 'catalogo/#pegatina-asiento-preferente/Prueba']
    ]
  },
  {
    id: 'animacion-aproximar-tren',
    estado: 'Pendiente',
    titulo: 'Verificar la animación de «Aproximar»',
    meta: 'Visor del tren · Prueba automática',
    detalle: 'En Chromium, con la preferencia de movimiento reducido activa, la prueba obtiene dos capturas iguales al pulsar «Aproximar» y esperar 250 ms entre ellas. También ocurre en la versión anterior. Registrar fotogramas durante la transición para comprobar si la primera captura se tomó cuando la animación ya había terminado.',
    enlaces: [
      ['Visor del tren', 'planos.html?elemento=ut600-r5']
    ]
  },
  {
    id: 'buscador-volver-posicion-manual',
    estado: 'Pendiente',
    titulo: 'Recuperar la posición del manual al volver del buscador',
    meta: 'Buscador y manual · Prueba automática',
    detalle: 'Al volver al manual con «Atrás», la prueba confirma que se conservan el capítulo y el texto de búsqueda, pero la posición no vuelve a los 200 píxeles de desplazamiento esperados. El fallo también se reproduce en la versión anterior con el servidor de desarrollo.',
    enlaces: [
      ['Buscador', 'buscar.html'],
      ['Manual', 'manual/']
    ]
  }
];
