# Manuales interactivos · fase 10

## Uso

El lector conserva [el documento importado](../manual/guia.json), el índice, las tablas, las ilustraciones y las sustituciones locales en IndexedDB. Los enlaces de consulta se sitúan a continuación del bloque original. Un enlace a un montaje indica su coche y abre la selección del tren. Un enlace de Biblioteca abre el modelo aislado. Atrás recupera el capítulo, la búsqueda, la posición de lectura y el foco. La navegación también funciona con teclado y en la [copia local](instalacion.md).

## Fuentes y reglas de edición

[Referencias](../manual/referencias.json) es una capa editorial separada. Su edicion debe coincidir con edition de la guía. Cada referencia se identifica por capitulo, pagina original (source) y texto literal dentro de un único bloque. [Resolución](../manual/referencias.mjs) omite referencias de otra edición. Si falta el fichero, se conserva la lectura. No crear vínculos automáticamente por similitud o por una búsqueda global.

- objeto remite al ID de ficha del Estudio. vista admite frontal y componente admite la ruta semántica userData.componente. El visor utiliza sus límites si existe la geometría y conserva el encuadre del objeto si falta el componente.
- montajes contiene IDs completos y verificables. El texto y el contexto del capítulo deben respaldar la serie y los coches. Cada montaje identifica por sí mismo la pieza o el componente instalado. La vista opcional usa una cámara de Trenes.
- Para cambiar de edición revisar capítulo, página, cita y destinos antes de actualizar edicion. Para soportar tablas o ilustraciones como origen, ampliar el localizador y sus pruebas primero. Mantener el contenido técnico original y las notas locales.

## Cobertura comprobada

Hay ocho referencias de origen. En la guía 500–550, página 9, y la de 600, página 42, se enlaza el velocímetro. En UT 600 se enlazan 14Q01 (p. 39), 42Q01 (p. 42), 60Q01 (p. 49) y los tres códigos de IKUSI de las cabinas (p. 52). Las posiciones se verifican en el catálogo. No se asigna el voltímetro de línea a una mención del voltímetro de batería. El código 06Q08 del capítulo 600-5 queda en el texto sin destino mientras esté pendiente revisar los códigos con cero inicial. El catálogo lo registra como 6Q08. Las previsualizaciones incrustadas y el reproductor de animaciones siguen fuera de esta entrega.

## Pruebas

Ejecutar node tests/referencias.mjs para validar la edición, la unicidad de cada origen y los códigos y series de destino. npm.cmd run test:offline prueba el recorrido lector → 42Q01 de M1 → lector → velocímetro sin red. Regenerar la edición instalable al modificar el manual o sus enlaces.
