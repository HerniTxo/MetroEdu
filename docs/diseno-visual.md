# Guía de diseño visual de MetroEdu

Esta guía fija los criterios que deben conservarse al modificar la interfaz, el visor o sus recursos. Las funciones disponibles y las aproximaciones del modelo se registran en el [estado del visor](visor.md).

## Planos y trenes

- Mantener una entrada clara a Planos y trenes, al Catálogo de elementos y al Manual de averías. Dentro del visor, el selector de composición y los botones de coche conservan la numeración operativa y la agrupación por semiunidad. Las láminas A3 se abren desde un control de texto en la cabecera.
- Colocar los controles comunes sobre el borde inferior del dibujo. A la izquierda van alejar, vista general y acercar. A la derecha van el cambio 2D/3D y el acercamiento a la selección. Usar iconos redondos, discretos y con nombre accesible. Dejar libre el espacio entre grupos para mover el dibujo o girar el modelo.
- Mostrar el nombre de la selección justo debajo del visor y su función cuando exista una fuente. La ficha admite referencias y acciones pertinentes. Las medidas se muestran sobre el dibujo a petición del usuario. Mantener el acceso a la selección por lista y teclado.
- En los coches N y R aislados, las marcas junto al fuelle identifican el coche vecino y apuntan hacia la unión. En una composición completa, identifican el coche que las lleva y se dibujan sin flecha. Mantener la asignación al extremo físico al invertir un coche. Dibujar las marcas sin fondo opaco en 3D.

## Interacción 2D y 3D

El botón de cambio de vista muestra en texto la vista de destino, «2D» o «3D». La X de la esquina superior derecha quita la selección y cierra el armario seleccionado si estaba abierto. El diálogo de cuadro mantiene fijos el título y el cierre. Entra con el cuadro entero encajado y permite seleccionar los térmicos sobre el dibujo.

- Un clic selecciona. El doble clic o la lupa inician el acercamiento animado. La cámara 3D es ortográfica y mantiene la escala al girar. Tras acercarse a una pieza, el zoom hacia fuera debe poder recuperar el encuadre completo. Conservar la selección entre 2D y 3D cuando el montaje tenga ambas representaciones.
- Al seleccionar un elemento interior se retira el techo, que el usuario puede volver a colocar. Durante el giro, ocultar de forma temporal los elementos que bloqueen la línea de visión hacia la selección. Restaurarlos al dejar de bloquearla y respetar los controles manuales.
- Para acercarse a un armario, usar su frente y conservar el recorrido animado. El recorrido despeja la cabina en los armarios de cabina y la pared opuesta en los de testero. El lado de la bisagra se define desde el frente del armario. Comprobar la apertura y la restauración de la vista al salir del acercamiento.
- Usar el mismo identificador de montaje en 2D, 3D y en los enlaces directos. Agrupar ruedas y ejes en la selección del bogie. La señal PMR se pinta en el suelo. Los datos constructivos pueden mantenerse en el catálogo técnico aunque su representación se integre en otra pieza.

## Elección de formatos

| Recurso | Formato de trabajo | Criterio |
| --- | --- | --- |
| Exterior navegable | JavaScript modular y Three.js | Construir con geometría paramétrica las formas que se repiten. |
| Geometría importada | GLB de glTF 2.0 | Reservar para formas complejas. Conservar pivotes, nombres y escala. |
| Paneles, esquemas e iconos | SVG con `viewBox` | Mantener la nitidez al ampliar y separar las zonas seleccionables. |
| Fotografías | WebP | Ajustar el tamaño a la vista. Cargar el detalle al solicitarlo. |
| Movimiento | Three.js en 3D, SVG y CSS en 2D | Animar cámara, posición, giro, opacidad y resaltado. |
| Catálogo y secuencias | JSON UTF-8 | Separar los datos técnicos y los pasos de navegación de la geometría. |
| Guías y originales | Markdown UTF-8 y PDF | Usar Markdown para texto enlazable y conservar el PDF original como referencia. |

Mantener la aplicación web estática con módulos ES y recursos locales. Registrar versión y licencia de cada dependencia incorporada.

## Fuentes y recursos publicados

Conservar los planos originales y sus huellas de verificación. Si hace falta corregir una representación, aplicar la modificación en el visor o generar una copia derivada con un proceso reproducible. Tratar las láminas renderizadas y las fotos comprimidas como derivados. Antes de retirar un recurso, comprobar también enlaces directos, rutas construidas desde datos y pruebas de integridad.

Las imágenes de consulta se cargan al abrir su vista. Para valorar una optimización, medir por separado el tamaño de los archivos del proyecto y la transferencia inicial de la web. Verificar los rótulos y líneas finas al ampliar antes de sustituir un formato.

## Cómo construir una vista

1. Identificar el montaje y las fuentes disponibles. Señalar qué dimensiones y posiciones son aproximadas. Mantener la misma escala relativa entre coches.
2. Modelar una vez cada pieza repetida. Compartir geometrías y materiales entre instancias. Configurar tamaño, ubicación, orientación y referencia por montaje. Para nuevas escenas 3D usar metros, eje Y vertical y eje X longitudinal. Situar el pivote de las piezas móviles en su eje de giro.
3. En 2D, componer el panel con módulos SVG reutilizables. Agrupar cada pieza bajo una zona identificable. Separar dibujo, área de pulsación y contorno de selección para facilitar el manejo de piezas pequeñas. Usar coordenadas del dibujo, independientes del tamaño de pantalla.
4. Vincular las zonas 2D y los objetos 3D al mismo montaje del [catálogo](catalogo-tecnico.md). Obtener el encuadre a partir de sus límites, la orientación de observación y el espacio disponible. Conservar el acceso por lista y teclado.
5. Preparar el esquema 2D por separado cuando mejore la lectura. Al pasar del exterior al detalle, mantener la selección y ofrecer el regreso al encuadre anterior.

## Presentación y movimiento

Usar el tema claro por defecto y ofrecer el modo oscuro al pie de página. Recordar la elección en el navegador. Usar metal de color uniforme e iluminación sencilla. Reservar las texturas para detalles que ayuden a identificar el equipo. Mantener las marcas y colores documentados. Destacar la selección en turquesa y acompañar los estados con texto o símbolos. Distinguir las simulaciones de las indicaciones reales.

Priorizar el dibujo. En escritorio, colocar la ficha junto al visor. En móvil, situarla debajo o en un panel plegable. Admitir ratón, teclado y gestos táctiles.

Las secuencias futuras indicarán acción, destino y duración. Como valores iniciales, usar 850 ms para el acercamiento, 500 ms para una apertura documentada, 300 ms para pasar a 2D, 450 ms para enfocar y 200 ms para resaltar. Saltar los pasos que no correspondan al equipo. Cancelar la secuencia al intervenir el usuario. Mantener activas las animaciones con cualquier ajuste de movimiento del sistema. Consultar una pieza debe conservar su estado.

## Rendimiento y revisión

Cargar los gráficos cuando se abra su vista. Mantener los manuales y esquemas 2D independientes de Three.js. Dibujar solo al cambiar la escena, la cámara o el tamaño. Al abandonar la vista, cancelar animaciones y liberar eventos, observadores y recursos gráficos que ya no se compartan.

Objetivos iniciales para transferencias comprimidas con caché fría. Son presupuestos de diseño pendientes de medición en cada entrega.

| Recurso | Objetivo |
| --- | ---: |
| Inicio de la aplicación | 150 KB |
| Motor 3D adicional | 300 KB |
| Coche paramétrico | 100 KB |
| Panel SVG habitual | 50 KB |
| Fotografía | 200 KB |
| GLB excepcional | 1 MB |

Tomar 50 000 triángulos visibles por coche como referencia inicial. Revisar la transferencia en el navegador y la geometría visible en el renderizador. Comprobar la legibilidad, el giro, el retorno y la selección en ordenador y móvil.
