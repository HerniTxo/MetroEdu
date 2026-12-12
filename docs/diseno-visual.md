# Guía de diseño visual de MetroEdu · v1

Estas decisiones orientan los próximos desarrollos. El [estado del visor](visor.md) indica qué se puede probar hoy.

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

## Cómo construir una vista

1. Identificar el montaje y las fuentes disponibles. Señalar qué dimensiones y posiciones son aproximadas. Mantener la misma escala relativa entre coches.
2. Modelar una vez cada pieza repetida. Compartir geometrías y materiales entre instancias. Configurar tamaño, ubicación, orientación y referencia por montaje. Para nuevas escenas 3D usar metros, eje Y vertical y eje X longitudinal. Situar el pivote de las piezas móviles en su eje de giro.
3. En 2D, componer el panel con módulos SVG reutilizables. Agrupar cada pieza bajo una zona identificable. Separar dibujo, área de pulsación y contorno de selección para facilitar el manejo de piezas pequeñas. Usar coordenadas del dibujo, independientes del tamaño de pantalla.
4. Vincular las zonas 2D y los objetos 3D al mismo montaje del [catálogo](catalogo-tecnico.md). Obtener el encuadre a partir de sus límites, la orientación de observación y el espacio disponible. Conservar el acceso por lista y teclado.
5. Preparar el esquema 2D por separado cuando mejore la lectura. Al pasar del exterior al detalle, mantener la selección y ofrecer el regreso al encuadre anterior.

## Presentación y movimiento

Usar el tema claro por defecto y ofrecer el modo oscuro al pie de página. Recordar la elección en el navegador. Usar metal de color uniforme e iluminación sencilla. Reservar las texturas para detalles que ayuden a identificar el equipo. Mantener las marcas y colores documentados. Destacar la selección en turquesa y acompañar los estados con texto o símbolos. Distinguir las simulaciones de las indicaciones reales.

Priorizar el dibujo. En escritorio, colocar la ficha junto al visor. En móvil, situarla debajo o en un panel plegable. Admitir ratón, teclado y gestos táctiles.

Las secuencias futuras indicarán acción, destino y duración. Como valores iniciales, usar 850 ms para el acercamiento, 500 ms para una apertura documentada, 300 ms para pasar a 2D, 450 ms para enfocar y 200 ms para resaltar. Saltar los pasos que no correspondan al equipo. Cancelar la secuencia al intervenir el usuario. Con movimiento reducido, presentar directamente el destino. Consultar una pieza debe conservar su estado.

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
