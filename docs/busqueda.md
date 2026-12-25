# Búsqueda global

[Buscar](../buscar.html) funciona directamente en GitHub Pages. Se puede compartir la consulta mediante `q`, `tipo`, `serie` y `coche`. Por ejemplo, [74Q02 en N2](../buscar.html?q=74Q02&serie=600&coche=N2). Limpiar vuelve a todas las secciones. El índice del manual y los buscadores de Averías conservan sus propios filtros.

## Fuentes e índice

[Datos de búsqueda](../datos/busqueda.mjs) genera el índice en memoria al abrir la página, mediante `leerContenido` y `crearCatalogo`. No hace falta regenerar un fichero ni cargar Three.js, imágenes o PDF. El inventario actual reúne 1.450 entradas antes de agrupar.

| Origen | Cantidad | Destino |
| --- | ---: | --- |
| Catálogo 3D | 89 | Ficha 3D / modo Prueba |
| Manual | 27 | Capítulo y coincidencia textual si la hay |
| Trenes | 1.294 | Composición, coche o selección 3D (4 unidades, 14 coches y 1.276 montajes) |
| Documentación | 40 | Ancla o número de lámina (7 originales y 33 láminas) |

Las búsquedas recorren los textos ya normalizados. La interfaz crea 20 grupos por lote y añade los enlaces de un grupo al desplegarlo. Un mismo objeto puede tener numerosos montajes. Los térmicos se agrupan por código y detalle para distinguir referencias repetidas con funciones diferentes. No deducir una relación técnica por coincidencia de palabras. El filtro por coche exige una instalación o coche explícito. El de serie exige que el registro declare esa serie. Una combinación sin datos devuelve una lista vacía.

## Orden

1. Normalizar mayúsculas, diacríticos y separadores. Comparar primero identificador exacto, después código o alias exactos, título completo, palabras del título, prefijo de código y texto general.
2. En un mismo nivel, reconocer la intención de consulta de manual o avería, luego el contexto de serie y coche y por último la prioridad editorial. Los pesos `1000`, `100`, `10` y `1` mantienen ese orden. Un término de intención puede omitirse al comparar un capítulo.
3. Los niveles numéricos de prioridad son crítica `4`, alta `3`, normal `2` y secundaria `1`. Las guías de averías reciben `3`, los anexos y objetos `2` y los originales `1`. El campo `prioridad` puede variar por capítulo, ficha, montaje u objeto. El nivel `4` queda reservado a asignaciones editoriales expresas. No representa una clasificación de seguridad.
4. Cada grupo toma la mejor coincidencia de sus instalaciones. Desempatar por ID estable. El fragmento de un capítulo procede del texto existente. La URL `resaltar` indica al lector qué término marcar.

## Continuidad

Al incorporar un tipo nuevo, añadir su origen, ID estable, etiquetas, filtros y destino a `crearIndice`. Actualizar los recuentos en `tests/busqueda.mjs` cuando cambie el inventario. La función `buscar` es independiente del DOM. El coste actual es lineal por consulta. Medir antes de introducir un índice persistente y vincularlo a la versión de sus datos si se incorpora a la instalación local.

Con el servidor activo ejecutar `node tests/busqueda.mjs` y `node tests/busqueda-web.cjs`. Cubren ID, códigos separados, alias, acentos, términos parciales, prioridad, ausencia de coincidencias, pantallas estrechas, vuelta a grupos abiertos, foco, cámara y salto al lector. Ambas forman parte de `npm.cmd test`.
