# F01 · Diseño de navegación y lectura

[30 pantallas en PDF](F01-pantallas.pdf) · [Fuentes y materiales A–D](F01-condena.md) · [Problemas](problemas.md) · [Seguimiento](seguimiento.md)

**Maqueta estática para revisar.** Especifica navegación y cobertura, no autoriza maniobras ni sustituye los procedimientos. Los ejemplos de coche y puerta del PDF son ficticios. Cada columna muestra un estado posible, no necesariamente el paso siguiente. Un mismo diseño se reutiliza cambiando serie, texto, fuente y estado. En las tablas siguientes, «lámina» corresponde al PDF de diseño y «p.» al original técnico.

## 1. Contrato común de pantalla

- Cabecera con vuelta a Averías, serie y contexto editable. Serie obligatoria para ver contenido técnico. Composición solo si es necesaria para localizar. 500 con cuatro o cinco coches, 550 con cuatro, 600 con cinco. Invertir el dibujo conserva la identidad de la puerta. No deducir lado físico a partir de la izquierda de la pantalla.
- Selector **Guiada | Clásica** siempre visible. Pie con Atrás, fuente exacta y acción contextual. En móvil una columna, controles de al menos 44 px en la implementación. En tablet y escritorio, índice o historial a la izquierda y contenido a la derecha. Vistas claras y oscuras. Los avisos activos permanecen legibles al abrir una ayuda.
- Turquesa para navegación, ámbar con texto para condiciones y gris para elecciones sin marcar. Ninguna observación preseleccionada. No usar el rojo del pulsador ni el azul de COSMOS como códigos genéricos de éxito o fallo.
- «Sin comprobar» está disponible en cualquier pregunta, incluso si en la lámina queda dentro de «No coincide». Abre la referencia y permite corregir o cerrar pendiente. Nunca equivale a «No». Abrir una imagen, volver o cambiar de vista no registra una comprobación.
- Los prefijos E, C, R y S identifican respectivamente entradas, condena, rearme y salidas. En la clásica funcionan como anclas y en la guiada como pantallas. La visita directa a una referencia conserva visibles sus condiciones previas.

## 2. Entrada y clasificación · láminas 1, 2 y 10

| Pantalla | Selección o dato | Destino guiado y ancla clásica |
|---|---|---|
| E0 · Portada, búsqueda o F03 | Consultar avería / localizar / rearme / lectura | E1 / V1–V3 de la serie en consulta de ubicación / R0 / índice clásico. Desde F03 conservar observaciones y punto de retorno |
| E1 · Contexto | Serie, coche y puerta si se conocen | E2. Omitir lo ya confirmado. Si no se conoce la puerta, solo referencias generales, sin resaltar una ubicación |
| E2 · Excepciones | Acceso imposible entre estaciones, cierre que no puede asegurarse o puerta desencajada | S3 con A p. 5 o B p. 4 y, para sujeción, A §3.4 o B §3.4. No confundir «no cierra eléctricamente» con «no se puede asegurar» |
| E3 · Estado | Ya condenada / desbloqueada / desconectada o sin comunicación | R1 / R4 con contexto §3.2 / E6. Evitar el salto desde un mensaje genérico a un mando |
| E4 · Avería o no cierra | Con lazo / sin lazo / no observado | E5 / C1 si coincide con §3.1.2 / S2. Si el mensaje contradice la situación observada, S2 |
| E5 · Con lazo | Avería general / cerrada que no abre | General → S1 con A pp. 5–6 o B p. 5 y aviso PMC específico. Cerrada que no abre → C2 para 500/550 o C6 para 600, sin pasar por C1, A o B §3.1.1.1. Si solo consta «no abre», comprobar el contexto antes de elegir |
| E6 · A §3.3 o B §3.3 | Cierre y lazo confirmados / abierta o sin lazo | Primer caso → anexo de condena C2 o C6. Segundo → referencia de cierre manual del §3.3 correspondiente y comprobación previa del cierre, sin importar la secuencia de §3.1.2. Imposible asegurar → S3 |
| E7 · Código de 600 | x908, x913, x914, x918 o indicación contradictoria | B p. 35 junto a la rama consultada. x908 no identifica «no comunica». AV-26 → S2 si depende de una prioridad no resuelta |

E2 se mantiene como salida en cualquier pantalla de intervención. Localizar un objeto sin intervenir no obliga a contestar un cuestionario. El acceso desde búsqueda no elimina las condiciones de la rama.

## 3. Condena · láminas 3, 4 y 8

**C1 · Solo rama sin lazo de §3.1.2.** Mostrar el diagrama aplicable. La consulta de desbloqueo y de rearme de desbloqueo R4 vuelve a «¿Cierra eléctricamente?». No ejecutar ni registrar acciones por el hecho de navegar.

| Serie | Punto de decisión | Si la respuesta es afirmativa | Si es negativa |
|---|---|---|---|
| 500/550 · A p. 7 | C1 · Cierre eléctrico | C2 con cierre eléctrico | C2 con comprobación manual pendiente |
| 500/550 | C2 · Anexo 3, parte eléctrica | Conservar el acceso elegido, interior o exterior. Si C1 fue negativo, mostrar además la rama de cierre manual y comprobación de A p. 7 antes de C3 | Si el cierre no puede asegurarse, S3. Si no hay evidencia suficiente, S2 |
| 500/550 | C3 · Fijación mecánica | Vista de capota y final de carrera A pp. 21–22. Al terminar la consulta, C8 | Si queda sin verificar, S2 |
| 600 · B p. 8 | C1 · Cierre eléctrico | C6 | C4 |
| 600 | C4 · ¿Se puede cerrar a mano? | Referencia de cierre manual de la rama derecha del diagrama. Si está cerrada, C6 | Rama izquierda de B p. 8 con desbloqueo, cierre manual y rearme de desbloqueo R4. Retorno a C5 |
| 600 | C5 · ¿Se mantiene cerrada? | C6 | Referencia de desconexión del anexo 5 y bloque inferior de B p. 8. Tras la consulta de desbloqueo, cierre y R4, verificar condición previa de C6. No repetir C5 indefinidamente |
| 600 | C6 · ¿Está cerrada? | Anexo 3, interior o exterior. C7 | No presentar el mando como aplicable. Recuperar la comprobación de origen o S3 si el cierre no es asegurable |
| 600 | C7 · Rojo fijo en ambas caras | Mostrar indicación de COSMOS por separado y C8 | Una cara desconocida → S2. Ausente o intermitente → B p. 25, excepción tras intentos y anexo 5, cotejar x918. S2 mientras no se resuelva AV-26 |

**C8 · Señalización y retorno.** Ambas caras, referencia de ubicación y STOP provisional V5. En §3.1.2 enlazar con C9. En §3.3 conservar la condición y el orden de avisos del apartado de origen, incluida la excepción si persiste la falta de lazo. En §3.1.1.1 volver al caso particular y S1. Una visita aislada al anexo vuelve al índice o a la entrada que lo abrió.

**C9 · Lazo posterior.** Establecido → S1. Sigue sin lazo → S3 con A pp. 7–8 o B pp. 8–9 según serie, o su §3.3 si procede. Sin comprobar → S2. La comprobación de C5 es de estabilidad física y no de lazo. Mantener estados inicial y posterior separados.

## 4. Rearme · láminas 5, 6 y 9

| Pantalla | UT 500 y UT 550 | UT 600 |
|---|---|---|
| R0 · ¿Qué se quiere rearmar? | Condena → R1. Desbloqueo → R4. Confusión exterior → A p. 15 y S2 si falta identificar el mecanismo | Misma separación. No deducir el tipo por lado ni pulsador |
| R1 · Origen de la condena | Encontrada ya condenada → R2. Error de identificación → referencia A y AV-25. Desconocido → S2 | Encontrada ya condenada → R2. Error de identificación → B p. 6 y R3 como consulta. Si el alcance de autorización es dudoso → S2 |
| R2 · Autorización previa del PMC | A p. 5. Ausente o desconocida → S2. Si consta, R3 | B p. 4. Mismos destinos. El visor no solicita, concede ni acredita autorizaciones |
| R3 · Rearme de condena | S2 para ambas series. A no detalla el conjunto mecánico completo. C es solo antecedente de 550. No mostrar un botón de finalización | B pp. 28–29. Consultar interior, foto 17, o exterior, foto 18, con independencia del lado inicial. Volver a S1 o S2 según datos pendientes. No inferir disponibilidad de la puerta |
| R4 · Rearme de desbloqueo | A p. 17, referencia interior, foto 3. No ofrecer rearme exterior | B pp. 20–21. Interior de origen → foto 10. Exterior → foto 11. Origen desconocido → S2 |
| R5 · Volver | Si R4 fue auxiliar, volver al punto concreto C1, C5 o C6 que lo solicitó. Si procede de §3.2, volver a sus comprobaciones de cierre y lazo. Si fue directo, S1 o S2 | Igual, conservando el lado de desbloqueo y la referencia consultada |

## 5. Consulta clásica y salidas · láminas 6–10

La vista clásica es un documento continuo con índice anclado, no una sucesión de preguntas. Mostrar debajo del título las condiciones generales de A p. 5 o B p. 4. Cada sección contiene su supuesto, alternativas completas, avisos junto al texto afectado, enlaces a figuras y fuente exacta. La apertura por etiqueta lleva al encabezado del supuesto, no a una frase aislada.

| Sección clásica | 500 | 550 | 600 |
|---|---|---|---|
| Condiciones y casos E2–E7 | A pp. 5–12 | A pp. 5–12 | B pp. 4–15 |
| Diagrama sin lazo C1–C9 | A p. 7, dos ramas de cierre | A p. 7, dos ramas de cierre | B p. 8, ramas de cierre manual y estabilidad |
| Mecanismos y señalización | A pp. 19–22 y pp. 6, 11 | Igual, imágenes pendientes de contraste | B pp. 23–26 y 31, separar interruptor |
| Rearme de condena R1–R3 | A p. 5 y límite AV-25 | A p. 5 y límite AV-25, C histórico | B pp. 4, 6, 28–29 |
| Desbloqueo y rearme R4–R5 | A pp. 14–17 | A pp. 14–17 | B pp. 17–21 |
| Mensajes y resultado | A pp. 28–29 | A pp. 30–31 | B pp. 5, 26, 35 |

**Paso entre modos.** Desde guiada, situar el documento en la misma rama y marcar «Aquí estás». Desplazarse por la clásica no modifica respuestas. «Volver a guiada» recupera la última pregunta. «Consultar este caso» abre la primera condición aún sin comprobar del apartado elegido. Sin recorrido previo, empezar por E1 o R0 según el acceso.

- **S1 · Fin de consulta**. Resumir hechos observados, avisos, comprobaciones pendientes y origen. El PMC y las referencias de retirada conservan su propio ámbito. No concluir «servicio autorizado».
- **S2 · Pendiente**. Mostrar el dato o la evidencia que falta, enlace a fuente, corregir respuesta y cerrar pendiente. No sugerir la rama más probable.
- **S3 · Excepción**. Destacar el supuesto exacto, su referencia y los requisitos de aviso o autorización. La sujeción de puerta desencajada queda fuera de F01. Criterios D pp. 7–8 con AV-27 visible. No automatizar retirada.
- **V1–V6 · Ayuda**. Usar las reservas de la ficha F01. Foto o esquema antes de 3D. Cerrar recupera la pregunta o posición de lectura y el foco. La vuelta a F03 conserva puerta y avisos. Nunca marcar una maniobra por abrir o cerrar la ayuda.
- **Correcciones**. Cambiar serie elimina las asociaciones técnicas anteriores. Cambiar puerta pide revisar los hechos del elemento anterior. Mantener advertencias sobre posibles actuaciones ya realizadas. Una consulta recuperada tras interrupción exige revisar su contexto.

## 6. Revisión futura del prototipo

Comprobar estos recorridos en ambas vistas con 500 de cuatro y cinco coches, 550 y 600 donde apliquen. Esta lista es un plan de prueba, sin ejecución en la aplicación.

1. Entrada directa, desde búsqueda y desde F03. Verificar retorno con la misma puerta, incluso al invertir la vista.
2. Avería general con lazo y puerta cerrada que no abre. Deben llevar a apartados distintos.
3. A p. 7 con ambas respuestas de cierre eléctrico. Verificar la comprobación adicional de la rama negativa y la convergencia en C3.
4. B p. 8 con cierre eléctrico, cierre manual directo y ambas salidas de C5. Comprobar que C9 permanece separado.
5. Desconectada o sin comunicación con y sin lazo. Ausencia de luz roja, una sola cara observada, código contradictorio y estado desconocido.
6. Rearme previo con autorización desconocida, error de puerta y falta de detalle de 500/550. Ambos lados de R3 y R4 en 600.
7. Acceso imposible, cierre no asegurado, puerta desencajada, persistencia sin lazo y condición PMR. Confirmar que no hay salida automática de servicio.
8. Alternar vistas, corregir un dato, abrir ayudas sin conexión y reanudar tras interrupción. Confirmar foco, avisos y legibilidad en ambos temas.
