# Arquitectura de MetroEdu

Este documento recoge las decisiones técnicas vigentes de MetroEdu.

## Datos y propiedad de los objetos

El Aula pública (Trenes, Averías, Simulador IRIS-TIM, Catálogo 3D, Manual, Buscar, Documentación y Revisiones) consume los mismos constructores y datos locales. Las fotografías de trabajo (`Fotos/`) y las fuentes privadas quedan fuera de la aplicación instalable.

| Entidad | Identidad y responsabilidad |
| --- | --- |
| Objeto | ID estable, constructor local, materiales, acciones, encuadres y series. La publicación y la reutilización son decisiones independientes del usuario. |
| Componente | Ruta semántica dentro del objeto (`userData.componente`). Puede seleccionarse y animarse. Un pulsador integrado pertenece a la puerta. |
| Montaje | ID de instalación, serie, coche, orientación, anclaje y variante. Cada montaje conserva su estado visual individual. |
| Vista | Identificador del encuadre, giro local, inclinación, centro relativo y zoom. El montaje transforma estas coordenadas al coche. |
| Acción | ID local, componentes implicados, estado inicial y final, duración y transición interrumpible. Una pieza admite varias acciones. |
| Referencia | Destino por ID de objeto o montaje y, cuando proceda, componente, vista y acción. Conservar fuente, edición y ubicación de lectura. |

Mantener los identificadores estables y proteger los originales. Evitar cualquier diagnóstico o contenido técnico inventado.

## Acceso a datos

[El proveedor estático](../datos/contenidos.mjs) resuelve rutas relativas a su módulo para funcionar bajo un subdirectorio de GitHub Pages. `leerContenido` recibe un tipo y opciones de versión, caché y cancelación. Devuelve una promesa con datos nuevos y valida la estructura básica. La biblioteca entrega el array de fichas, trenes entrega la geometría maestra y manual el documento con capítulos, edición e índice. `crearCatalogo` transforma datos de trenes y biblioteca en mapas de objetos, coches, unidades y montajes.

[Interiores](../datos/interiores.mjs) y [encuadres](../datos/encuadres.mjs) cargan una vez por módulo mediante el proveedor antes de ejecutar los constructores síncronos. Node lee las URL `file` locales en las pruebas y el navegador utiliza `fetch`. [El registro local](../datos/modelos.mjs) resuelve los archivos admitidos en el catálogo y en las escenas. [Revisiones](../datos/revisiones.mjs) centraliza los pendientes compartidos entre `revisiones.html` y la pestaña Pendientes de `averias.html`. Ver [motor 3D](motor-3d.md) para el ciclo de vida de los recursos. Los módulos ejecutables se distribuyen con la aplicación. Validar enlaces e integridad antes de activar una edición.

## Renderizado y gestos

WebGL 2 para los objetos físicos. Una geometría por objeto y cámaras ortográficas para frontales, plantas, alzados, cabina y detalles. Reservar SVG dentro del modelo para escalas, rotulación y marcas. Cada instrumento tiene construcción propia. Conservar ilustraciones explicativas del manual. Mantener disponibles los textos, la búsqueda y la documentación si falla WebGL.

Compartir una URL de Three.js y, dentro de cada documento, una sesión gráfica con iluminación y materiales comunes. Cargar el motor al entrar en vistas 3D y preparar solo el contenido necesario. Renderizar bajo demanda al cambiar estado, cámara o tamaño, deteniendo los bucles cuando terminan las animaciones finitas. Liberar observadores, eventos, texturas, materiales y lotes `InstancedMesh` cuando se retire el último consumidor. Usar geometría completa o simplificada según la vista y reutilizar mallas repetidas preservando la identidad por instancia.

En vistas libres, arrastre para giro, rueda o pellizco para zoom, dos dedos para desplazar y girar, Mayús y arrastre para desplazar. Evitar el salto al levantar un dedo. Distinguir pulsación y arrastre. El doble toque acerca a la selección o recupera el encuadre según contexto. Mantener teclado, nombres accesibles, foco visible y animaciones activas. Al cambiar una acción, partir del estado visible.

Las puertas Faiveley 500–550 e IFE 600 tienen encuadres interior y exterior compartidos por familia. Comprobar ambos costados, coches invertidos y vista interior con paredes visibles. Los cuadros BT admiten selección, zoom y desplazamiento frontal. Bloquear giro, perspectiva y cambios de estado de los térmicos instalados en la vista del tren. El térmico aislado de biblioteca mantiene su acción.

## Navegación, lectura y búsqueda

Entrada directa a Trenes (`planos.html`). Cabecera común (`navegacion.mjs`) con enlaces a las 8 secciones: Trenes, Averías, Simulador IRIS-TIM, Catálogo, Manual de averías, Buscar, Documentación y Revisiones. Conservar `catalogo/#id/Prueba`, `catalogo.html#id` y `planos.html?elemento=…&vista=…&unidad=…`. Si falta geometría propia, enfocar el conjunto identificado y conservar el ID solicitado. Volver recupera búsqueda, capítulo, posición y foco. Reservar Documentación para archivos originales, PDF, láminas y fotografías de referencia. Mantener las imágenes integradas en el contenido explicativo.

La búsqueda global agrupa por entidad, muestra instalaciones desplegables y filtra por serie y coche. Normalizar mayúsculas, tildes y separadores de códigos. Dar precedencia a un ID exacto. Para el resto comparar coincidencia textual, intención, contexto y prioridad editorial (crítica 4, alta 3, normal 2 por defecto y secundaria 1). Desempatar por ID estable. Las relaciones técnicas requieren fuentes verificadas.

## Instalación y publicación

PWA con aplicación, Three.js, modelos, índice, manuales, figuras de Averías e ilustraciones explicativas disponibles localmente. Descargar originales pesados bajo demanda. Generar un manifiesto de rutas, tamaños, huellas y dependencias de cada edición (`tools/edicion.mjs`). Actualizar solo cambios, comprobar integridad en una caché provisional y activar la edición completa. Conservar la edición anterior ante cortes o falta de espacio. Comprobar versión al iniciar, reconectar, volver al primer plano, periódicamente y desde Actualizar. Respetar la lectura y mostrar la disponibilidad real. Probar instalación limpia, actualización interrumpida y arranque sin red bajo el subdirectorio `/MetroEdu/`.
