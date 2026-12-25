# Criterios de diseño de Averías

[Plan maestro](README.md) · [Seguimiento](seguimiento.md) · [F01 Condena](F01-condena.md)

Este documento fija los principios y reglas de diseño vigentes para el módulo [Averías](../../averias.html).

## 1. Principios de diseño vigentes

1. **Tono directo y accionable:** frases cortas en imperativo (*«Comprueba…»*, *«Acciona…»*, *«Coloca…»*) y pasos numerados con círculo de paso. Se entiende de un vistazo bajo presión.
2. **Dos modos complementarios:**
   - **Guiada:** entrada directa por síntoma real, una decisión por pantalla, historial clicable para rectificar, acceso a anexos y ayudas 3D en modal sin perder el paso, y botón `Ver en Clásica ›` únicamente en pasos con apartado equivalente en el manual.
   - **Clásica:** documento continuo fiel al procedimiento real (`4. Puertas` y sucesivos capítulos), con índice desplegable, búsqueda en vivo, ilustraciones WebP ampliables y tablas filtrables.
3. **Prioridad real a móvil vertical:** botones táctiles amplios (`≥ 44–54 px`), cero desbordamiento horizontal en `390px`, cabecera compacta y contraste claro en temas claro y oscuro.
4. **Interfaz limpia de referencias a PDFs:** códigos internos (`98-MM-PR-083`, `13-MM-PR-121`, `08-MM-PR-136`, etc.), versiones, fechas y números de página **se conservan en los datos internos y en `docs/averias/`** para trazabilidad, pero **no se muestran en la interfaz**.
5. **Separación visual de mensajes:**
   - **Crítico (rojo):** parada inmediata, prohibición de By-Pass, evacuación o riesgo de golpe en andén.
   - **PMC / Precaución (ámbar):** avisos obligatorios y autorizaciones previas del PMC.
   - **Éxito / Normalizado (verde):** cierre o comprobación completada.
   - **Nota de prototipo (borde discontinuo discreto):** exclusivamente para límites del piloto, sin competir con la seguridad.
6. **Consulta directa (Documentos, Códigos, Retirada y Pendientes):**
   - Acceso directo sin iniciar una avería, con buscador instantáneo, filtros de un toque (`Puertas`, `RI`, `RFT`, `RFJ`, `Fosa`), selector por sistema y notas desplegables.
   - **Pendientes** consume la fuente compartida [datos/revisiones.mjs](../../datos/revisiones.mjs) con `revisiones.html`.
7. **Ayudas 3D integradas y eficientes:** las vistas 3D (puerta en el tren, cuadro de desbloqueo, armario BT real y pupitre) se abren en modal bajo demanda, liberan recursos GPU al cerrar y detienen sus bucles de animación al llegar a reposo.

## 2. Reglas obligatorias para nuevas averías (`F03`, `F02`, `F04`, `F05`…)

- Redactar **siempre** en lenguaje operativo directo (qué comprobar, qué accionar, qué verificar después).
- Guardar códigos, ediciones, páginas y discrepancias **solo en comentarios/campos internos y en `docs/averias/`**, nunca en rótulos ni etiquetas visibles para el usuario.
- **Las vistas guiadas no deben contener referencias a documentos ni a secciones/apartados** (ni códigos de PDF, ni páginas, ni numeración tipo `§3`, `3.1` o `3.1.1.1`). La numeración de apartados se conserva **únicamente en la vista Clásica** como espejo de la estructura del procedimiento original.
- Implementar el modo **Clásico** como un procedimiento estructurado y continuo, **nunca** como un listado plano de preguntas de la guiada.
- Diseñar y probar **primero en móvil vertical** (`390×844`, `scrollWidth <= innerWidth`), verificando después tablet y escritorio.
- Reservar las cajas rojas y ámbar exclusivamente para seguridad operativa y condiciones PMC; los avisos de estado del prototipo van discretos.
- Permitir abrir anexos y ayudas en modal (incluidas ilustraciones ampliables sobre un anexo) sin perder el punto de consulta actual ni reiniciar el recorrido.
- **Anexos en `averias-datos.js`:** `ANEXOS_500` y `ANEXOS_600` se comparten mientras coincidan en contenido; solo se creará una variante separada para Guiada si su texto o presentación difiere realmente de la vista Clásica, preservando siempre la fidelidad de Clásica al manual original.
