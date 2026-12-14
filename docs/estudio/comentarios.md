# Comentarios y revisiones

Un archivo UUID.json por comentario. GET /notas devuelve la colección. POST /notas recibe un registro completo JSON de hasta 10 MB desde el mismo origen. La revisión inicial es 0. Cada escritura comprobada incrementa revision y reemplaza el archivo de forma atómica. Un conflicto devuelve 409. Usa un único proceso por carpeta.

- id, fecha, revision, estado y texto identifican la petición. Estados válidos: Pendiente, En curso, Aplicado y Aprobado.
- objeto y nombre identifican la pieza. modo registra 2D, 3D, Coche o Prueba. parte es una ruta de índices en el árbol actual. componente incluye el nombre disponible. La ruta puede variar al reorganizar la geometría.
- vista incluye yaw y pitch en radianes, zoom, desplazamiento relativo x/y, time en porcentaje y visibilidad. ventana indica el tamaño en píxeles. marca contiene x/y desde arriba a la izquierda y w/h opcionales, normalizados. impacto guarda la intersección local y mundial si existe. Los trenes usan metros en escena. La biblioteca emplea escalas propias.
- captura y foto son URL de datos JPEG. La foto se reduce a 1920 px de lado máximo. Prueba admite notas de texto y referencia. La comparación usa la captura frente al modelo actual. Con cambios de proporción de pantalla o jerarquía, prevalece la captura original para localizar la indicación.

La bandeja incluye todo lo pendiente de aprobación. Al reabrir una revisión, añade una nota con las indicaciones nuevas.

En puertas aisladas 3D, rutaParte identifica la selección y tiene prioridad sobre parte, la ruta numérica histórica. impacto.rutaParte identifica la superficie alcanzada cuando existe. Si la ruta seleccionada ha desaparecido, se avisa de la reasignación y se muestra el conjunto sin filtros. Las notas antiguas mantienen su selección numérica. Los filtros hidden, ghost y solo siguen usando índices.
