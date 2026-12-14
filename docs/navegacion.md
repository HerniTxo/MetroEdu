# Enlaces entre documentación y visor

Ver [navegación e historial de MetroEdu 2.0](navegacion-2.md) y [búsqueda global](busqueda.md).

## Identidad y enlaces

Cada montaje tendrá un identificador estable y único. Conservarlo al cambiar la representación, la referencia visible o el nombre del archivo. Distinguir la definición reutilizable de una pieza de cada instalación concreta. El identificador de una zona SVG o la posición en una lista solo tiene sentido dentro de su vista.

| Destino | Convención |
| --- | --- |
| Vista existente | Conservar `catalogo.html#<id-ficha>` para la biblioteca. |
| Montaje o componente | Usar `?elemento=<id-estable>` como enlace permanente. |
| Representación concreta | Usar `&camara=arriba` o la cámara correspondiente. `vista=2d` es un alias histórico. |
| Texto de origen | Conservar el documento, el ancla del apartado y la posición de lectura en el historial. |

Trenes admite enlaces como [BF-M en el coche M1 de la UT 600](../planos.html?elemento=ut600-m1-bf-m&vista=3d). El parámetro opcional `unidad=ut500-5` distingue la composición de cinco coches en la serie 500. La selección se carga sin mover la cámara. «Acercarse» inicia la transición. vista=2d se traduce a una cámara del modelo. Si falta WebGL se conserva la información textual. Un identificador desconocido muestra un aviso y abre la vista general.

Al abrir un enlace directo en 3D, la página centra el lienzo y sus mandos en la ventana una vez cargada la escena. El lienzo se ajusta a la altura disponible en pantallas bajas. Los enlaces a térmicos muestran el recorrido del armario antes de abrir el cuadro.

## Flujo previsto

1. Resolver el identificador desde una guía, una ficha, la búsqueda o el propio dibujo. Consultar las relaciones de ubicación para localizar el coche, el armario o zona exterior y el panel.
2. Si se solicita una vista, cargarla directamente. En el recorrido guiado, mostrar el coche, enfocar el equipo, representar su apertura si procede, mostrar el panel completo y resaltar la pieza. Permitir saltar el recorrido.
3. Mantener sincronizadas la selección del dibujo, la lista y la ficha. Ofrecer enlaces a los apartados documentales de origen. Al volver, restaurar la lectura y el foco. Evitar entradas de historial por cada fotograma o paso interno.
4. Si falta WebGL, mantener la búsqueda y el contenido textual. Si falta la representación, mostrar la ficha y las vistas disponibles. Ante un identificador desconocido, indicar el problema y ofrecer la búsqueda. Evitar redirigir a otro equipo por similitud.

## Contrato de integración

El catálogo resolverá identidades y relaciones. Cada visor se encargará de cargar, seleccionar, enfocar y liberar sus recursos. La navegación decidirá qué visor abrir y qué pasos ejecutar. Una selección o un enlace nunca accionará un mando.

Registrar las fuentes y el estado de verificación de cada relación técnica. Esperar al contenido aportado o validado antes de redactar guías o asociar fallos con elementos.

Al incorporar contenidos, comprobar identificadores duplicados, destinos y anclas inexistentes, enlaces en ambos sentidos, acceso directo tras recargar, retorno al texto y funcionamiento con movimiento reducido y sin WebGL.
