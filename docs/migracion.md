# Registro de migración a MetroEdu 2.0

Rama codex/metroedu-2. Base a4fa90a. Lee [arquitectura](arquitectura.md), [desarrollo](desarrollo.md) y [las reglas raíz](../AGENTS.md). Trabaja en esta rama y publica en main cuando lo pida el usuario. La numeración siguiente corresponde a la migración 2.0 y es independiente de las fases históricas de [visor](visor.md).

## Estado y criterios de cierre

| Fase | Estado | Entrega y comprobación |
| --- | --- | --- |
| 0. Acuerdos | Completa | Arquitectura, reglas, secuencia de trabajo y pruebas documentadas. |
| 1. Datos | Completa | Cinco tipos de contenido y resolución de constructores y visores locales. Pruebas en tests/datos.mjs. |
| 2. Motor | Completa por documento | [Motor compartido](motor-3d.md), sesiones, cámara, gestos y recursos. Inversores integrados. El historial conserva la vista al reconstruir la página. |
| 3. Objetos | Completa | [Componentes y montajes](componentes-3d.md), acciones independientes en piezas y lotes, pivotes y perfiles BT identificables. |
| 4. Estudio | Completa | Controles, [notas y filtros](estudio/comentarios.md), comparación, cámaras por cara y conflictos de escritura en almacén temporal. |
| 5. Biblioteca | Completa | [22 fichas 3D](biblioteca-3d.md) en el mismo lienzo, inversores integrados y frontales por cámara. |
| 6. Trenes | Completa | [Trenes 3D](trenes-3d.md), enlaces antiguos por cámara, puertas del tono de la carrocería y Estudio sin recortes SVG. |
| 7. Cuadros | Completa | [Cuatro distribuciones BT](cuadros-3d.md), térmicos 3D frontales, selección sin conmutación y enlaces por montaje. |
| 8. Navegación | Completa | [Cabecera e historial](navegacion-2.md) en las páginas públicas. Documentación reúne PDF, esquemas y láminas. |
| 9. Búsqueda | Completa | [Índice y relevancia](busqueda.md) por sección, serie y coche, con agrupación y enlaces al lector. |
| 10. Manuales | Completa | [Referencias verificadas](manuales-interactivos.md), selección de coche y vuelta al capítulo. |
| 11. Instalación | Completa | [Copia local](instalacion.md), originales opcionales y actualización incremental con integridad. |
| 12. Validación | Validación automatizada completa | Edición pública 22 verificada. Pendiente aceptación en móvil físico. |

## Punto de reanudación

Publicación de la edición 24. Se simplificaron los controles del visor 3D en [planos.html](../planos.html), [visor.mjs](../planos/visor.mjs), [escena.mjs](../planos/escena.mjs) y [visor.css](../planos/visor.css) a dos filas compactas adaptadas también al ancho móvil (`360 px` y `375 px`):

- Se retiraron el selector desplegable de cámara (siempre cámara libre), el desplegable de unidad y los controles de abrir coche, ver cabina, pared izquierda y pared derecha.
- La primera fila muestra las series `500`, `550` y `600` y el cambio `Coche` / `Unidad`. La segunda fila muestra en vista `Coche` las dos semiunidades (`5` coches en `500` y `600`, `4` en `550`) junto a `Techo` e `Interior`; en vista `Unidad`, la `500` muestra `4 coches` / `5 coches` (arranca en `5` y recuerda `4` al venir de `550` o `5` al venir de `600`) y se oculta la segunda fila en `550` y `600`.
- En `Unidad`, un doble toque o doble clic sobre un coche abre su vista individual. El botón `Techo` oculta o muestra la cubierta sin mover la cámara, e `Interior` oculta el techo y sitúa la cámara en la vista interior.
- Archivos afectados: `planos.html`, `planos/visor.mjs`, `planos/escena.mjs`, `planos/visor.css`, `tests/trenes.cjs`, `tests/planos-web.cjs`, `tests/navegacion.cjs`, `tests/validacion.cjs`, `tests/busqueda-web.cjs`, `buscar.html`, `catalogo.html`, `documentacion.html`, `revisiones.html`, `manual/index.html`, `edicion.js` y `docs/migracion.md`. Sigue pendiente la aceptación en un móvil físico.

## Entregas anteriores

Publicación de la edición 23. Incluye la validación automatizada de la fase 12 y el ajuste del visor en 29a9891. Las puertas comparten el material iluminado de la carrocería. El acercamiento comprueba también los bordes de puertas y armarios BT y oculta los detalles de los conjuntos que tapan la vista. Pasaron las pruebas del generador, validación, trenes y navegación. Sigue pendiente la aceptación en un móvil físico.


Fase 12 · 14/12/2026. Se validó [GitHub Pages](https://hernitxo.github.io/MetroEdu/) en el commit 7501a4b, edición 5e57c72333490396c2c1. npm.cmd test y node tests/estudio.cjs pasaron. El servidor de pruebas registró una conexión cancelada WinError 10053 durante la ejecución. El proceso terminó con código 0.

- Chromium con SwiftShader, contextos nuevos de 1366 × 840 y 390 × 840 con tacto emulado. La suma de encodedBodySize de recursos distintos de other al aparecer el lienzo fue 234 729 bytes en ambos. El cálculo local gzip dio 235 741 bytes con motor incluido. El máximo fue 38 486 triángulos por coche y 39 028 por composición.
- Se alternó Unidad completa y Coche seis veces. Tras dos fotogramas y recolección de basura por ciclo, Runtime.getHeapUsage.usedSize en MiB dio 7,4 / 7,7 / 7,8 / 7,9 / 8 / 8 en escritorio y 7,5 / 7,7 / 7,9 / 8 / 8 / 8 en móvil emulado. La medición cubre el heap JS. Queda por medir la memoria GPU real.
- Se guardó la edición pública en un perfil temporal y se recargó el visor 3D con la red desactivada. tests/instalacion.cjs limita la cuota de Chromium al uso actual más 1 KiB, verifica el catálogo anterior sin red y comprueba el aplazamiento de la activación cuando hay otra pestaña abierta.
- ADB no detectó dispositivos. Para cerrar la aceptación física, instalar en un teléfono, reiniciar sin red y probar giro, pellizco, selección interior, cuadro BT y regreso al manual. Registrar dispositivo y navegador. Sigue abierta la incidencia de ceros iniciales.

Publicación de MetroEdu 2.0 preparada el 14/12/2026 en la edición web 22. [GitHub Pages](https://hernitxo.github.io/MetroEdu/). La fase 12 sigue pendiente. Se registra [la incidencia de los ceros iniciales](../revisiones.html#ceros-iniciales-termicos). El manual cita 06Q08, registrado como 6Q08 en el catálogo, y hay otros casos por revisar.


Entrega de fases 10 y 11 del 14/12/2026. Seguir por la fase 12 de validación. Consultar [manuales interactivos](manuales-interactivos.md), [instalación](instalacion.md) y [desarrollo](desarrollo.md). Verificar memoria, rendimiento y gestos en escritorio y móvil físico. Probar instalación desde el sistema, poco espacio y varias ventanas. Publicar solo cuando lo indique el usuario. Regenerar edicion.js después de modificar los recursos, incluida la fecha de versión.

El responsable confirmó 74Q01 para alumbrado de emergencia en N2 y N4 de UT 600 (posición 17). 74Q02 corresponde a limpieza (18). Se resolvió la revisión y se conservan los enlaces históricos y el esquema original. Las ocho referencias documentales de origen mantienen la guía importada intacta.

Pasaron npm.cmd test, node tests/estudio.cjs y la prueba de instalación desde el puerto 3200 en un perfil temporal. Se comprobó el arranque en /MetroEdu/ sin red, la actualización tras fallo de integridad y los enlaces antiguos. La edición básica de esta entrega ocupa aproximadamente 4,27 MB antes de compresión, con 204 archivos. Los 40 originales opcionales se guardan bajo demanda. La entrada directa a Trenes estimó 235 748 bytes gzip. Sigue pendiente la validación física y en alojamiento real.

## Historial

Entrega de fases 8 y 9 del 14/12/2026. Seguir por la fase 10 de Manuales. Leer [navegación](navegacion-2.md), [búsqueda](busqueda.md) y [arquitectura](arquitectura.md). Integrar referencias verificadas por ID de objeto, montaje, vista y componente en el flujo de manual/manual.js. Preservar el texto, las imágenes explicativas y las sustituciones locales. Añadir pruebas de retorno a la lectura. No inventar relaciones técnicas ni implementar el reproductor avanzado.

Las seis páginas públicas comparten cabecera y barra de versión. Las rutas históricas se conservan. El Estudio permanece local. El historial restablece el estado entre páginas. El renderizador WebGL se comparte dentro de cada documento. La búsqueda construye 1.741 entradas al abrir Buscar y evita cargar Three.js. Se centralizaron cinco PDF, dos imágenes de referencia y 33 láminas.

La primera suite registró ERR_CONNECTION_REFUSED al solicitar escena.mjs. Se amplió la cola del servidor de desarrollo de 5 a 128 conexiones pendientes. La batería npm.cmd test pasó con una instancia nueva en un puerto temporal. También pasaron node tests/estudio.cjs, la repetición de node tests/busqueda-web.cjs y git diff --check. El arranque directo de Trenes estimó 233 209 bytes gzip. Pendiente comprobar móvil físico y almacenamiento local en las fases correspondientes.


Entrega de fases 6 y 7 del 14/12/2026. Seguir por la fase 8. Revisar primero el historial y los destinos de entrada.mjs, planos/navegacion.mjs y manual. Trasladar el bloque de láminas A3 de planos/visor.mjs y la descarga de originales a Documentación. Conservar enlaces y el regreso al capítulo, búsqueda o ficha de partida. Mantener el Estudio fuera de la navegación pública.

[Trenes](trenes-3d.md) y [cuadros](cuadros-3d.md) usan una sesión gráfica por turno. El arranque directo reemplaza las mediciones del antiguo plano SVG. Se revisaron visualmente dos distribuciones BT en Chromium. Pasaron npm.cmd test, node tests/estudio.cjs y git diff --check. En dos intentos anteriores se observó un aviso de fallo 3D y un tiempo de espera del lienzo. La repetición de navegación y la suite completa pasaron. Falta aislar la causa si reaparece. La última prueba estimó 234 591 bytes gzip al iniciar Trenes. No se han editado las notas, fotos ni encuadres del usuario. Pendiente móvil físico.


Entrega de fases 5 y 6 del 14/12/2026. Seguir por los interiores pendientes de [Trenes](trenes-3d.md). La Biblioteca ya comparte el motor para las 22 fichas. Sin WebGL conserva textos y controles. Las marcas 2D antiguas del Estudio se consultan en la captura original. Se revisaron las fichas en Chromium con ventana móvil y se probó el retorno al tren mediante capturas idénticas. Pasaron npm.cmd test, node tests/estudio.cjs y git diff --check. La primera ejecución agotó el tiempo de espera del SVG en tests/trenes.cjs. Pasaron tanto la repetición aislada como la suite completa. Pendiente móvil físico.


Entrega de fases 4 y 5 del 14/12/2026. Pasaron npm.cmd test, node tests/estudio.cjs y git diff --check. El Estudio recuperó selecciones reordenadas, filtros y una aprobación simulada. Se ensayaron dos pestañas con encuadres temporales y un conflicto 409. No se modificaron notas ni encuadres reales. En la Biblioteca se verificó la apertura 3D de las 22 fichas, incluidos los dos documentos incrustados. Se comprobaron los cinco nuevos modelos en el Estudio y se revisaron sus vistas frontales en Chromium. La prueba heredada del tren estimó 48 186 bytes gzip iniciales y 198 887 adicionales para 3D. Pendiente móvil físico.


Entrega de fases 3 y 4 del 14/12/2026. Pasaron npm.cmd test, node tests/estudio.cjs y git diff --check. Se validaron 27 capítulos, 22 fichas, 112 SVG, 33 láminas y los seis modelos de coche. Máximos de 38 486 triángulos por coche y 39 028 por composición. Estimación heredada de 52 519 bytes gzip iniciales y 194 535 al cargar 3D. La suite del Estudio simuló una revisión antigua aprobada con foto en una carpeta temporal y verificó que comparar no alterase el archivo. No se modificaron revisiones reales ni encuadres del usuario.

Ver [acciones y geometría](componentes-3d.md), [referencias](estudio/comentarios.md) y [pruebas](estudio/validacion.md). Las acciones de revisión permanecen locales.

Motor y puertas, 14/12/2026. npm.cmd test pasó al repetir la suite tras un timeout en los rótulos de unidad de tests/planos-web.cjs. Se comprobaron 112 SVG, 33 láminas y seis modelos de coche. Máximos de 38 126 triángulos por coche y 37 828 por unidad. La medición heredada estimó 52 007 bytes gzip iniciales y 193 244 adicionales para 3D. Pasaron node tests/estudio.cjs y git diff --check. Pendiente móvil físico.

Entrega de datos y motor del 14/12/2026. Pasaron npm.cmd test, node tests/estudio.cjs y git diff --check. El recorrido pieza → tren → pieza reutilizó el mismo canvas. La visita local directa a planos.html?vista=3d en Chromium registró 43 respuestas, una petición de Three.js y 240 981 bytes gzip estimados. Se sumaron los cuerpos comprimidos hasta 300 ms después de aparecer el lienzo, excluyendo el sondeo del servidor de desarrollo. La prueba de planos heredada midió 47 089 bytes iniciales y 196 923 adicionales al entrar en 3D. Pendiente medir en móvil físico.

Validación inicial del 14/12/2026. Pasaron npm.cmd test, node tests/estudio.cjs y git diff --check. En Node se comprobó el proveedor con respuestas simuladas para subruta /MetroEdu/, versión de recursos, formato incorrecto, HTTP 404 y clave desconocida. Chromium comprobó 27 capítulos, 22 fichas y cuatro composiciones. La prueba heredada de planos estimó 46 672 bytes gzip al abrir el plano y 195 283 adicionales para el 3D. Medir aparte la nueva entrada directa al tren. Falta la comprobación en móvil físico.

Las pruebas de datos se ejecutan también en npm.cmd test. Los módulos de interiores y encuadres resuelven los datos antes de evaluar sus consumidores. Los constructores del tren siguen siendo síncronos. Esperar con await los modelos de biblioteca que decodifican texturas. Para incorporar un archivo de modelo, registrarlo en datos/modelos.mjs y actualizar su ficha. Las notas y la escritura de encuadres pertenecen al estudio local. Las entradas públicas siguen usando entrada.mjs. Preservar los SVG originales.

Ejecuta npm.cmd start desde la raíz y, en otra terminal PowerShell con PLAYWRIGHT_BROWSERS_PATH=0, npm.cmd test y node tests/estudio.cjs. El servidor de desarrollo recarga con cada escritura, por lo que hay que terminar las ediciones antes de ejecutar la suite. El estudio de prueba crea su propia carpeta temporal. Para comprobar manualmente el estudio usa npm.cmd run estudio. Ver [validación del estudio](estudio/validacion.md).

Al terminar cada entrega registra los resultados, cambios parciales y el próximo paso aquí. Antes de retirar una prueba basada en SVG, añade la comprobación funcional equivalente del modelo o de la cámara de destino.
