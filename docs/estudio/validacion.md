# Validación

Instala las dependencias y Chromium siguiendo [desarrollo](../desarrollo.md). Con PLAYWRIGHT_BROWSERS_PATH=0 ejecuta `node tests/estudio.cjs`. La prueba levanta un servidor en un puerto libre y una carpeta temporal, guarda y recupera una marca al 42 % de apertura, compara, aprueba y prueba la puerta en 3D, en coche y con entrada táctil simulada.

Con el servidor general en el puerto 3000 ejecuta también `npm.cmd test`. Evita editar archivos durante esa suite porque el servidor recarga la página.

Revisa el objeto en contexto y aislado, los materiales y movimientos intermedios, los dos temas y la recuperación de notas. Comprueba referencias y variantes. Las pruebas emuladas cubren el navegador local. La conexión de un móvil físico por red queda fuera del servidor local.

Una nota temporal convertida al formato anterior verifica aprobación, captura, fotografía y apertura al 42 % sin cambiar el archivo al comparar. La prueba del Estudio también comprueba resolución tras reordenar nodos, aviso ante una ruta ausente, compatibilidad por etiqueta, selección aislada y comparación con 48 % de apertura y 65 % de pulsación interior. Verifica cambio visual al abrir en Coche y trazado de zona. Las pruebas usan archivos temporales.

La suite redirige tanto la lectura como la escritura de encuadres a una carpeta temporal ajena al repositorio. Usa dos pestañas con la misma versión inicial. La segunda debe recibir 409 tras guardar desde la primera. Verificar zoom tras recarga, independencia de la cara interior y restauración del encuadre exterior. El caso de geometría modificada reordena rutas, elimina una parte y comprueba la recuperación por montaje y componente en Coche. La nota antigua se simula a partir de una revisión temporal con foto y aprobación. No usar el archivo de encuadres ni el almacén de revisiones del usuario en las pruebas.
