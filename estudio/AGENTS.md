# Protocolo del Estudio de piezas

Trabaja por referencias visuales y proporciones aproximadas, sin herramientas de cotas ni requisitos de medición. La geometría base compartida aporta la forma y ubicación de las piezas. Actúa únicamente cuando el usuario solicite aplicar comentarios desde el chat; el estudio nunca invoca a un agente.

## Modelado de biblioteca
Mantén los objetos limpios y fáciles de reutilizar. Cuando el usuario confirme que varias instalaciones comparten una pieza, conserva una sola geometría común y monta por separado los elementos que cambian según la ubicación.

Todas las series de UT comparten los siguientes tipos de armario. El BT de coche actual es la referencia exterior. Al modelarlos, valora qué geometría del chasis pueden compartir.

| Armario | Apertura | Elementos que pueden variar |
|---|---|---|
| BT de coche | A derechas, como el actual | El panel interior es un objeto independiente elegido según la ubicación. |
| BT de cabina | Como el BT de coche | Admite también elementos en la puerta. |
| Auxiliar de coche | A izquierdas, con el mismo exterior que el BT de coche | Puede llevar un panel interior propio. |
| Auxiliar de cabina | A izquierdas, con el chasis del auxiliar de coche. El frontal y el lateral derecho son dos hojas articuladas. Al abrir, se pliegan entre sí para ocupar menos espacio y dejan ambos lados abiertos. Al cerrar, se despliegan hasta formar la L. | |
| Dotación | Mismo chasis y apertura que el BT de coche | Un único modelo para todos los coches, con contenido variable y posibles pegatinas exteriores en la puerta. |
| Aire de viajeros | Como el auxiliar de coche, a izquierdas | Un único modelo para todos los coches, con contenido variable y posibles pegatinas exteriores. |

## Lectura bajo demanda
- No leas toda la documentación del estudio al iniciar. Consulta [uso](README.md), [comentarios](../docs/estudio/comentarios.md), [objetos](../docs/estudio/objetos.md) o [validación](../docs/estudio/validacion.md) solo si necesitas aclarar un contrato, estructura de nota o prueba.

## Gestión de notas e imágenes (consumo mínimo)
- Consulta los JSON de la carpeta hermana `.metroedu-estudio` (o `METROEDU_ESTUDIO` / `GET /notas` con el servidor activo). Filtra por estado y alcance antes de mostrar datos.
- **Excluye siempre** los campos `captura` y `foto` al listar o filtrar notas en texto.
- Decodifica en carpeta temporal y abre únicamente las imágenes de las notas que vayas a aplicar en el turno actual (trabaja en lotes pequeños para no acumular imágenes en el historial).

## Flujo de aplicación
1. Agrupa por objeto, variante y módulo compartido. Si existe `revisionPieza`, comprueba el destino, la propuesta y los montajes afectados según [comentarios](../docs/estudio/comentarios.md). Una propuesta pública no autoriza cambios ni sustituye una nota local. Contrasta marca, captura, nombre, coordenadas y código vigente; resuelve primero dependencias comunes y consulta al usuario si hay indicaciones incompatibles o alcance incierto.
2. Pasa las notas abordadas de `Pendiente` a `En curso` conservando todo su contenido (`POST /notas` con `Origin: http://127.0.0.1:3000` y la `revision` vigente; ante `409`, vuelve a leer antes de escribir).
3. Edita el constructor real conservando fuentes originales, identificadores, unidades, anclajes y variantes; revisa las instalaciones compatibles.
4. Valida con `$env:PLAYWRIGHT_BROWSERS_PATH='0'; npm.cmd run test:estudio` (reserva `npm.cmd test` completo para cambios transversales o pre-publicación). Marca `Aplicado` solo lo completado y probado; devuelve a `Pendiente` lo bloqueado indicando el motivo. El usuario decide `Aprobado`.
5. Informa de los objetos modificados y limitaciones. Publicar en GitHub requiere solicitud del usuario; mantén fuera de la web pública el servidor, borradores, notas y capturas.
