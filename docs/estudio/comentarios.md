# Comentarios y revisiones

Un archivo UUID.json por comentario. GET /notas devuelve la colección. POST /notas recibe un registro completo JSON de hasta 10 MB desde el mismo origen. La revisión inicial es 0. Cada escritura comprobada incrementa revision y reemplaza el archivo de forma atómica. Un conflicto devuelve 409. Usa un único proceso por carpeta.

- id, fecha, revision, estado y texto identifican la petición. Estados válidos: Pendiente, En curso, Aplicado y Aprobado.
- objeto y nombre identifican la pieza. modo registra 2D, 3D, Coche o Prueba. parte es una ruta de índices en el árbol actual. componente incluye el nombre disponible. La ruta puede variar al reorganizar la geometría.
- vista incluye yaw y pitch en radianes, zoom, desplazamiento relativo x/y, time en porcentaje y visibilidad. ventana indica el tamaño en píxeles. marca contiene x/y desde arriba a la izquierda y w/h opcionales, normalizados. impacto guarda la intersección local y mundial si existe. Los trenes usan metros en escena. La biblioteca emplea escalas propias.
- captura y foto son URL de datos JPEG. La foto se reduce a 1920 px de lado máximo. Prueba admite notas de texto y referencia. La comparación usa la captura frente al modelo actual. Con cambios de proporción de pantalla o jerarquía, prevalece la captura original para localizar la indicación.

La bandeja incluye todo lo pendiente de aprobación. Al reabrir una revisión, añade una nota con las indicaciones nuevas.

## Formato 2 del Estudio

Las nuevas notas incluyen formato 2. revision sigue siendo el contador de escrituras. Abrir o comparar una nota no reescribe su archivo. El cambio de estado conserva los demás campos. Mantener los originales y comprobar las referencias antes de modificar un modelo.

- rutaParte y filtros.solo, filtros.hidden y filtros.ghost se resuelven al construir la escena en reposo mediante [referencias](../../estudio/referencias.mjs). Se conservan parte y los filtros numéricos de vista para compatibilidad. La prioridad es el componente declarado, seguido del nombre y de la firma de transformación local para primitivas anónimas. Esta última puede cambiar al editar el modelo.
- En Coche el impacto conserva montaje y rutaParte de la instancia. Si esa pareja desaparece, la referencia queda pendiente. Los filtros identifican los lotes por sus miembros ordenados y aceptan también las firmas originales de formato 2. La selección y los filtros visuales del árbol actúan sobre el lote. Para revisar una sola pieza, abrirla aislada. Evitar usar el índice de una instancia como referencia persistente.
- vista.accion vale pulsar o abrir en puertas. apertura y pulsacion son porcentajes independientes. time conserva el avance de la pista activa. Una nota de puerta anterior sin accion recupera time como pulsación. cara mantiene la orientación elegida.
- Las notas sin ruta se recuperan por índice si existe y la etiqueta disponible es compatible. Los filtros antiguos solo tienen índices. No se puede garantizar la identidad de dos primitivas antiguas iguales tras reordenarlas. Las rutas ausentes o ambiguas desactivan los filtros y avisan de la reasignación. Revisar la captura, la referencia y el texto. No trasladar una nota a otro componente por aproximación.

## Compatibilidad con notas antiguas

Al recuperar una referencia 2D de Biblioteca o Trenes se muestra la pieza 3D con un aviso. Consultar la marca en la captura original. Las coordenadas de pantalla antiguas no se reproyectan sobre la nueva geometría. Conservar modo y captura al revisar el historial.
