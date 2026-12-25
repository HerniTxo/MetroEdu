# Seguimiento de Averías

[Plan maestro](README.md) · [Contrato de contenido](contenido.md) · [Registro de problemas](problemas.md)

## Punto de reanudación

**Caso activo · [F01 Condena y rearme](F01-condena.md)** — [Prototipo funcional](../../averias.html) listo para pruebas del propietario. Comparar con [30 pantallas estáticas](F01-pantallas.pdf) y [mapa de recorridos](F01-recorridos.md). No avanzar a F03. No revisar Fotos/. Faltan validación técnica, detalle mecánico AV-25, AV-26, AV-27, recursos físicos definitivos e integración en la edición instalable.

**Cola acordada** — F01 condena → F03 lazo de tracción → F02 lazo de urgencia → F04 ATP leve → F05 ATP fatal → resto del manual progresivamente. Los códigos de inventario se conservan. Se consulta una dependencia de otro caso cuando haga falta, sin abrir en paralelo todo su capítulo.

**Pendiente transversal · Buscador de códigos IRIS y COSMOS** — Crear un buscador sobre los listados de averías de IRIS y COSMOS (y TIM donde corresponda) para identificar cada avería por código o mensaje y enlazar directamente con las guías guiada y clásica, procedimientos y soluciones verificadas. Actualmente el listado es solo informativo y no permite saltar a procedimientos ni soluciones. Sin programar aún.

**Pendiente visual · Escena conjunta panel + puerta 3D (F01)** — Sustituir más adelante la puerta esquemática de la escena inicial del cuadro 3D por una puerta más realista (o reutilizando el modelo 3D de puerta de viajeros existente), y prever vistas combinadas de panel + puerta a la vez para mostrar qué ocurre en la puerta al manipular los mandos del cuadro. Sin programar aún.

## Ciclo que se repite por avería

| Etapa | Evidencia para cerrarla |
|---|---|
| 1 · Fuentes | Edición, alcance, páginas, anexos y contradicciones registrados |
| 2 · Recorrido | Entradas, preguntas, estados desconocidos, excepciones, retornos y resultados trazables |
| 3 · Series | Diferencias 500, 550 y 600, composición, cabina y modificaciones pertinentes |
| 4 · Material | Montajes, modelos, fotos y pantallas contrastados. Lista concreta de ausencias y candidatos |
| 5 · Revisión conjunta | Dudas consultadas, respuestas registradas y aportaciones prácticas diferenciadas |
| 6 · Recursos y diseño | Bocetos guiado y clásico, ayudas esenciales verificadas y mejoras opcionales priorizadas |
| 7 · Implementación cuando se solicite | Primer caso como piloto del motor común. Integrar búsqueda, portada, ayudas y edición local de forma incremental |
| 8 · Pruebas y cierre | Probar las variantes y el retorno, anotar evidencias, cobertura, limitaciones y pendientes antes del siguiente caso |

Cerrar cuanto se pueda dentro del caso activo. Si falta evidencia, registrar el bloqueo por rama y seguir con lo independiente. Una mejora estética pendiente no impide cerrar el contenido. Un conflicto crítico deja la rama fuera del uso operativo. Distinguir cierre documental, implementación comprobada y autorización de servicio.

El [inventario inicial](inventario-frecuentes.md) y los [lotes](material-frecuentes.md) son referencias de partida. La ficha de cada caso recoge los avances. La sustitución del lector requiere verificar dependencias y cobertura antes de retirarlo. Formación y editor quedan para después. Publicar requiere petición expresa.

## Comprobaciones para la futura implementación

- Validar identificadores, fuentes, destinos, condiciones, advertencias, salidas desconocidas, llamadas y retornos. Detectar rutas sin salida, conflictos, bucles involuntarios y recursos esenciales ausentes.
- Probar las cuatro composiciones en las dos orientaciones, cambios de contexto, búsqueda por etiquetas y accesos que entren directamente en una rama.
- Verificar móvil estrecho, escritorio, ambos temas, pérdida de red, WebGL no disponible, interrupción de sesión y actualización de edición.
- Comprobar que una discrepancia no genera una instrucción automática, que se ve la procedencia de cada ayuda y que los métodos de experiencia no se confunden con protocolo.
- Aplicar los niveles de prueba de [AGENTS.md](../../AGENTS.md) según el cambio. Registrar resultados y limitaciones. Las pruebas de software no acreditan la validez ferroviaria.

## Historial de decisiones

**25/12/2026 · Armario BT 3D real navegable, corrección By-Pass y contraste de pilotos** — Sustituido el esquema HTML simplificado de térmicos BT por el visor rápido 3D real ([averias-bt3d.mjs](../../averias-bt3d.mjs)), que aísla el coche (`M` / `N` / `R`), hace zoom al armario BT, abre la puerta en 3D y muestra el panel real de térmicos con `navegarPanel` (zoom, arrastre y botón `Ajustar`), resaltando el térmico o grupo objetivo. Corregido `By-Pass de Tracción` en [averias-pupitre3d.mjs](../../averias-pupitre3d.mjs) (búsqueda por `userData.elementoPupitre` en lugar de `.name`). Aumentado el contraste entre pilotos encendidos y apagados en [models/piloto.js](../../models/piloto.js).

**25/12/2026 · Visor rápido BT/3D, enlaces en Guiada y lista unificada Revisiones/Pendientes** — Unificados **Revisiones** (Aula) y **Pendientes** (Averías) en la única fuente [datos/revisiones.mjs](../../datos/revisiones.mjs) con 3 ámbitos (`Todos`, `Aula y 3D`, `Averías`; 24 entradas en total): `revisiones.html` abre en `Aula y 3D` y `averias.html` → `Pendientes` abre en `Averías`. Incorporado el visor rápido unificado con botón `Cerrar` abajo a la derecha para térmicos de **Armario BT** (con selector de coche `M | N | R` cuando aplica y resalte de grupo `51Q01–51Q03` y `46Q01–46Q03`), **By-Pass de Tracción** y **Piloto PUERTAS** en pupitre UT 500, y **Selector EM** (pieza aislada de catálogo con ubicación pendiente). Actualizado el texto de `4.2` / `desconectada` en UT 600 a «térmico de puertas» vinculado a `51Q01–51Q03`. Conservado el esquema simplificado de coches con tiradores de emergencia y zona PMR.

**25/12/2026 · Ilustraciones WebP del Manual, nueva Clásica, buscador de Códigos y ajustes de Guiada** — Extraídas 12 ilustraciones del capítulo 4 (`4.6` y `4.7`) de `manual/original.pdf` a `manual/figuras/*.webp` (6,6–18,5 KB c/u, incluidas en `tools/edicion.mjs`) con ampliación en modal. Rediseñada desde cero la vista **Clásica** de Puertas para reflejar el capítulo 4 del Manual oficial (`UT 500-550` / `UT 600`), ocultando `Ver en Clásica ›` en pasos de Guiada sin equivalente en el Manual. Incorporado `4.1 No abre ninguna puerta` (un lado / un coche) como primer síntoma en Guiada. Ajustada la rama «no comunica» (`?`) de UT 600 para intentar reset primero y si persiste condenar, registrando la discrepancia en Pendientes (`criterio-no-comunica-600`). Creada la vista dedicada **Códigos de averías (TIM / COSMOS)** filtrable por serie y temática (`Puertas` disponible), accesible desde Documentos y desde Guiada.

**25/12/2026 · Eliminación de Averías 1, promoción a Averías definitiva y pestaña Pendientes** — Eliminado por completo el antiguo apartado Averías 1 (`averias-contenido.js` y sus HTML/JS/CSS previos). Promovido Averías 2 a la sección definitiva **«Averías»** (`averias.html`, `averias.js`, `averias.css`, `averias-datos.js`, `averias-cuadro3d.mjs`, `averias-pupitre3d.mjs`) y actualizadas las referencias en `navegacion.mjs` y `planos/visor.mjs`. Añadida la pestaña **«Pendientes»** en la cabecera junto a **«Documentos»** para registrar paneles, pegatinas, emuladores, escenas 3D y funcionalidades por incorporar (10 entradas iniciales). Actualizado `tests/averias.cjs` para validar la nueva sección.

**25/12/2026 · Regla de diseño: anexos independientes en Guiada y Clásica** — Separados estructuralmente los anexos de Guiada (`ANEXOS_500_GUIADA`, `ANEXOS_600_GUIADA`) de los de Clásica (`ANEXOS_500`, `ANEXOS_600`). Clásica permanece siempre como reflejo fiel del Libro de Averías original; los anexos de Guiada parten del mismo contenido base pero pueden evolucionar por separado. Archivos afectados: [criterios-diseno.md](criterios-diseno.md), [seguimiento.md](seguimiento.md), [averias-datos.js](../../averias-datos.js) y [averias.js](../../averias.js).

**25/12/2026 · Nota de diseño: escena conjunta panel + puerta 3D** — Anotado como pendiente visual de F01/Averías 2: la puerta esquemática inicial de `averias2-cuadro3d.mjs` deberá evolucionar hacia una puerta más realista (o reutilizar el modelo 3D de puerta de viajeros existente) y admitir escenas donde se vean el panel y la puerta a la vez para mostrar el efecto sobre la puerta al manipular los mandos. Archivo afectado: [seguimiento.md](seguimiento.md). Sin cambios de código.

**25/12/2026 · Planificación: buscador de códigos IRIS y COSMOS** — Añadido al plan maestro y al seguimiento como pendiente transversal. Motivo: el listado actual de averías es solo informativo por texto y no permite acceder a guías, procedimientos ni soluciones vinculadas a cada código. Se mantiene la exigencia de verificar cada vínculo código ↔ procedimiento con fuentes técnicas (sin inferencias por coincidencia textual). Archivos afectados: [README.md](README.md) y [seguimiento.md](seguimiento.md). Sin cambios de código.

**25/12/2026 · Averías 2 (edición 51)** — Creado el apartado paralelo `averias2.html` centrado en Puertas (UT 500, 550 y 600) y Documentos/Retirada con prioridad en móvil vertical, tono directo, Clásica fiel con diagramas y tablas filtrables, y sin referencias visibles a códigos de PDF ni números de página (conservados internamente y en `docs/averias/`). Documentadas las conclusiones en [criterios-diseno.md](criterios-diseno.md).

**25/12/2026 · Primer piloto local** — Navegación desde el Aula y entrada independiente a Documentos. Tabla de 40 supuestos de retirada y 4 notas indexadas, con filtros por columnas impresas. Las excepciones no se reclasifican automáticamente. Puertas cubre los apartados de F01, no los dos manuales completos. Los originales quedan fuera del prototipo. Validación con test:fast y tests/averias.cjs (Playwright local). Sin publicación ni sustitución del lector antiguo.

**25/12/2026 · Diseño F01** — Maqueta documental de 10 láminas y 30 vistas. Revisados diagramas A p. 7 y B p. 8. Corregida la distinción entre estabilidad del cierre y lazo posterior en 600. Sin programación ni pruebas funcionales.

**25/12/2026 · F01** — A y B confirmados como base disponible. D archivado en la biblioteca local con copia verificada. AV-27 registra discrepancia de edición. Ficha STOP provisional en Pegatinas sin montaje. Pasan test:catalogo y comprobación específica de encuadre en 3D y Prueba a tres tamaños.

**25/12/2026 · Cambio acordado** — Sustituir el avance por capítulos completos por ciclos por avería. F01 como primer piloto. Revisados documentos específicos de puertas, material gráfico incorporado en ellos y referencias del Aula. Pendientes en la ficha F01 y el registro AV. Sin cambios de aplicación.

**25/12/2026** — Primer bloque de fase 1. Contrastados el PDF original, figuras de puertas y ATP, fichas, montajes y cuadros. Separada la pérdida de códigos de F04 y F05. Registrados destinos dudosos sin forzar equivalencias. El archivo privado de fotos sigue sin auditar.

**Acuerdo inicial del propietario** — Prioridad al servicio real, formación posterior. Portada del Aula, pruebas públicas, serie como entrada y composición contextual. Dos vistas, búsqueda por términos y etiquetas, cinco accesos frecuentes, esquema invertible, interfaz documental adaptativa, ayudas progresivas y animaciones voluntarias. Un único responsable del proyecto. Se excluyen los anexos generales indicados en el plan.

Para futuras entregas añadir fecha, decisión o avance, motivo, evidencia, archivos afectados, comprobaciones y siguiente tarea. Mantener actualizado el punto de reanudación.
