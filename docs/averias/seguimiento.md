# Seguimiento de Averías

[Plan maestro](README.md) · [Contrato de contenido](contenido.md) · [Registro de problemas](problemas.md) · [Criterios de diseño](criterios-diseno.md)

## Estado actual

- **Módulo activo ([averias.html](../../averias.html)):** prototipo funcional en pruebas (no validado para servicio) integrado en la navegación principal y en la edición instalable (`edicion.js`).
- **Puertas (F01):** modos **Guiada** y **Clásica** para UT 500, UT 550 y UT 600, con 12 ilustraciones WebP extraídas en `manual/figuras/`. Incluye `No abre ninguna puerta` como primer síntoma en Guiada, la rama de puerta «no comunica» (`?`) en UT 600 (intentar reset primero y condenar si persiste; discrepancia registrada en `datos/revisiones.mjs`) y esquema simplificado de coches con tiradores de emergencia y zona PMR.
- **Códigos (TIM / COSMOS):** vista filtrable por serie, temática (`Puertas` disponible) y tipo de aviso, accesible desde Documentos y desde Guiada.
- **Documentos y Criterios de retirada:** acceso directo a procedimientos y tabla de retirada con 40 supuestos y 4 notas filtrables por serie/configuración, sistema y `RI`/`RFT`/`RFJ`/`Fosa`.
- **Pendientes unificados:** la pestaña **Pendientes** comparte fuente única con `revisiones.html` en [datos/revisiones.mjs](../../datos/revisiones.mjs) (`Todos`, `Aula y 3D`, `Averías`).
- **Ayudas 3D integradas:**
  - Localizador 3D de puertas sobre la unidad/coche ([planos/escena.mjs](../../planos/escena.mjs)).
  - Cuadro de desbloqueo 3D interactivo ([averias-cuadro3d.mjs](../../averias-cuadro3d.mjs)).
  - Visor rápido de armario BT 3D real navegable con selector de coche `M | N | R` y resalte de térmicos o grupos ([averias-bt3d.mjs](../../averias-bt3d.mjs)).
  - Visor rápido de pupitre UT 500 (`Piloto PUERTAS`, `By-Pass de Tracción`) y piezas aisladas (`Selector EM`) ([averias-pupitre3d.mjs](../../averias-pupitre3d.mjs)).

## Cola y pendientes activos

- **Caso activo · [F01 Condena y rearme](F01-condena.md):** comparar con [30 pantallas estáticas](F01-pantallas.pdf) y [mapa de recorridos](F01-recorridos.md). Pendientes de validación técnica: AV-25, AV-26, AV-27, detalle mecánico de UT 500/550 y recursos físicos definitivos. No revisar `Fotos/`.
- **Cola de casos:** `F01 condena → F03 lazo de tracción → F02 lazo de urgencia → F04 ATP leve → F05 ATP fatal → resto del manual`. Los códigos de inventario se conservan. Se consulta una dependencia de otro caso solo cuando haga falta.
- **Buscador de códigos IRIS, COSMOS y TIM con saltos:** ampliar más allá de Puertas y enlazar cada código o mensaje verificado directamente con sus guías (guiada y clásica), procedimientos y soluciones.
- **Escena conjunta panel + puerta 3D (F01):** sustituir la puerta esquemática de [averias-cuadro3d.mjs](../../averias-cuadro3d.mjs) por una puerta realista (o reutilizar el modelo de puerta de viajeros) y permitir vistas combinadas panel + puerta.

## Ciclo que se repite por avería

| Etapa | Evidencia para cerrarla |
|---|---|
| 1 · Fuentes | Edición, alcance, páginas, anexos y contradicciones registrados |
| 2 · Recorrido | Entradas, preguntas, estados desconocidos, excepciones, retornos y resultados trazables |
| 3 · Series | Diferencias 500, 550 y 600, composición, cabina y modificaciones pertinentes |
| 4 · Material | Montajes, modelos, fotos y pantallas contrastados. Lista concreta de ausencias y candidatos |
| 5 · Revisión conjunta | Dudas consultadas, respuestas registradas y aportaciones prácticas diferenciadas |
| 6 · Recursos y diseño | Bocetos guiado y clásico, ayudas esenciales verificadas y mejoras opcionales priorizadas |
| 7 · Implementación | Integrar motor común, búsqueda, ayudas y edición instalable de forma incremental |
| 8 · Pruebas y cierre | Probar variantes y retorno, actualizar estado vigente, cobertura, limitaciones y pendientes |

Cerrar cuanto se pueda dentro del caso activo. Si falta evidencia, registrar el bloqueo por rama y seguir con lo independiente. Una mejora estética pendiente no impide cerrar el contenido. Un conflicto crítico deja la rama fuera del uso operativo. Distinguir cierre documental, implementación comprobada y autorización de servicio.

El [inventario inicial](inventario-frecuentes.md) y los [lotes](material-frecuentes.md) son referencias de partida. La ficha de cada caso recoge su estado vigente. La retirada del lector `manual/` requiere verificar dependencias y cobertura antes de completarla. Formación y editor quedan para después. Publicar requiere petición expresa.

## Comprobaciones

- Validar identificadores, fuentes, destinos, condiciones, advertencias, salidas desconocidas, llamadas y retornos. Detectar rutas sin salida, conflictos, bucles involuntarios y recursos esenciales ausentes.
- Probar las cuatro composiciones en las dos orientaciones, cambios de contexto, búsqueda por etiquetas y accesos que entren directamente en una rama.
- Verificar móvil estrecho, escritorio, ambos temas, pérdida de red, WebGL no disponible, interrupción de sesión y actualización de edición.
- Comprobar que una discrepancia no genera una instrucción automática, que se ve la procedencia de cada ayuda y que los métodos de experiencia no se confunden con protocolo.
- Aplicar los niveles de prueba de [AGENTS.md](../../AGENTS.md) según el cambio. Las pruebas de software no acreditan la validez ferroviaria.

> Este documento refleja únicamente el estado vigente y la cola de trabajo. No añadir entradas de histórico de cambios.
