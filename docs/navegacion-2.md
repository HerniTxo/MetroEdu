# Navegación y originales

[Entrada](../entrada.mjs) abre Trenes y conserva el acceso a `catalogo/` desde `catalogo.html`. [Barra de versión](../barra-version.mjs) monta [la navegación](../navegacion.mjs) con las 8 secciones del menú: Trenes (`planos.html`), Averías (`averias.html`), Simulador IRIS-TIM (`iris-tim.html`), Catálogo (`catalogo/`), Manual de averías (`manual/`), Buscar (`buscar.html`), Documentación (`documentacion.html`) y Revisiones (`revisiones.html`). Los enlaces son relativos para admitir publicación en una subcarpeta (`/MetroEdu/`). Mantener el ID de la página activa mediante `aria-current`. Registrar las secciones nuevas en `destinos` y cargar estilos, tema y barra de versión también en ellas.

## Historial de navegación

Usar `memoria` para guardar contexto en `history.state.regreso` antes de salir por un enlace y en `pagehide`. Guardar solo valores serializables. `regreso` distingue el retorno por historial de una apertura directa. `situar` restaura el foco sin desplazar el documento y después la posición vertical. Si el navegador conserva la página completa, mantiene su estado vivo. Los recorridos entre documentos HTML pueden crear de nuevo el contexto WebGL. La reutilización de una sesión gráfica está garantizada dentro del mismo documento.

- **Trenes** (`planos.html`) reconstruye composición, coche, selección, filtros locales, paredes, lista y vista. `guardarVista` y `restaurarVista` en `planos/escena.mjs` conservan orientación, límites, escala, desplazamiento y zoom. Los diálogos y animaciones en curso son transitorios.
- **Averías** (`averias.html`) guarda el estado de pestaña, serie, modo, paso guiado, filtros y profundidad de modal en `history.state`, permitiendo volver atrás desde submodales (`modalDepth = 2`) sin cerrar el modal padre.
- **Catálogo** (`catalogo/`) conserva la pieza, el modo y la composición en el hash de la URL (`#id/Modo` o `#id/Modo/composicion`).
- **Manual** (`manual/`) guarda capítulo, serie, consulta, apertura y desplazamiento del índice. Al entrar desde un resultado textual usa `resaltar` para mostrar la coincidencia dentro del capítulo. El contenido original y las sustituciones de imágenes locales se conservan.
- **[Buscar](busqueda.md)** deja los filtros en la URL y los grupos abiertos y el número de resultados visibles en el historial.
- **Revisiones** (`revisiones.html`) comparte [datos/revisiones.mjs](../datos/revisiones.mjs) con la pestaña Pendientes de Averías y permite filtrar por ámbito (`Todos`, `Aula y 3D`, `Averías`).

## Documentación

[Documentación](../documentacion.html) reúne cinco PDF, dos imágenes de referencia y 33 láminas. [Inventario](../datos/documentos.mjs) comparte títulos y destinos con Buscar. No incorporar fotos privadas. Mantener las ilustraciones explicativas dentro del manual. Los enlaces de descarga abren archivos bajo demanda.

El parámetro `lamina` admite 1 a 17 para exteriores y 18 a 33 para interiores. El segundo PDF empieza en la página 1. El visor mantiene zoom y desplazamiento táctil. Los enlaces al tren resuelven el primer coche del tipo y la primera serie de la lámina compartida. Las cámaras especiales `interior`, `pared-izquierdo` y `pared-derecho` se resuelven en `planos/visor.mjs`. Las entradas normales conservan los nombres descritos en [Trenes](trenes-3d.md).

Antes de publicar, subir `?v=` en todas las páginas versionadas indicadas en `AGENTS.md`. Comprobar `npm.cmd test` con el servidor en ejecución. `tests/planos-web.cjs` visita todas las láminas sin WebGL y prueba el salto al tren en móvil emulado. `tests/inicio.cjs`, `tests/navegacion.cjs` y `tests/busqueda-web.cjs` comprueban entradas y regresos.
