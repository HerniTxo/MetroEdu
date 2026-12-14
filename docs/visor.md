# Estado de AULA

> MetroEdu 2.0. Consultar [migración](migracion.md), [Trenes](trenes-3d.md) y [Biblioteca](biblioteca-3d.md). Las descripciones del inicio en catálogo, las cotas y los selectores 2D corresponden a versiones anteriores.

## Estado actual

El inicio abre el [catálogo de elementos](../catalogo.html). Se mantienen las 22 fichas, sus enlaces directos y sus vistas 2D y 3D. El [manual de averías](../manual/) conserva sus 27 capítulos, filtros, búsqueda e imágenes. Hay enlaces en ambos sentidos. Se han retirado el cuadro eléctrico y los visores ferroviarios antiguos. Planos y trenes incorpora los cuadros de térmicos del armario BT de los coches M y N de las UT 500 y 550.

## Planos y trenes

| Fase | Entrega | Estado |
| --- | --- | --- |
| 1 | Inventario, normalización y comprobación de coordenadas | Completada |
| 2 | Catálogo común, identidades y montajes | Completada |
| 3 | SVG interactivos y láminas | Completada |
| 4 | Generador 3D y módulos compartidos | Completada |
| 5 | Seis coches y cuatro composiciones | Completada |
| 6 | Integración de fichas y documentos | Completada en local |
| 7 | Navegación, búsqueda y enlaces | Completada en local |
| 8 | Validación visual, técnica y de rendimiento | Completada en entorno local |
| 9 | Ventanas extremas y orientación exterior | Completada en local |
| 10 | Catálogo de interiores | Completada en local |
| 11 | Vistas interiores 2D y láminas | Completada en local |
| 12 | Envolvente interior y ocultación | Completada en local |
| 13 | Asientos, vestíbulos, PMR y equipos de puerta | Completada en local |
| 14 | Cabinas y armarios | Completada en local |
| 15 | Navegación interior y simplificación del visor | Completada en local |
| 16 | Validación integral | Completada en local |

## Catálogo de interiores de la fase 10

Equipos permite filtrar 17 definiciones interiores con 602 registros de montaje, incluidos los grupos de asientos y sus bancos. La dotación de ARM-ESC se resuelve por composición. En N2 hay plataforma de traspaso con cuatro coches y escalera negra con cinco. En este último caso la plataforma va en R5.

La planta interior dibuja Y positiva hacia abajo, al contrario que la exterior.

## Interiores 2D de la fase 11

En Planos 2D, con un coche individual, el selector incluye planta, ambas paredes y secciones transversales. Las 24 vistas tienen dos acabados y capas independientes. La sección de asientos es genérica. Para elegir una fila concreta se usa la planta o la pared. Las 16 páginas del segundo dossier se añaden después de las 17 exteriores, con la numeración del PDF de origen en la ficha.

Desde el salón, la apertura corresponde a la hoja derecha en UT 500 y 550 y a la izquierda en UT 600. El PNG y el PDF conservan el dibujo de origen. El catálogo incluye 84 montajes de apertura en los 14 coches.

## Envolvente 3D de la fase 12

En un coche individual, Abrir coche retira techo y paredes sin cambiar la cámara. Las tres casillas actúan por separado. Cerrar coche restaura el exterior. Vista interior retira el techo, conserva el estado de las paredes y anima el encuadre hacia el salón. Al cambiar de coche se recupera la envolvente cerrada.

La agrupación de geometrías se realiza por capa. Los equipos ocultos quedan fuera de la selección y se conserva la selección visible. Las unidades completas mantienen la geometría simplificada. El suelo y las caras interiores siguen las cotas maestras. Los revestimientos, marcos, espesores y cristales opacos son aproximados. El mobiliario y los equipos interiores detallados corresponden a las fases 13 y 14.

## Salón y puertas de viajeros de la fase 13

Cada coche individual incorpora bancos enfrentados, vestíbulos diáfanos, desbloqueos y tiradores con interfono. En los M, la señal verde con el pictograma de silla de ruedas forma parte del suelo. El modelo de cada banco usa el sentido del montaje. Las tertulias se enfocan a partir de los límites conjuntos de sus dos bancos. Los soportes, colores y detalles de los equipos son aproximados.

Cada puerta de viajeros comparte un identificador de apertura entre las caras interior y exterior de la misma hoja. El usuario confirmó que ambos pulsadores quedan enfrentados junto a la junta central. Se adopta la altura exterior de 1 750 mm sobre el carril para ambas caras y se estima una separación de 100 mm al eje de la junta. El símbolo interior original a 2 050 mm se conserva como referencia. Las unidades completas solo dibujan la cara exterior. La puerta de cabina queda fuera de esta regla.

La selección interior se conserva entre 2D y 3D. Acercarse descubre el salón o la pared correspondiente y anima la cámara. Con el techo cerrado, el pulsador de viajeros se enfoca desde el exterior.

## Cabinas y armarios de la fase 14

Ver cabina abre el techo de un M individual y encuadra la cabina con una transición. El contorno de la consola y las tres superficies superiores se toman de la planta del grupo cabinets_cab. Se distinguen IRIS/TMS y COSMOS. Las fichas compatibles se filtran por ubicación y serie desde el catálogo. La posición individual de los mandos queda pendiente de referencias.

La butaca, el tabique, la puerta de comunicación y los cuatro armarios por coche tienen montajes seleccionables. La sección de cabina aporta la altura de paso de 1 900 mm. El armario de climatización de los R conserva el chaflán de 160 mm. Los herrajes, soportes, espesores y acabados son aproximados. La dotación se consulta en la ficha del armario, sin representar su contenido interno.

## Cuadro de térmicos del armario BT

En las cabinas de los coches M de las UT 500 y 550, el armario ARM-BT-M conserva su ubicación de plano. La puerta queda en la cara hacia E1, frente al pupitre, y abre sobre la bisagra derecha vista desde el pupitre. Su cuadro reúne 49 térmicos repartidos en las tres filas fotografiadas. Se representa a media altura como aproximación. La última fila incluye las placas de CCTV y el cartel sobre MGRF.

El armario ARM-BT-N de N2 y N4 se selecciona en la planta interior o en el coche 3D. En 3D se puede abrir su puerta para ver el cuadro a media altura. La vista de detalle funciona también sin WebGL y reutiliza el dibujo frontal del térmico modular de la biblioteca. Las proporciones del cuadro, el sentido de apertura y los herrajes son aproximados. Se reserva espacio por encima y por debajo para otros equipos.

Los 33 montajes conservan referencia, rótulo, número de polos y fuente fotográfica. La búsqueda admite el código y el texto de la placa inferior. Cada térmico tiene un enlace directo en el contexto de su coche y serie. El cartel «BAJAR SI REMOLCADORA» se reproduce sobre MGRF como parte del rótulo fotografiado. Las copias WebP de las dos fotos están enlazadas desde el detalle.

El panel conserva la escala por polo al ampliar. Se desplaza por arrastre y se amplía con la rueda o un pellizco. Las placas seleccionan el térmico. La palanca se acciona al pulsar el cuerpo de un térmico que ya está seleccionado. Con el teclado, la primera activación selecciona y la siguiente acciona. El estado de la simulación se conserva en la pestaña al volver al cuadro. Los montajes admiten nombres alternativos, funciones y conexiones a otros montajes.

Un enlace directo a un térmico inicia un acercamiento desde el exterior del coche. En los M, la cámara entra de frente y se retiran temporalmente el testero delantero, el pupitre y la butaca. En los armarios con puerta lateral, la cámara entra por el costado opuesto al armario y se retira esa pared. La puerta se abre y se muestra el cuadro completo con el térmico resaltado mediante un parpadeo. Las referencias del cuadro abierto centran y resaltan el destino en la misma vista. Sin WebGL se abre el detalle 2D.

El buscador general de Planos y trenes admite el ID de montaje, la referencia impresa, el rótulo, los nombres alternativos y la descripción. Los resultados identifican la serie y el coche para distinguir referencias compartidas entre cuadros.

El armario BT de N2 y N4 de la UT 600 contiene 28 térmicos en el orden del esquema «Panel Magnetotermicos UT600 Coche N». La altura del cuadro en 3D es aproximada. El esquema original repite 74Q02. El responsable confirmó el 14/12/2026 que la posición 17 es 74Q01 (emergencia) y la 18 es 74Q02 (limpieza). Las fichas de 21Q01 y 21Q02 recogen las funciones y observaciones de sus TCU indicadas en el esquema.

El armario BT de cabina de M1 y M3 de la UT 600 reúne los 48 térmicos del panel «Magnetotérmicos 1». La ficha de 42Q01 (CESIS) recoge la referencia al interruptor de hombre muerto y la ubicación del equipo en el armario auxiliar. Las fichas de 83Q01, 83Q02 y 84Q01 enlazan los tres montajes de la anotación común. La simulación acciona cada térmico por separado.

## Simplificación del visor tras la fase 15

Planos y trenes permite seleccionar elementos en 2D y 3D y consultar su nombre y su función documentada. La función se guarda en la definición del catálogo. Los montajes conservan las notas de posición y los archivos originales siguen en sus carpetas. El acceso desde el manual abre el visor general. Las láminas y los enlaces directos siguen disponibles.

## Validación integral de la fase 16

Los alzados exteriores e interiores y el modelo 3D individual muestran las marcas bajo las ventanas próximas al fuelle. Los coches N y R aislados indican el vecino de cada extremo. En las vistas de unidad completa, la marca identifica el coche. La composición y el sentido de cada semiunidad determinan las marcas.

La suite local de Chromium comprobó 112 SVG, 33 láminas, seis modelos y cuatro composiciones. La función aparece bajo el nombre y desaparece al seleccionar un elemento sin función documentada. Los componentes que utilizan la proyección de su conjunto conservan su propio nombre y código.

Se comprobó la ficha del pupitre en modo oscuro a 320, 375, 768 y 1 366 píxeles de ancho mediante emulación. La carga inicial estimada en gzip fue de 35 255 bytes y la adicional de 3D de 182 820 bytes. Máximos de 35 044 triángulos por coche y 38 212 por unidad.

## Revisión exterior de la fase 9

Los alzados combinan los cristales de la revisión interior con las capas técnicas originales. El enlace PNG abre la revisión suministrada, que simplifica los bogies y la cubierta y omite los bajos. La geometría 3D sigue los intervalos de las nuevas cotas. Junto a cada fuelle se distinguen la ventana útil de 1 100 mm y el paño opaco de 850 mm. Mirando hacia E1, la puerta y el estribo están a la izquierda y la ventanilla a la derecha. La segunda semiunidad gira solidariamente con sus equipos.

## Comprobaciones de la fase 1

Ejecutar `python tools/verificar_planos.py` desde la raíz. Usa la biblioteca estándar de Python 3.10 o posterior. El [registro de referencia](../planos/referencia.json) conserva las huellas SHA-256 de las 132 fuentes y los datos normalizados en milímetros. El verificador compara los datos calculados con el registro sin sobrescribirlo. El registro es para pruebas y no forma parte de la carga de inicio.

- Se han contrastado los encuadres SVG, las dimensiones PNG, la escala y el origen de 32 vistas en ambos acabados. La fase 3 comprueba la estructura SVG y la fase 8 incluirá la revisión visual integral.
- Se han comprobado las posiciones de las puertas de viajeros y los centros de rueda de los dos alzados de cada coche. La proyección longitudinal derecha usa la longitud del coche menos la coordenada X. En planta se invierte Y.
- Las 26 huellas de equipos bajo bastidor y 14 de las 32 de cubierta coinciden con rectángulos de las plantas en ambos acabados. Los otros 18 registros de cubierta corresponden a carenados y la antena 80W01. Conservar sus coordenadas JSON al definir las zonas de selección. La ausencia de rectángulo coincidente no indica que falte el dibujo.
- Con una separación de 640 mm, las cuatro composiciones suman 72 120 mm para cuatro coches y 90 060 mm para cinco. La serie 550 carece de remolque.
- Las 17 copias WebP de consulta proceden del dossier A3. Se pueden regenerar con `python tools/laminas.py` usando pypdfium2 y Pillow.

## Catálogo de la fase 2

El [módulo común](../planos/catalogo.mjs) construye cuatro índices a partir de las cotas maestras y las fichas de biblioteca al abrir Planos y trenes. Se han registrado 22 fichas existentes y 54 definiciones ferroviarias, 344 montajes principales y 208 registros subordinados. Un registro puede representar un conjunto de piezas. No se asignan las fichas de cabina a posiciones sin fuente.

Las seis geometrías se reutilizan en 14 combinaciones de serie y posición. La UT 500 conserva las identidades de M1, N2, N4 y M3 al añadir R5. La composición determina el desplazamiento del coche y su giro. M3 y N4 se giran 180° en planta. Las coordenadas internas siempre se conservan en milímetros respecto a E1. Para los paneles de freno se conserva el costado derecho local. La posición de cada panel auxiliar de zapatas remite a P2 o P5.

El identificador de montaje sigue la jerarquía física. Por ejemplo, `ut600-m1-bf-m` identifica el bloque de freno y `ut600-m1-bf-m-panel-b1` identifica un componente de su panel. Las referencias de origen usadas para formar estos identificadores deben conservarse al corregir los rótulos visibles. Los elementos con cotas parciales solo incluyen los valores documentados. Un componente sin posición propia se localiza por su padre. El enlace desde una URL se implementará en la fase 7.

Ejecutar `node tests/planos.mjs` para contrastar el catálogo con el registro independiente de la fase 1. Esta comprobación también forma parte de `npm test`.

## Planos interactivos de la fase 3

[Planos y trenes](../planos.html) se abre desde el catálogo y desde el manual. La pertenencia a cada semiunidad se define por composición y se muestra en el selector y en la ficha.

| Unidad | Semiunidad 1 | Semiunidad 2 |
| --- | --- | --- |
| UT 500 de cuatro coches y UT 550 | M1, N2 | N4, M3 |
| UT 500 de cinco coches y UT 600 | M1, N2, R5 | N4, M3 |

Las 32 vistas locales de coche se cargan a demanda en línea CAD o color. La orientación del dibujo individual sigue el plano de origen, incluso para N4 y M3. La rotación se aplica al colocar el coche en la unidad completa en la fase 5.

La selección se superpone al SVG original. Los controles de capa ocultan también sus áreas de pulsación. La lista permite seleccionar por teclado. Las zonas esquemáticas de cubierta y los rectángulos interpretados como panel de freno son referencias gráficas para revisar, sin valor de cota tridimensional. Los equipos sin ubicación gráfica distinguible siguen en el catálogo de datos.

Las 17 láminas A3 se consultan mediante copias ampliables con enlaces a los planos interactivos y a la página del PDF original. La prueba de navegador compara los 64 árboles SVG con sus fuentes, comprueba las láminas sin WebGL y simula la selección táctil de R5 en ambas series.

## Generador de piezas de la fase 4

El botón «Ver pieza en 3D» aparece al seleccionar un montaje con anclaje disponible en el plano. Abre una vista aislada con giro y ampliación. El plano conserva la selección y el zoom. Three.js se carga al abrir la vista. Los paneles y elementos internos sin coordenadas suficientes siguen disponibles en los datos sin asignarles una posición ficticia.

El [generador](../planos/generador.mjs) traduce las coordenadas del plano a metros en Three.js mediante (X, Z, Y) / 1000. El grupo de cada montaje conserva su identidad y transformación. Las piezas de cubierta toman como base la parte superior de la caja y los bogies usan el nivel del carril. El barrido del semiperfil está preparado para la fase 5. Las geometrías aisladas son aproximadas y los acabados quedan pendientes de contraste fotográfico.

Las [revisiones visuales](../planos/variantes.mjs) se registran por identificador de objeto para aplicarlas a todos sus montajes compatibles, o por identificador de montaje cuando una pieza es distinta. Prevalece la revisión individual. Cada revisión indica sus referencias, estado y función de construcción local. Al recibir fotos, contrastar serie, coche, costado y dimensiones antes de extender una revisión a otros montajes. Conservar los originales 2D y sus cotas. Si una fotografía aporta una ubicación nueva, documentarla en el catálogo por separado.

Las pruebas verifican 372 montajes con anclaje, incluidos ejes y piezas repetidas entre coches. El máximo conjunto de piezas de un coche suma 22 228 triángulos en detalle y 6 036 en modo simplificado, sin incluir la carrocería completa. Se comprueba además la sustitución de geometría, liberación de recursos, giro, retorno al plano y acceso sin WebGL.

## Coches y unidades de la fase 5

En [Planos y trenes](../planos.html), las vistas 2D y 3D permiten alternar entre coche y unidad completa. Los dos alzados, la cubierta y los bajos de la unidad se componen con los SVG originales. En los alzados se utiliza el costado opuesto de N4 y M3 y en las plantas se giran ambos coches 180°. R5 sigue la orientación de M1 y N2. Los elementos y las cotas del coche aislado se expresan siempre en sus coordenadas locales.

El [montaje 3D](../planos/trenes.mjs) utiliza el perfil transversal, el alzado de cabina y los anclajes del catálogo. Las longitudes de 72 120 y 90 060 mm se miden entre extremos de caja, sin añadir los enganches desplegados. Los semifueles de 320 mm se encuentran a mitad del espacio entre coches. Los detalles de carrocería, cofres, equipos, rodadura y uniones son aproximaciones para orientación. Los salones y el interior de los paneles quedan fuera de esta fase.

El [visor 3D](../planos/escena.mjs) usa una cámara ortográfica con giro libre, vistas laterales, extremos, cubierta y bajos. Se puede aislar un coche desde el dibujo o la lista, enfocar montajes y volver a su proyección 2D cuando exista. El conjunto usa geometrías simplificadas e instancias de mallas repetidas. La prueba local cuenta un máximo de 26 972 triángulos por coche detallado y 38 020 por unidad simplificada, antes de añadir el resaltado. La revisión de rendimiento en dispositivos reales queda para la fase 8.

## Biblioteca y documentación de la fase 6

Seleccionar un coche o una pieza en 3D resalta el destino sin desplazar la cámara. «Acercarse» inicia una transición de 850 ms desde la vista actual. Se interrumpe al manipular la cámara. El nombre y el código aparecen bajo la imagen.

«Mostrar cotas» está desactivado al abrir la página. La elección se comparte entre planos interactivos 2D y trenes 3D. Las líneas de medida proceden de las cotas del catálogo. No se muestran coordenadas ni medidas geométricas en las fichas. Las láminas A3 y los documentos originales conservan sus anotaciones impresas.


## Navegación de la fase 7


La ficha permite copiar un enlace al montaje y su vista. Los enlaces a componentes sin proyección individual conservan la identidad solicitada e indican el conjunto mostrado.

## Validación de la fase 8

En Planos y trenes las transiciones de cámara y zoom están siempre activas, incluso con movimiento reducido en el sistema. El zoom dura 280 ms, los cambios de vista 3D y el regreso al encuadre general duran 650 ms. Las acciones consecutivas parten del estado visible. El arrastre sigue al puntero.

La suite local de Chromium cubre escritorio, tamaños móviles, eventos táctiles, teclado, WebGL por software y consulta 2D con WebGL desactivado. La prueba de carga en frío estimó 35 460 bytes gzip de inicio y 178 852 adicionales al abrir Trenes 3D. Se comprimen las respuestas locales para comparar con el presupuesto. No se han medido la red de producción ni dispositivos físicos.

## Datos por contrastar

Conservar la altura nominal de puerta de 1 900 mm y el contorno dibujado de 2 050 mm como magnitudes distintas. Mantener el bastidor dibujado de 3 696 mm y la referencia de 3 845 mm para la serie 500 por separado. Revisar la cantidad de areneros antes de asignar totales. Las alturas individuales de cubierta figuran como nulas cuando la fuente aporta solo la planta. Las posiciones internas de los paneles requieren referencias adicionales.

## Biblioteca disponible

El [catálogo de elementos](../catalogo.html) lee `models/elementos.json`. Cada módulo exporta `svg(ficha)` y `modelo(THREE, ficha)`. El piloto común de los pupitres de las UT 500, 550 y 600 usa ACOPLAM. como rótulo de muestra. Las dimensiones son aproximadas.

[El piloto pulsador](../catalogo.html#pulsador-cabina) comparte geometría entre MANUAL y CON-FIRMAR. La protección opcional de metacrilato gira sobre la bisagra superior y se pliega hacia el marco por abajo. La tapa cerrada impide pulsar. La luz y la posición de la tecla se controlan por separado. La geometría está estimada a partir de las fotos y la asignación por serie queda pendiente.
