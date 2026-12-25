// Fuente única de pendientes y revisiones compartida entre Aula Técnica (revisiones.html)
// y Averías (averias.html → pestaña Pendientes).
// Ámbitos: 'aula' (solo Aula/planos/catálogo), 'averias' (solo Averías/procedimientos), 'comun' (ambos).
export const revisiones = [
  {
    id: 'ut600-n-06q03',
    ambito: 'aula',
    categoria: 'Rótulos y planos',
    series: 'UT 600',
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
    ambito: 'aula',
    categoria: 'Pegatinas',
    series: 'UT 500 / 550 / 600',
    estado: 'Pendiente',
    titulo: 'Ubicación pegatina asiento preferente',
    meta: 'R18 · Catálogo',
    detalle: 'Confirmar en qué puertas y series (incluida la serie 600) se instala la pegatina cuadrada de asiento preferente (persona embarazada, perro guía y persona mayor con bastón).',
    enlaces: [
      ['Pegatina asiento preferente', 'catalogo/#pegatina-asiento-preferente/Prueba']
    ]
  },
  {
    id: 'emuladores-iris-cosmos',
    ambito: 'comun',
    categoria: 'Pantallas y emuladores',
    series: 'UT 500 / 550 / 600',
    estado: 'Pendiente',
    titulo: 'Emuladores de IRIS y COSMOS',
    meta: 'Pantallas de cabina · TIM / IRIS / COSMOS',
    detalle: 'Emuladores interactivos de las pantallas de cabina IRIS (UT 500/550) y COSMOS (UT 600), y TIM donde corresponda, para consultar estados y mensajes reales de averías.'
  },
  {
    id: 'pegatina-prohibido-puertas',
    ambito: 'comun',
    categoria: 'Pegatinas',
    series: 'UT 500 / 550 / 600',
    estado: 'Provisional',
    titulo: 'Pegatina real de prohibido / fuera de servicio',
    meta: 'Puertas de viajeros · interior y exterior',
    detalle: 'Sustituir el boceto STOP provisional por la pegatina real de prohibido para puertas de viajeros (interior y exterior, junto al pulsador).',
    enlaces: [
      ['STOP provisional', 'catalogo/#pegatina-fuera-de-servicio/Prueba']
    ]
  },
  {
    id: 'condena-mecanica-500-550-600',
    ambito: 'comun',
    categoria: 'Paneles y mecanismos',
    series: 'UT 500 / 550 / 600',
    estado: 'Pendiente',
    titulo: 'Condena mecánica de puertas (UT 500-550 y UT 600)',
    meta: 'Puertas de viajeros · capota / trampilla',
    detalle: 'Incorporar el mecanismo de fijación mecánica bajo capota y pictograma en UT 500/550 (incluido su rearme) y la condena mecánica con llavín de acceso en UT 600 (trampilla interior inferior derecha y tornillo único).'
  },
  {
    id: 'condenas-desbloqueos-exterior',
    ambito: 'comun',
    categoria: 'Paneles y mecanismos',
    series: 'UT 500 / 550 / 600',
    estado: 'Pendiente',
    titulo: 'Condenas y desbloqueos desde el exterior de la puerta',
    meta: 'Puertas de viajeros · exterior',
    detalle: 'Añadir vistas, mandos y maniobras de desbloqueo, condena y rearme desde el exterior de la puerta en las tres series.'
  },
  {
    id: 'interruptor-capota-600',
    ambito: 'comun',
    categoria: 'Paneles y mecanismos',
    series: 'UT 600',
    estado: 'Pendiente',
    titulo: 'Interruptor de desconexión eléctrica bajo capota (UT 600)',
    meta: 'Puertas UT 600 · bajo capota',
    detalle: 'Vista de contexto y detalle del interruptor bajo capota en UT 600 (desconexión eléctrica y puerta desencajada), diferenciándolo de la condena mecánica.'
  },
  {
    id: 'pulsador-rojo-condena-600',
    ambito: 'comun',
    categoria: 'Escenas 3D',
    series: 'UT 600',
    estado: 'Pendiente',
    titulo: 'Indicación roja permanente en pulsador de puerta (UT 600)',
    meta: 'Catálogo · pulsador-puerta',
    detalle: 'Incorporar el estado luminoso rojo de puerta condenada (interior y exterior) al modelo 3D del pulsador, que ahora solo muestra activación verde.',
    enlaces: [
      ['Pulsador de puerta (600)', 'catalogo/#pulsador-puerta/Prueba']
    ]
  },
  {
    id: 'escena-panel-puerta-3d',
    ambito: 'comun',
    categoria: 'Escenas 3D',
    series: 'UT 500 / 550 / 600',
    estado: 'Pendiente',
    titulo: 'Escena conjunta panel + puerta 3D realista',
    meta: 'Visor rápido · Puertas',
    detalle: 'Sustituir la puerta esquemática del cuadro 3D por una puerta más realista y mostrar panel y puerta a la vez para ver el efecto al manipular los mandos.'
  },
  {
    id: 'sujecion-puerta-desencajada',
    ambito: 'comun',
    categoria: 'Paneles y mecanismos',
    series: 'UT 500 / 550 / 600',
    estado: 'Pendiente',
    titulo: 'Sujeción de puerta desencajada (piezas y bridas)',
    meta: 'Cabina y puertas · piezas y bridas',
    detalle: 'Ayuda visual de colocación de piezas y bridas (2 piezas + 3 bridas en UT 500/550; 2 bridas en horquillas en UT 600).'
  },
  {
    id: 'pupitres-550-600',
    ambito: 'comun',
    categoria: 'Escenas 3D',
    series: 'UT 550 / 600',
    estado: 'Pendiente',
    titulo: 'Pupitres de UT 550 y UT 600 en ayudas rápidas',
    meta: 'Cabina · pupitres 3D',
    detalle: 'Sustituir la referencia actual del pupitre de UT 500 en las vistas rápidas de pilotos y pulsadores por los pupitres específicos de UT 550 y UT 600.'
  },
  {
    id: 'tarjeta-control-puertas',
    ambito: 'comun',
    categoria: 'Paneles y mecanismos',
    series: 'UT 500 / 550 / 600',
    estado: 'Pendiente',
    titulo: 'Tarjeta de control de puertas',
    meta: 'Puertas · localización y reset',
    detalle: 'Localizar y representar la tarjeta de control de puertas para apoyar los casos de reset citados en Puertas.'
  },
  {
    id: 'botones-emergencia-puertas',
    ambito: 'comun',
    categoria: 'Paneles y mecanismos',
    series: 'UT 500 / 550',
    estado: 'Pendiente',
    titulo: 'Botones de emergencia de puertas',
    meta: 'Cabina · UT 500 / 550',
    detalle: 'Modelar y ubicar en cabina el botón de puertas de emergencia citado en el apartado 4.1.1 (comprobar que no esté introducido y luciendo).'
  },
  {
    id: 'ubicacion-selector-emergencia',
    ambito: 'comun',
    categoria: 'Paneles y mecanismos',
    series: 'UT 500 / 550',
    estado: 'Pendiente',
    titulo: 'Ubicación en cabina del selector EM (emergencia)',
    meta: 'Cabina · UT 500 / 550',
    detalle: 'La pieza 3D del selector ya existe y se muestra aislada en el visor rápido; falta confirmar y montar su ubicación exacta en el panel de cabina.',
    enlaces: [
      ['Selector Emergencia', 'catalogo/#selector-emergencia/Prueba']
    ]
  },
  {
    id: 'zumbador-intrusion-cabina',
    ambito: 'comun',
    categoria: 'Paneles y mecanismos',
    series: 'UT 500 / 550 / 600',
    estado: 'Pendiente',
    titulo: 'Zumbador de intrusión en cabina',
    meta: 'Cabina · avisos acústicos',
    detalle: 'Confirmar ubicación exacta en cabina del zumbador de intrusión para poder señalarlo en el visor rápido cuando se mencione.'
  },
  {
    id: 'piloto-zumbador-capota-600',
    ambito: 'comun',
    categoria: 'Paneles y mecanismos',
    series: 'UT 600',
    estado: 'Pendiente',
    titulo: 'Piloto y zumbador sobre capota de puerta (UT 600)',
    meta: 'Puertas UT 600 · capota interior',
    detalle: 'Añadir ayuda visual del piloto de aviso y zumbador situados sobre la capota de la puerta en UT 600 (intermitente sin lazo, continuo si desbloqueada).'
  },
  {
    id: 'armario-izquierdo-bajo-pupitre',
    ambito: 'comun',
    categoria: 'Paneles y mecanismos',
    series: 'UT 500 / 550 / 600',
    estado: 'Pendiente',
    titulo: 'Armario izquierdo bajo pupitre (bolsa zip con piezas y bridas)',
    meta: 'Cabina · ambas cabinas',
    detalle: 'Representar y señalar la ubicación del armario izquierdo bajo pupitre donde se guarda la bolsa zip con piezas y bridas de puerta desencajada.'
  },
  {
    id: 'modelo-llavin-acceso',
    ambito: 'comun',
    categoria: 'Escenas 3D',
    series: 'UT 500 / 550 / 600',
    estado: 'Pendiente',
    titulo: 'Modelo 3D del llavín de acceso (llave T)',
    meta: 'Herramienta común · paneles y condenas',
    detalle: 'Incorporar el modelo 3D del llavín de acceso / llave T (misma herramienta para abrir paneles, activar bloqueos, condenas y armarios).'
  },
  {
    id: 'icono-llave-t',
    ambito: 'averias',
    categoria: 'Diseño',
    series: 'UT 500 / 550 / 600',
    estado: 'Pendiente',
    titulo: 'Icono visual de llave T / llavín de acceso',
    meta: 'Averías · sinónimo visual de uso',
    detalle: 'Crear un icono discreto de la llave T (sin visor 3D) para indicar rápidamente cuándo un paso requiere el llavín de acceso (distinto de la llave de UT de arranque en cabina).'
  },
  {
    id: 'buscador-codigos-iris-cosmos',
    ambito: 'averias',
    categoria: 'Funcionalidad',
    series: 'UT 500 / 550 / 600',
    estado: 'Pendiente',
    titulo: 'Buscador de códigos IRIS, COSMOS y TIM con salto a procedimientos',
    meta: 'Averías · Códigos',
    detalle: 'Vincular cada código y mensaje del listado directamente con sus guías (guiada y clásica), procedimientos y soluciones verificadas.'
  },
  {
    id: 'criterio-no-comunica-600',
    ambito: 'averias',
    categoria: 'Procedimientos',
    series: 'UT 600',
    estado: 'Pendiente',
    titulo: 'Criterio en puerta «no comunica» (?) de UT 600',
    meta: 'Puertas UT 600 · Manual 4.2 vs 2023',
    detalle: 'Contrastar la diferencia entre el Manual (4.2 indica reset de térmico o tarjeta primero; 4.5 condenar) y el procedimiento específico de 2023 (condenar directamente por uniformidad con UT 500/550). En Guiada se mantiene por ahora intentar reset primero y si persiste condenar.'
  },
  {
    id: 'procedimiento-bypass-traccion',
    ambito: 'averias',
    categoria: 'Procedimientos',
    series: 'UT 500 / 550 / 600',
    estado: 'Pendiente',
    titulo: 'Procedimiento de By-Pass de Tracción',
    meta: 'Averías · consecuencias y enlaces',
    detalle: 'Incorporar el procedimiento de By-Pass de Tracción con sus consecuencias operativas y enlazarlo desde las ramas de Puertas que lo mencionan.'
  },
  {
    id: 'enlaces-cruzados-manual-sicas',
    ambito: 'averias',
    categoria: 'Procedimientos',
    series: 'UT 500 / 550 / 600',
    estado: 'Pendiente',
    titulo: 'Enlaces cruzados entre apartados del Manual (p. ej. SICAS)',
    meta: 'Averías · Manual y Guiada',
    detalle: 'Enlazar SICAS en emergencia (capítulo 5 de UT 500/550) y el resto de referencias cruzadas entre capítulos del Manual clásico y la vista Guiada conforme se vayan integrando.'
  },
  {
    id: 'guia-arranque-manual-auto',
    ambito: 'averias',
    categoria: 'Procedimientos',
    series: 'UT 500 / 550 / 600',
    estado: 'Pendiente',
    titulo: 'Guía de arranque manual y automático (consulta)',
    meta: 'Averías · Documentos / consultas',
    detalle: 'Añadir una guía rápida de arranque manual y automático como consulta independiente (en lugar de explicar Reset UT dentro de cada avería).'
  }
];
