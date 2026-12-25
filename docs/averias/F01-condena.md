# F01 · Condena de puertas de viajeros

[Seguimiento](seguimiento.md) · [Inventario de partida](inventario-frecuentes.md) · [Problemas](problemas.md)

**Estado · Revisión documental abierta**. Caso piloto para las tres series con prototipo funcional en pruebas en [averias.html](../../averias.html) (incluidas las 12 ilustraciones WebP de `manual/figuras/`). No está validado para intervenir en servicio.

## 1. Fuentes que debe abrir el siguiente agente

Carpeta local del propietario `D:/METRO/Biblioteca/GureToki_Manual/Averias - Actuación/`. Buscar por código de documento. En A y B las páginas corresponden al contador del PDF.

| Clave | Documento | Uso y alcance |
|---|---|---|
| A | 98-MM-PR-083 v12, 19/10/2023, 31 pp. | Anomalías en puertas de viajeros UT 500 y 550. Casos pp. 5–12, anexos 1–5 pp. 13–31 |
| B | 13-MM-PR-121 v5, 19/10/2023, 35 pp. | Anomalías en puertas de viajeros UT 600. Casos pp. 4–15, anexos 1–7 pp. 16–35 |
| G | 16-FR-MN-001 v3, 2016, carpeta Manuales | Guía rápida. Páginas impresas 11, 17–20, 45, 49–53. Sumar dos para localizar en el PDF |
| C | Manuales/Manual de UT 550, archivos «6.05 Funcionamiento con puerta de acceso averiada» y «7.01 Desbloqueo de una puerta» | Apoyo documental de referencia. En el primero el encabezado interno dice 6.01. El segundo describe el mando sin cubrir todo el conjunto mecánico de A. Edición y vigencia pendientes |
| D | 08-MM-PR-136, criterios de retirada de UT a talleres, 8 pp. | Copia local en la misma carpeta que A y B, archivo 08-MM-PR-136_13_Criterios Retirada UTs Talleres.pdf. Portada y pp. 2–5 v13, 04/09/2025. Pp. 6–8 con cabecera v12, 19/10/2023. AV-27 |

El propietario confirma A y B como las referencias específicas más recientes de las que dispone. Base de trabajo para F01, con G como guía de consulta y C como apoyo documental de referencia. No se ha comprobado vigencia operativa externa. La reutilización pública de originales e imágenes sigue pendiente.

**D · Alcance para F01** — P. 7, filas PUERTAS, columnas 5XX de cuatro coches, 500 de cinco y 600. Distinguir imposibilidad de apertura, imposibilidad de cierre o condena, dos o tres puertas condenadas del mismo lado del mismo coche y puertas PMR. Conservar coche, lado, puertas afectadas y contexto del PMC. La fila de tres puertas remite a la nota 2 de p. 8. No mezclar con la fila de puerta de departamento. No convertir la tabla en resultado automático ni asignar prioridad a supuestos simultáneos sin revisión.

## 2. Qué pregunta resuelve cada entrada

Separar «¿corresponde condenar esta puerta?» de «¿dónde está el mecanismo de condena?». El acceso directo puede abrir la identificación visual. Una ayuda de localización no debe decidir el caso. Al entrar desde F03 conservar serie, coche, puerta, cabina, origen y estado del lazo.

| Entrada o estado | A · UT 500 y 550 | B · UT 600 | Diseño y duda |
|---|---|---|---|
| Puerta ya condenada | p. 5 | pp. 4, 6, 28–29 | Condición previa de autorización PMC para rearmar una puerta encontrada previamente condenada. Distinguir de error propio de identificación. AV-25 |
| Indicación de avería con lazo | pp. 5–6 §3.1.1 | p. 5 §3.1.1 | Caso general sin condena automática. El papel del PMC y las referencias a reset difieren. El aspa de COSMOS no basta para decidir |
| Cerrada que no abre | p. 6 §3.1.1.1 | p. 6 §3.1.1.1 | Excepción propia frente al caso general. Distinguir síntoma observado de un mensaje transitorio. Contrastar G pp. 17 y 49 |
| Averiada o no cierra, sin lazo | pp. 7–8, diagrama p. 7 | pp. 6–9, diagrama p. 8 | En B se comprueba si se mantiene el cierre en la rama manual. El lazo se comprueba al final, tras la condena y la señalización. AV-14 |
| Puerta desbloqueada | pp. 8–9, anexos 1–2 | pp. 9–11, anexos 1–2 | Referencia separada. No equivale a puerta condenada. El retorno recupera el estado de cierre y lazo del caso de origen |
| Desconectada o sin comunicación | pp. 10–11 §3.3 | pp. 12–13 §3.3 | Rama específica de condena en ambas fuentes. En 600 la pérdida de comunicación no prueba que la puerta haya dejado de funcionar. Distinguir cierre físico y lazo, y revisar conflicto con G p. 49 |
| Desencajada | p. 11 y anexo 4 | p. 14 y anexo 6 | Caso distinto de sujeción. Derivar a ficha propia pendiente, sin presentar la condena normal como respuesta |
| Lazo ausente tras la condena | pp. 7–8 | pp. 8–9 | Mantener esta salida diferenciada y revisar las restricciones de evacuación y retirada. No trasladar el final de una rama a todas las demás |
| Gestión posterior | p. 12 §3.5 | p. 15 §3.5 | Ambas fuentes contemplan información al PMC y gestión de retirada según D. No generar una decisión de circulación a partir del estado de un piloto |

**Criterio de navegación** — En consulta guiada preguntar únicamente lo que permita distinguir estas entradas. Las observaciones de cierre, posibilidad de apertura, comunicación y lazo son independientes y admiten «sin comprobar». Ante indicaciones contradictorias no elegir una rama. La vista clásica conserva todas las excepciones. En ambas, la consulta del anexo conserva el punto de origen. Si se llega directamente, no hay una decisión de servicio previa a la que volver.

## 3. Comparación física y visual

| Elemento | UT 500 | UT 550 | UT 600 |
|---|---|---|---|
| Composición del Aula | 4 o 5, R5 opcional | 4, sin R5 | 5, con R5 |
| Mecanismo documentado | A pp. 19–22, condena eléctrica y fijación mecánica de hojas | Mismas páginas. Confirmar imágenes representativas de 550 | B pp. 23–24, mecanismo de condena con puerta previamente cerrada |
| Acceso interior/exterior | A p. 20, dos vistas del mando eléctrico | Mismo anexo, sin asumir idéntica geometría | B pp. 23–24, trampilla interior y mando exterior |
| Bajo capota | A pp. 21–22, fijación de hojas, pictograma y final de carrera | Misma función documentada | B p. 31, interruptor de desconexión eléctrica. Por sí solo no excluye la puerta del lazo |
| Confirmación en cabina | A pp. 28–29, tabla 500 | A pp. 30–31, tabla 550 | B p. 26, rectángulo azul en COSMOS. Diferente del aspa de p. 5 |
| Señalización | A pp. 6 y 11, pegatinas en ambas caras cerca del pulsador | Igual referencia | B pp. 6 y 25, pegatinas en ambas caras e indicación roja permanente interior y exterior |
| Rearmes | A pp. 15–17, desbloqueo y posible confusión exterior | Igual referencia y contraste con C | B pp. 20–21, rearme del desbloqueo ligado al lado de origen. B pp. 28–29, rearme de condena desde cualquiera de los lados. Son mandos y condiciones diferentes |

**Dos comprobaciones críticas para el diseño de 600**. B p. 25 contempla falta de luz roja tras intentos de condena. B p. 35 incluye x918, avería de iluminación roja. No diagnosticar un microrruptor solo por el color. El anexo 7 también individualiza x913 y x914 con recomendación de condena. Revisar la prioridad frente al caso general de p. 5 y la diferencia entre x908 y ausencia de comunicación antes de crear enlaces por código.

## 4. Recursos encontrados y material realmente pendiente

| Recurso | Evidencia disponible | Trabajo pendiente |
|---|---|---|
| Puertas, coche y lado | [Catálogo](../../planos/catalogo.mjs), [interiores](../../planos/interiores.mjs) y [pruebas existentes](../../tests/planos.mjs) prevén seis desbloqueos por coche, 54 montajes en 500/550 y 30 en 600 | Verificar numeración física y orientación antes de mostrar puntos concretos. Cifras leídas en pruebas, no ejecutadas |
| Desbloqueo interior | [Modelo](../../models/desbloqueo-puertas.js) con dos variantes y [Prueba](../../catalogo/prueba.mjs) con tapa, bombín, palanca y rearme según variante. Pegatinas de desbloqueo de ambas familias | Contrastar A pp. 14–17 y B pp. 17–21. Identificar qué partes visuales coinciden con la condena sin reasignar una animación de desbloqueo |
| Condena 500/550 | A p. 20 fotos 4–5 interior/exterior. A pp. 21–22 fotos 6–9, contexto, mecanismo liberado, pictograma y accionado | Confirmar representatividad por serie y variantes. No se identificó ficha específica de fijación bajo capota. Priorizar ubicación general y detalle legible antes de modelar |
| Condena 600 | B pp. 23–26 fotos 12–16, mandos, pulsador y sinóptico. B pp. 28–29 fotos 17–18, rearme. B p. 31 foto 19, interruptor | Verificar vistas de contexto. Faltan vínculos específicos a trampilla, mando exterior e interruptor. El [pulsador existente](../../models/pulsador-puerta.js) representa activación verde, falta confirmar e incorporar estado rojo de condena |
| Señalización física | [STOP provisional](../../models/pegatinas/stop-provisional.webp), ficha `pegatina-fuera-de-servicio` en Pegatinas | Boceto para las tres series, sin montaje, dimensiones ni diseño real acreditados. Sustituir tras cotejo conservando el identificador |
| Pantallas | Tablas de A por serie y foto de COSMOS en B. M01 y M02 del [inventario inicial](material-frecuentes.md) | Confirmar mensajes legibles y capturas reales de 500 y 550. Revisar resolución de COSMOS. Registrar evidencia de diferencias por coche y revisar AV-16 solo en ramas de control eléctrico |

El archivo privado de fotos y los planos excluidos en AGENTS.md siguen sin auditar. Las ausencias anteriores se refieren al material identificado en el alcance revisado. No se ha evaluado la reproducción gráfica en navegador.

## 5. Acuerdos del propietario y ayudas provisionales

El propietario identifica la condena eléctrica de 500/550 con el bombín superior de llave T del cuadro de desbloqueo. Aprovechar el conjunto existente. La identificación del mando no valida la animación actual para esta función. Confirma llaves T y ausencia de particularidad en R5 de 500. No deducir que todos los mandos de 600 o todos los gráficos sean iguales. El pictograma citado en A p. 22, foto 8, es la indicación gráfica del sentido de giro junto al mecanismo bajo capota.

Incluir **rearme de puerta condenada** como consulta propia. Separar puerta encontrada ya condenada, confusión de puerta y rearme de desbloqueo. En 600 usar B pp. 4, 6 y 28–29. En 500/550 A p. 5 y C §7.01 no bastan para acreditar el proceso completo del conjunto mecánico actual. Mantener el detalle incompleto y no invertir automáticamente la secuencia de condena. Puerta desencajada queda para otro caso. Sin métodos de experiencia por ahora. No revisar Fotos/ ni exigir acceso al tren para continuar.

| Reserva visual | Representación provisional para los bocetos | Sustitución futura |
|---|---|---|
| F01-V1 · 500/550 interior | Modelo existente como referencia del cuadro, etiqueta «Llave T superior» | Encuadre verificado y estado específico de condena |
| F01-V2 · 500/550 exterior y capota | Dos tarjetas distintas con referencias A fotos 5 y 6–9 | Contexto exterior, detalle de la fijación y pictograma comprobados |
| F01-V3 · 600 | Tarjetas separadas para trampilla, mando exterior e interruptor, B fotos 12–14 y 19 | Vistas verificadas de cada elemento |
| F01-V4 · Indicaciones | Rótulos documentales por serie con referencia a A pp. 28–31 y B fotos 15–16 | Pantallas y pulsador con estados contrastados |
| F01-V5 · Señalización | STOP provisional en galería | Imagen real y dimensiones |
| F01-V6 · Rearme | Referencia B fotos 17–18 para 600. Para 500/550 indicar detalle pendiente | Fuente y vistas específicas por familia |

Cada reserva es una previsión de diseño. Mantener visible «Provisional» o «Imagen pendiente» en las dos vistas. No usar ubicaciones, flechas de giro, estados de mando o maniobras inventadas. Si una ayuda es imprescindible para interpretar una acción, su ausencia deja esa rama fuera de servicio.

**Diseño disponible** — [Cuaderno de 30 pantallas](F01-pantallas.pdf) y [recorridos guiados y clásicos](F01-recorridos.md). Revisar con el propietario antes de implementar. AV-25, AV-26 y AV-27 siguen abiertos.
