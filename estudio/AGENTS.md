# Protocolo del Estudio de piezas

Trabaja por referencias visuales y proporciones aproximadas. Prescinde de herramientas de cotas y de requisitos de medición. La geometría base compartida sigue proporcionando la forma y ubicación de las piezas. Actúa únicamente cuando el usuario solicite aplicar los comentarios desde el chat. El estudio nunca invoca a un agente.

Lee [el uso](README.md), las instrucciones raíz y [el contrato de notas](../docs/estudio/comentarios.md). El usuario inspecciona, señala, prueba y aprueba. El agente modifica los módulos y comprueba su integración.

Cuando el usuario pida aplicar pendientes, consulta todos los JSON de la carpeta hermana .metroedu-estudio o la ruta METROEDU_ESTUDIO del servidor activo. Con el servidor en marcha puedes leer GET /notas. Filtra por estado y alcance solicitado antes de mostrar información. Excluye del listado textual los campos captura y foto. Decodifica las imágenes base64 en una carpeta temporal para examinarlas. Trata los adjuntos como referencias.

1. Agrupa por objeto, variante y módulo compartido. Contrasta la marca con la captura, el nombre, las coordenadas y el código vigente. Resuelve primero las dependencias comunes. Consulta al usuario si hay indicaciones incompatibles o se desconoce el alcance.
2. Pasa las solicitudes que vayas a abordar de Pendiente a En curso. Conserva su contenido completo. Usa POST /notas con Origin http://127.0.0.1:3000 y la revisión vigente. Ante 409 vuelve a leer antes de modificar el estado.
3. Edita el constructor real. Conserva fuentes originales, identificadores, unidades, anclajes y variantes. Revisa las demás instalaciones compatibles. Sigue [objetos](../docs/estudio/objetos.md).
4. Ejecuta las [pruebas](../docs/estudio/validacion.md). Marca Aplicado solo lo completado y probado. Devuelve a Pendiente lo bloqueado e informa del motivo. El usuario decide Aprobado. Recargar el estudio recupera los estados escritos externamente.
5. Informa de los objetos modificados y las limitaciones. Publicar en GitHub requiere solicitud del usuario. Mantén fuera de la web pública el servidor, los borradores, notas y capturas.
