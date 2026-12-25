# Criterios de diseño de Averías (lecciones de Averías 1 vs. Averías 2)

[Plan maestro](README.md) · [Seguimiento](seguimiento.md) · [F01 Condena](F01-condena.md)

Esta guía resume por qué el primer prototipo (**Averías 1**, `averias.html`) no cumple el objetivo operativo y por qué la segunda propuesta (**Averías 2**, `averias2.html`) define la línea correcta para el sistema de resolución de averías de MetroEdu.

## 1. Por qué Averías 1 no cumple el objetivo

1. **Meta-lenguaje en lugar de acciones claras:** los textos describen el PDF en tercera persona (*«El diagrama distingue…»*, *«El procedimiento contempla…»*, *«La pregunta corresponde a la rama…»*) en lugar de decir qué comprobar y qué hacer. En cabina, eso obliga a traducir mentalmente el texto antes de actuar.
2. **Una «Clásica» que no es un procedimiento clásico:** vuelca en lista los mismos micro-nodos del cuestionario guiado, con enlaces cruzados que saltan arriba y abajo. Se pierde el orden real del documento, los diagramas de decisión y las tablas de averías TIM/COSMOS.
3. **Ruido visual y mezcla de severidades:** casi cada tarjeta lleva la misma caja ámbar de aviso. Se mezclan advertencias críticas de seguridad o autorizaciones del PMC con notas internas del proyecto (*gráfico provisional*, *modelo 3D no simula condena*, *consulta incompleta*).
4. **Fricción en móvil vertical:** exceso de barras apiladas, panel lateral forzado debajo del contenido y un dibujo SVG genérico repetido que ocupa espacio sin aportar información distinta en cada paso.

## 2. Por qué Averías 2 va en la línea correcta

1. **Tono directo y accionable:** frases cortas en imperativo (*«Comprueba…»*, *«Acciona…»*, *«Coloca…»*) y pasos numerados con círculo de paso. Se entiende de un vistazo bajo presión.
2. **Dos modos realmente útiles y complementarios:**
   - **Guiada:** entrada directa por síntoma real (6 tarjetas claras según la serie), una decisión por pantalla, historial clicable para rectificar, acceso a anexos en modal sin perder el paso y botón `Ver en Clásica ›` que lleva al apartado exacto.
   - **Clásica:** documento continuo fiel al procedimiento real (`1`, `2`, `3`, `3.1`–`3.5` y todos los anexos), con índice desplegable, búsqueda en vivo, **diagramas de flujo verticales** legibles en móvil y **tablas filtrables** completas (TIM y COSMOS).
3. **Prioridad real a móvil vertical:** botones táctiles amplios (`≥ 44–54 px`), cero desbordamiento horizontal en `390px`, cabecera compacta y contraste claro en temas claro y oscuro.
4. **Interfaz limpia de referencias a PDFs:** códigos internos (`98-MM-PR-083`, `13-MM-PR-121`, `08-MM-PR-136`, etc.), versiones, fechas y números de página **se conservan en los datos y en `docs/averias/`** para trazabilidad y futuras actualizaciones, pero **no se muestran en la interfaz**.
5. **Separación visual de mensajes:**
   - **Crítico (rojo):** parada inmediata, prohibición de By-Pass, evacuación o riesgo de golpe en andén.
   - **PMC / Precaución (ámbar):** avisos obligatorios y autorizaciones previas del PMC.
   - **Éxito / Normalizado (verde):** cierre o comprobación completada.
   - **Nota de prototipo (borde discontinuo discreto):** exclusivamente para límites del piloto, sin competir con la seguridad.
6. **Documentos y Criterios de retirada prácticos:** acceso directo sin iniciar una avería, con buscador instantáneo, chips de un toque (`Puertas`, `RI`, `RFT`, `RFJ`, `Fosa`), selector por sistema y notas desplegables.

## 3. Reglas obligatorias para futuras averías (`F03`, `F02`, `F04`, `F05`…)

- Redactar **siempre** en lenguaje operativo directo (qué comprobar, qué accionar, qué verificar después).
- Guardar códigos, ediciones, páginas y discrepancias **solo en comentarios/campos internos y en `docs/averias/`**, nunca en rótulos ni etiquetas visibles para el usuario.
- **Las vistas guiadas no deben contener ninguna referencia a documentos ni a secciones/apartados** (ni códigos de PDF, ni páginas, ni numeración tipo `§3`, `3.1` o `3.1.1.1`). La numeración de apartados se conserva **únicamente en la vista Clásica** como espejo de la estructura del procedimiento original.
- Implementar el modo **Clásico** como un procedimiento estructurado y continuo (con su diagrama de flujo y sus tablas filtrables si el original los tiene), **nunca** como un listado plano de preguntas de la guiada.
- Diseñar y probar **primero en móvil vertical** (`390×844`, `scrollWidth <= innerWidth`), verificando después tablet y escritorio.
- Reservar las cajas rojas y ámbar exclusivamente para seguridad operativa y condiciones PMC; los avisos de estado del prototipo van discretos.
- Permitir abrir anexos y ayudas en modal sin perder el punto de consulta actual ni reiniciar el recorrido.
- **Anexos separados entre Clásica y Guiada:** la vista **Clásica** (incluidos sus anexos) es siempre un reflejo fiel del Libro de Averías / procedimiento original. Los **anexos abiertos desde la vista Guiada** deben mantenerse en estructuras independientes para poder adaptarlos, resumirlos o mejorarlos sin alterar nunca la vista Clásica.
