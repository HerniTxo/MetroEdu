# Navegación y originales · fase 8

[Entrada](../entrada.mjs) abre Trenes y conserva las rutas históricas de Biblioteca. [Barra de versión](../barra-version.mjs) monta [la navegación](../navegacion.mjs) en las cinco páginas del menú aunque la consulta de fecha se retrase. El Estudio ofrece consulta pública y edición local. Los enlaces son relativos para admitir publicación en una subcarpeta. Mantener el ID de la página activa mediante aria-current. Registrar las secciones nuevas en destinos y cargar estilos, tema y barra de versión también en ellas.

## Historial

Usar memoria para guardar contexto en history.state.regreso antes de salir por un enlace y en pagehide. Guardar solo valores serializables. regreso distingue el retorno por historial de una apertura directa. situar restaura el foco sin desplazar el documento y después la posición vertical. Si el navegador conserva la página completa, mantiene su estado vivo. Los recorridos entre documentos HTML pueden crear de nuevo el contexto WebGL. La reutilización de una sesión gráfica está garantizada dentro del documento de Trenes o del Estudio.

- Trenes reconstruye composición, coche, selección, filtros locales, paredes, lista y vista. guardarVista y restaurarVista en planos/escena.mjs conservan orientación, límites, escala, desplazamiento y zoom. Los diálogos y animaciones en curso son transitorios.
- El Estudio conserva la pieza y el modo en el hash. Los enlaces históricos de Biblioteca redirigen a Prueba. El manual y la búsqueda enlazan directamente al Estudio.
- El manual guarda capítulo, serie, consulta, apertura y desplazamiento del índice. Al entrar desde un resultado textual usa resaltar para mostrar la coincidencia dentro del capítulo. El contenido original y las sustituciones de imágenes locales se conservan.
- [Buscar](busqueda.md) deja los filtros en la URL y los grupos abiertos y el número de resultados visibles en el historial.

## Documentación

[Documentación](../documentacion.html) reúne cinco PDF, dos imágenes de referencia y 33 láminas. [Inventario](../datos/documentos.mjs) comparte títulos y destinos con Buscar. No incorporar fotos privadas. Mantener las ilustraciones explicativas dentro del manual. Los enlaces de descarga abren archivos bajo demanda.

El parámetro lamina admite 1 a 17 para exteriores y 18 a 33 para interiores. El segundo PDF empieza en la página 1. El visor mantiene zoom y desplazamiento táctil. Los enlaces al tren resuelven el primer coche del tipo y la primera serie de la lámina compartida. Las cámaras especiales interior, pared-izquierdo y pared-derecho se resuelven en planos/visor.mjs. Las entradas normales conservan los nombres descritos en [Trenes](trenes-3d.md).

Antes de publicar, revisar también los recursos de buscar.html y documentacion.html al actualizar las versiones. Comprobar npm.cmd test con el servidor en ejecución. tests/planos-web.cjs visita todas las láminas sin WebGL y prueba el salto al tren en móvil emulado. tests/inicio.cjs, tests/navegacion.cjs y tests/busqueda-web.cjs comprueban entradas y regresos.
