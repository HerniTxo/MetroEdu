# Contrato de contenido e integración

[Plan maestro](README.md) · [Problemas](problemas.md) · [Seguimiento](seguimiento.md)

Este documento fija el comportamiento esperado. La estructura de ficheros de ejecución, los nombres de campos y la presentación concreta se decidirán en diseño. No requiere crear código ni datos ejecutables en esta fase.

## Fuentes e inventario

Fuente de partida aportada por el propietario, «Manual de actuación ante averías UT-500 · UT-550 · UT-600», 16-FR-MN-001, versión 3 / 2016, 76 páginas físicas. Ubicación local original del propietario en `D:/METRO/Biblioteca/GureToki_Manual/Manuales/Manual de actuación ante averías UT-500 . UT-550 . UT-600 - 16-FR-MN-001.pdf`. Si otro entorno no tiene el archivo, solicitar acceso al original para verificar contenido. La muestra de tracción corresponde a las páginas impresas 8–14 y no constituye una segunda validación independiente.

| Páginas impresas | Inventario inicial por ampliar |
|---|---|
| 1 | Ficha de by-pass de urgencia, encabezada UT 600. Verificar aplicabilidad |
| 5–6 y 39–40 | Índices de los dos bloques |
| 7–23 y 41–54 | Arranque, tracción, freno, puertas, TDP y ATP. SICAS en 500/550 |
| 24 y 55–56 | ATO, IRIS en 500/550, COSMOS, IKUSI y TCU en 600 |
| 24–29 y 57–60 | Fugas, esquemas, combinaciones y variantes |
| 30–34 y 61–65 | Remolcado, fotos, orientación y funciones de varias unidades |
| 35–36 | Térmicos, matriz de incidencias y referencia CESIS en 500/550 |

Una página puede contener varios asuntos. Registrar por fragmento la edición, página impresa, página física PDF, apartado y, cuando proceda, figura o fila y columna. Comprobar visualmente las tablas, leyendas y advertencias. Registrar para cada nueva fuente fecha, alcance, vigencia conocida y qué sustituye o complementa. Una edición nueva obliga a revisar sus dependencias antes de trasladar las aprobaciones.

## Separar tres clases de información

| Identificación visible | Contenido | Regla editorial |
|---|---|---|
| Protocolo | Texto de referencia y presentación guiada trazable | Conservar el original, señalar adaptaciones y revisar que se mantienen condiciones, orden y excepciones |
| Ayuda técnica | Explicación, foto, ubicación, animación o modelo | Identificar procedencia y variante. Validar por separado la correspondencia física |
| Experiencia de maquinista | Método práctico o aportación de un veterano | Etiqueta textual permanente, procedencia, contexto y revisión propios. Acceso separado del protocolo |

Una práctica de experiencia puede resultar más cómoda. Si difiere del procedimiento, registrar la diferencia y reservarla para revisión fuera de la guía de servicio. No sustituir instrucciones, autorizaciones ni restricciones mediante una nota práctica. Solo una fuente con autoridad y vigencia acreditadas puede cambiar el protocolo. Diferenciar las capas también en resultados de búsqueda, enlaces directos y copias sin conexión.

Estados editoriales propuestos por fragmento y variante: borrador, documentado, en revisión, validado o retirado. Registrar fecha, responsable, evidencia y alcance. Separar estado editorial, aptitud para servicio, visibilidad pública y disponibilidad gráfica. Un modelo terminado no acredita la relación con una actuación. Un recurso opcional pendiente no impide revisar el texto. Si una ilustración es imprescindible para interpretar una instrucción, forma parte del contenido esencial.

## Estructura lógica

- Índice ligero de entradas, etiquetas, términos habituales y destinos estables, independiente de la paginación. Cargar cada familia bajo demanda. Un motor común para todos los trenes.
- Familias 500/550 compartidas solo donde coincidan. Declarar variantes expresas. UT 600 con procedimientos propios. Compartir subprocedimientos únicamente tras verificar la equivalencia completa.
- Contexto de sesión con serie, composición cuando proceda, cabina, coches afectados, estados observados, respuestas, historial y avisos vigentes. En remolcado contemplar varias unidades con funciones y orientaciones independientes.
- Registro de equipos con identidad funcional, código literal en cada fuente, rótulo físico, serie, coche, montaje y evidencia. Referenciar los datos del Aula por identificador estable. Separar alias de búsqueda de equivalencia técnica.
- Procedimientos modulares con identificador estable, alcance, entradas, requisitos, fuente, revisión, pasos y destinos. Los cambios de una pieza reutilizada deben señalar qué recorridos revisar.

| Bloque | Comportamiento |
|---|---|
| Paso | Presenta una actuación o secuencia breve documentada |
| Decisión | Ofrece alternativas y una salida para situaciones sin correspondencia |
| Comprobación | Recoge una observación sin presumir el resultado |
| Tabla | Resuelve filas, intervalos o combinaciones expresamente documentadas |
| Subprocedimiento | Distingue consulta, llamada con retorno y transferencia definitiva |
| Resultado | Muestra una conclusión respaldada y los avisos que continúan vigentes |

Todo bloque puede tener condiciones, excepciones, fuente, ayudas, explicaciones y avisos. Diferenciar aviso al PMC de autorización del PMC. Un clic no concede autorización. No añadir un resultado universal de «Resuelto» o «Continuar servicio».

## Reglas que hay que probar

1. Evaluar condiciones conjuntas, alternativas y excepciones antes del paso afectado. Estados desconocido, negativo y no aplicable son distintos. Si la variante es decisiva y se desconoce, detener la selección de rama y ofrecer la referencia disponible.
2. En pilotos admitir encendido, apagado, parpadeando y sin comprobar. Mostrar posibles coincidencias y qué dato falta. Nunca deducir una causa única por coincidencia parcial.
3. En magnitudes conservar unidades y límites inclusivos o exclusivos de la fuente. Detectar huecos, solapamientos y valores exactos en las fronteras. En tablas comprobar el cruce completo de fila y columna. En fugas aceptar solo combinaciones documentadas.
4. Vincular cada advertencia a su alcance y a su final documentado. Mantenerla en ambas vistas, al consultar ayudas y al regresar. Corregir una observación invalida las conclusiones dependientes. Retroceder en pantalla no deshace acciones físicas ni elimina automáticamente sus consecuencias.
5. Validar también las entradas desde búsqueda, favoritos futuros, cuadro BT o enlace directo. Evitar saltos que omitan condiciones. Sin diagnóstico generativo ni actuaciones inferidas en tiempo real.

## Integración futura con el Aula

- [Catálogo de trenes](../../planos/catalogo.mjs), [cuadros BT](../../planos/cuadro-bt-datos.mjs) y [fichas](../../models/elementos.json) aportan destinos. Verificar serie, coche y componente antes de resaltarlo. Cuando falte la ubicación exacta, identificar la vista como general.
- Usar esquemas ligeros para el tren, paneles, puertas y fugas. Permitir señalar varios coches. Las zonas seleccionables deben tener alternativa textual. Cargar 3D bajo demanda. Preparar estados de pilotos, instrumentos y mandos solo con evidencia.
- Revisar portada y navegación, [contenidos](../../datos/contenidos.mjs), [búsqueda](../../datos/busqueda.mjs), [documentación](../../datos/documentos.mjs), [edición local](../../tools/edicion.mjs), [caché](../../sw.js) y sus pruebas al sustituir el lector. Inventariar enlaces antiguos y ofrecer destinos equivalentes verificados o una entrada general.
- Instalar una edición coherente de índice, procedimientos, reglas y ayudas esenciales. Evitar mezclar versiones en caché o reanudar silenciosamente un recorrido de otra edición. Los materiales privados de trabajo (`Fotos/` y fuentes locales) quedan fuera del paquete público.
