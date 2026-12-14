# Instalación y funcionamiento sin conexión · fase 11

## Cómo probar el Aula

1. Ejecutar `npm.cmd run edicion` y `npm.cmd run preview`. Abrir [la versión instalable](http://127.0.0.1:3200/MetroEdu/). Usa un origen independiente de desarrollo (3000) y del Estudio (3100). La publicación real necesita HTTPS. Desde otro dispositivo, 127.0.0.1 apunta a ese dispositivo.
2. Pulsar **Guardar sin conexión** en la barra superior y esperar **Disponible sin conexión**. El navegador puede ofrecer **Instalar** o una opción para añadir la web a la pantalla de inicio. El guardado funciona también en una pestaña normal. El almacenamiento es propio de cada origen y perfil.
3. En Documentación se pueden guardar y quitar individualmente los PDF, los dos esquemas y cada lámina. Se muestra el tamaño de descarga. Abrir un enlace de original por sí solo no garantiza su disponibilidad local. Las ilustraciones del manual están incluidas en la base.
4. Desconectar la red y volver a abrir Trenes, Buscar, Biblioteca y Manual. Comprobar un documento previamente guardado. Un original pendiente requiere conexión. El modo privado, la limpieza de datos, la falta de espacio y las políticas de almacenamiento del navegador pueden limitar la persistencia.
5. Con conexión, **Actualizar** comprueba si hay otra edición. Si se está descargando, esperar el aviso y pulsar de nuevo para aplicarla. Cerrar primero otras ventanas del mismo ámbito si se solicita. Una edición preparada se activa también al cerrar las pestañas de la anterior. La descarga en segundo plano no recarga la lectura en curso.

## Arquitectura

[Manifiesto de aplicación](../manifest.webmanifest) e iconos de 192 y 512 px con rutas relativas. [Control de instalación](../instalacion.mjs) gestiona registro, disponibilidad y actualizaciones en las páginas públicas. El registro es voluntario en navegador y automático en modo independiente. El servidor de desarrollo inyecta recarga automática y excluye la instalación. [Servidor de prueba](../tools/preview.mjs) solo sirve los recursos enumerados de la edición bajo /MetroEdu/. Reiniciarlo si cambia el inventario.

[Generador](../tools/edicion.mjs) produce edicion.js. El conjunto básico incluye HTML, estilos, módulos públicos, Three.js, geometrías, datos de catálogo y búsqueda, encuadres, guía, referencias e ilustraciones utilizadas. El índice de búsqueda se construye con esos datos. Los 40 recursos opcionales se enumeran aparte. Se excluyen el Estudio, sus anotaciones, las imágenes de trabajo y los archivos de pruebas. Los cambios locales de fotos siguen en IndexedDB, fuera de las cachés administradas.

El inventario incluye ruta, tamaño, SHA-256 y dependencias estáticas detectables. Los módulos de selección dinámica y los datos se incluyen de manera explícita o mediante las carpetas públicas. La huella convierte CRLF en LF en código y texto editable. Los originales de Planos y los binarios conservan sus bytes. El ID de edición incluye también la huella del trabajador. No editar a mano el archivo generado.

[Service worker](../sw.js) usa cachés separadas por ámbito y edición. En instalación compara las copias anteriores con las huellas previstas y descarga únicamente recursos nuevos o modificados. Verifica antes de guardar. Cuatro tareas simultáneas preparan una caché provisional. Un fallo de red, huella o escritura aborta la instalación y elimina la provisional. La anterior solo se limpia después de activar la nueva. Debe haber espacio temporal para las dos. Una copia opcional se vincula a su huella y se descarta si cambia el original. Hay que volver a guardarla en ese caso.

El trabajador reconoce solo rutas inventariadas. Ignora los parámetros para localizar los archivos almacenados. Los parámetros de navegación se conservan en la página. Las rutas de inicio y manual se resuelven a su index.html. El estado comprueba la presencia de las entradas básicas. Si faltan archivos, Guardar intenta repararlos con verificación. Una preparación fallida conserva la copia anterior. El navegador comprueba cambios de sw.js y de su importación edicion.js con updateViaCache none al inicio, al recuperar conexión, al volver al primer plano, cada 30 minutos visibles y con Actualizar.

## Entrega y pruebas

- Antes de publicar, completar los cambios de fecha y versión que pide AGENTS.md. Después ejecutar `npm.cmd run edicion`, incluir edicion.js en el commit y comprobar `npm.cmd run test:offline`. No regenerar antes del último cambio en los recursos.
- `npm.cmd test` incluye la validación del inventario y [la prueba en Chromium](../tests/instalacion.cjs) con servidor temporal en /MetroEdu/. Ensaya primera instalación, original opcional, lectura, selección de térmico, regreso, Biblioteca, búsqueda, inicio sin red y los enlaces históricos de 74Q02. Simula una edición con bytes erróneos, verifica que continúa la anterior y vuelve a actualizar con el fichero corregido sin descargar Three.js otra vez.
- Fase 12 debe comprobar en un móvil físico la instalación desde el sistema, persistencia tras reiniciar, poco espacio y actualización con varias ventanas. Verificar el despliegue HTTPS real cuando se autorice la publicación. Para un futuro proveedor externo habrá que incorporar las políticas de origen y huellas de sus archivos.
