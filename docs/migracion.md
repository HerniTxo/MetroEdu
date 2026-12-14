# Registro de migración a MetroEdu 2.0

Rama codex/metroedu-2. Base a4fa90a. Lee [arquitectura](arquitectura.md), [desarrollo](desarrollo.md) y [las reglas raíz](../AGENTS.md). Trabaja en esta rama y publica en main cuando lo pida el usuario. La numeración siguiente corresponde a la migración 2.0 y es independiente de las fases históricas de [visor](visor.md).

## Estado y criterios de cierre

| Fase | Estado | Entrega y comprobación |
| --- | --- | --- |
| 0. Acuerdos | Completa | Arquitectura, reglas, secuencia de trabajo y pruebas documentadas. |
| 1. Datos | En curso | Biblioteca, geometría exterior y manual usan datos/contenidos.mjs. Completar interiores, encuadres y resolución de recursos. Probar subruta, fallo de red y datos inválidos. |
| 2. Motor | Iniciada | URL de Three.js unificada. Extraer cámara, materiales, ciclo de dibujo y gestos de catalogo.js, planos/escena.mjs y planos/preview.mjs. Verificar una sola sesión gráfica en la navegación persistente. |
| 3. Objetos | Pendiente | Separar definición, montaje, componentes estables y estado individual. Probar dos puertas y pulsadores independientes. |
| 4. Estudio | Pendiente | Adoptar motor compartido y conservar notas, capturas, encuadres y aprobaciones de versiones anteriores. |
| 5. Biblioteca | Pendiente | Convertir velocímetro, voltímetro, esfuercímetro, presiones y botonera. Integrar inversores. Verificar las 22 fichas y retirar frontales duplicados. |
| 6. Trenes | Iniciada | Entrada principal en 3D. Sustituir SVG interactivos por cámaras y retirar cotas visibles. Verificar cuatro composiciones y destinos antiguos. |
| 7. Cuadros | Iniciada | Selección sin conmutación implementada. Sustituir cuerpos SVG por geometría 3D frontal y probar teclado, tacto y enlaces a térmicos. |
| 8. Navegación | Pendiente | Cabecera común, historial y página de originales. Auditar enlaces a imágenes y PDF. |
| 9. Búsqueda | Pendiente | Generar índices, agrupar montajes y verificar la matriz de relevancia descrita en arquitectura. |
| 10. Manuales | Pendiente | Resolver referencias estables sin perder la lectura. Validar contenidos existentes y conservar ilustraciones. |
| 11. Instalación | Pendiente | PWA, descarga local selectiva y actualizaciones verificables. Comprobar recuperación tras interrupción. |
| 12. Validación | Pendiente | Ejecutar ambas suites, medir red, memoria y renderizado en escritorio y móvil. Verificar publicación y versión. |

## Punto de reanudación

Validación inicial del 14/12/2026. Pasaron npm.cmd test, node tests/estudio.cjs y git diff --check. En Node se comprobó el proveedor con respuestas simuladas para subruta /MetroEdu/, versión de recursos, formato incorrecto, HTTP 404 y clave desconocida. Chromium comprobó 27 capítulos, 22 fichas y cuatro composiciones. La prueba heredada de planos estimó 46 672 bytes gzip al abrir el plano y 195 283 adicionales para el 3D. Medir aparte la nueva entrada directa al tren. Falta la comprobación en móvil físico.

Las importaciones de interiores pendientes están en planos/cabina.mjs, interiores.mjs, puerta.mjs y trenes.mjs. Los encuadres se leen en catalogo.js, planos/escena.mjs y estudio/app.mjs.

El siguiente cambio es cerrar la fase 1. Localiza las importaciones JSON directas en planos, catalogo.js y estudio. Identifica también los consumidores Node de crearCatalogo antes de modificar su firma. Mantén las solicitudes de notas y escritura de encuadres en el estudio local. Las entradas index.html y Aula Técnica.html usan entrada.mjs. La visita directa a planos.html conserva el recorrido heredado hasta la fase 6. Los SVG originales son fuentes y deben conservarse.

Ejecuta npm.cmd start desde la raíz y, en otra terminal PowerShell con PLAYWRIGHT_BROWSERS_PATH=0, npm.cmd test y node tests/estudio.cjs. El servidor de desarrollo recarga con cada escritura, por lo que hay que terminar las ediciones antes de ejecutar la suite. El estudio de prueba crea su propia carpeta temporal. Para comprobar manualmente el estudio usa npm.cmd run estudio. Ver [validación del estudio](estudio/validacion.md).

Al terminar cada entrega registra los resultados, cambios parciales y el próximo paso aquí. Antes de retirar una prueba basada en SVG, añade la comprobación funcional equivalente del modelo o de la cámara de destino.
