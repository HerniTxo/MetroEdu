# Estado de AULA

## Estado actual

El inicio abre el [catálogo de elementos](../catalogo.html). Se mantienen las 22 fichas, sus enlaces directos y sus vistas 2D y 3D. El [manual de averías](../manual/) conserva sus 27 capítulos, filtros, búsqueda e imágenes. Hay enlaces en ambos sentidos. Se han retirado el cuadro eléctrico y los visores ferroviarios antiguos.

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

El [generador](../planos/generador.mjs) traduce las coordenadas del plano a metros en Three.js mediante (X, Z, −Y) / 1000. El grupo de cada montaje conserva su identidad y transformación. Las piezas de cubierta toman como base la parte superior de la caja y los bogies usan el nivel del carril. El barrido del semiperfil está preparado para la fase 5. Las geometrías aisladas son aproximadas y los acabados quedan pendientes de contraste fotográfico.

Las [revisiones visuales](../planos/variantes.mjs) se registran por identificador de objeto para aplicarlas a todos sus montajes compatibles, o por identificador de montaje cuando una pieza es distinta. Prevalece la revisión individual. Cada revisión indica sus referencias, estado y función de construcción local. Al recibir fotos, contrastar serie, coche, costado y dimensiones antes de extender una revisión a otros montajes. Conservar los originales 2D y sus cotas. Si una fotografía aporta una ubicación nueva, documentarla en el catálogo por separado.

Las pruebas verifican 372 montajes con anclaje, incluidos ejes y piezas repetidas entre coches. El máximo conjunto de piezas de un coche suma 22 228 triángulos en detalle y 6 036 en modo simplificado, sin incluir la carrocería completa. Se comprueba además la sustitución de geometría, liberación de recursos, giro, retorno al plano y acceso sin WebGL.

## Coches y unidades de la fase 5

En [Planos y trenes](../planos.html), las vistas 2D y 3D permiten alternar entre coche y unidad completa. Los dos alzados, la cubierta y los bajos de la unidad se componen con los SVG originales. En los alzados se utiliza el costado opuesto de N4 y M3 y en las plantas se giran ambos coches 180°. R5 sigue la orientación de M1 y N2. Los elementos y las cotas del coche aislado se expresan siempre en sus coordenadas locales.

El [montaje 3D](../planos/trenes.mjs) utiliza el perfil transversal, el alzado de cabina y los anclajes del catálogo. Las longitudes de 72 120 y 90 060 mm se miden entre extremos de caja, sin añadir los enganches desplegados. Los semifueles de 320 mm se encuentran a mitad del espacio entre coches. Los detalles de carrocería, cofres, equipos, rodadura y uniones son aproximaciones para orientación. Los salones y el interior de los paneles quedan fuera de esta fase.

El [visor 3D](../planos/escena.mjs) usa una cámara ortográfica con giro libre, vistas laterales, extremos, cubierta y bajos. Se puede aislar un coche desde el dibujo o la lista, enfocar montajes y volver a su proyección 2D cuando exista. El conjunto usa geometrías simplificadas e instancias de mallas repetidas. La prueba local cuenta un máximo de 26 972 triángulos por coche detallado y 38 020 por unidad simplificada, antes de añadir el resaltado. La revisión de rendimiento en dispositivos reales queda para la fase 8.

## Biblioteca y documentación de la fase 6

Seleccionar un coche o una pieza en 3D resalta el destino sin desplazar la cámara. «Acercarse» inicia una transición de 850 ms desde la vista actual. Se interrumpe al manipular la cámara. El nombre y el código aparecen bajo la imagen.

«Mostrar cotas» está desactivado al abrir la página. La elección se comparte entre planos interactivos 2D y trenes 3D. Las líneas de medida proceden de las cotas del catálogo. No se muestran coordenadas ni medidas geométricas en las fichas. Las láminas A3 y los documentos originales conservan sus anotaciones impresas.

La [biblioteca común](../planos.html#biblioteca) filtra por serie, coche y zona. Mantiene los enlaces a las 22 fichas originales y permite localizar montajes de 54 definiciones ferroviarias. Cuando falta una proyección independiente, la interfaz indica qué conjunto o referencia se muestra. La [documentación](../planos.html#documentacion) presenta los seis apartados del Markdown aportado y conserva los enlaces a los originales. Las fichas de cabina sin montaje documentado permanecen disponibles mediante el catálogo.

## Navegación de la fase 7

El buscador de Planos y trenes reúne coches, montajes, fichas del catálogo y apartados de la guía técnica. Combina palabras sin distinguir mayúsculas ni tildes. Las funciones se buscan en las descripciones y en las líneas documentales vinculadas por referencia y apartado. La búsqueda desde el manual traslada el texto al visor sin atribuir relaciones de diagnóstico.

La ficha permite copiar un enlace al montaje y su vista. El botón «Volver a la lectura» recupera el punto de origen al navegar desde la guía por la biblioteca. Los enlaces a componentes sin proyección individual conservan la identidad solicitada e indican el conjunto mostrado.

## Validación de la fase 8

En Planos y trenes las transiciones de cámara y zoom están siempre activas, incluso con movimiento reducido en el sistema. El zoom dura 280 ms, los cambios de vista 3D y el regreso al encuadre general duran 650 ms. Las acciones consecutivas parten del estado visible. El arrastre sigue al puntero.

La suite local de Chromium cubre escritorio, tamaños móviles, eventos táctiles, teclado, WebGL por software y consulta 2D con WebGL desactivado. La prueba de carga en frío estimó 35 460 bytes gzip de inicio y 178 852 adicionales al abrir Trenes 3D. Se comprimen las respuestas locales para comparar con el presupuesto. No se han medido la red de producción ni dispositivos físicos.

## Datos por contrastar

Conservar la altura nominal de puerta de 1 900 mm y el contorno dibujado de 2 050 mm como magnitudes distintas. Mantener el bastidor dibujado de 3 696 mm y la referencia de 3 845 mm para la serie 500 por separado. Revisar la cantidad de areneros antes de asignar totales. Las alturas individuales de cubierta figuran como nulas cuando la fuente aporta solo la planta. Las posiciones internas de los paneles requieren referencias adicionales.

## Biblioteca disponible

El [catálogo de elementos](../catalogo.html) lee `models/elementos.json`. Cada módulo exporta `svg(ficha)` y `modelo(THREE, ficha)`. El piloto común de los pupitres de las UT 500, 550 y 600 usa ACOPLAM. como rótulo de muestra. Las dimensiones son aproximadas.

[El piloto pulsador](../catalogo.html#pulsador-cabina) comparte geometría entre MANUAL y CON-FIRMAR. La protección opcional de metacrilato gira sobre la bisagra superior y se pliega hacia el marco por abajo. La tapa cerrada impide pulsar. La luz y la posición de la tecla se controlan por separado. La geometría está estimada a partir de las fotos y la asignación por serie queda pendiente.
