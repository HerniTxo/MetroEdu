# Arquitectura local

El servidor local proporciona persistencia y detección de cambios en disco. Cada 1,2 segundos se comprueban las versiones locales de fuentes y notas. Las respuestas llevan Cache-Control no-store y se ignoran las solicitudes condicionales. Una modificación de fuentes recarga el documento y sus módulos conservando el identificador y el modo de la URL. Los comentarios en curso y la comparación aplazan la recarga. La única preferencia persistida en el navegador es el tema. El estudio trabaja por referencias visuales y aproximaciones.

El [servidor de desarrollo](../../tools/dev-server.py) escucha en 127.0.0.1:3000, sirve los módulos del repositorio y habilita las rutas `/version`, `/notas` y `/encuadre` para el Modo Edición de `estudio/index.html`. En alojamiento estático (GitHub Pages), `estudio/` funciona en Modo Consulta sin edición en disco. Los datos de revisión se guardan fuera del árbol publicado.

[app.mjs](../../estudio/app.mjs) organiza inventario, interacción, comentarios y comparación. [visor.mjs](../../estudio/visor.mjs) construye las vistas, gestiona la cámara ortográfica, inspección de mallas y capturas. Reutiliza el Three.js local. La selección temporal y la visibilidad se descartan al cambiar de objeto. Solo se conserva en URL el objeto y en almacenamiento del navegador el tema.

La interfaz reserva la mayor parte del espacio al modelo. Hasta 1000 px los paneles se abren sobre el visor. La revisión de un fotograma pausa el movimiento. Las pruebas de comportamiento propias de la biblioteca se ejecutan en una ficha incrustada.
