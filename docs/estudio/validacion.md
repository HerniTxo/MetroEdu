# Validación

Instala las dependencias y Chromium siguiendo [desarrollo](../desarrollo.md). Con PLAYWRIGHT_BROWSERS_PATH=0 ejecuta `node tests/estudio.cjs`. La prueba levanta un servidor en un puerto libre y una carpeta temporal, guarda y recupera una marca al 42 % de apertura, compara, aprueba y prueba la puerta 2D, 3D, coche y entrada táctil simulada.

Con el servidor general en el puerto 3000 ejecuta también `npm.cmd test`. Evita editar archivos durante esa suite porque el servidor recarga la página.

Revisa el objeto en contexto y aislado, los materiales y movimientos intermedios, los dos temas y la recuperación de notas. Comprueba referencias y variantes. Las pruebas emuladas cubren el navegador local. La conexión de un móvil físico por red queda fuera del servidor local.
