# MetroEdu · Aula Técnica

Visor educativo 3D en web estática para explorar trenes CAF de Metro Bilbao (armarios, cuadros técnicos y componentes).

## Mapa del proyecto
- `planos/`: visor 3D principal (`planos.html`, `visor.mjs`), puertas, encuadres y láminas.
- `averias.html`, `averias.js`, `averias.css`, `averias-datos.js`, `averias-retirada.js`, `averias-bt3d.mjs`, `averias-cuadro3d.mjs`, `averias-pupitre3d.mjs`: módulo de Averías (guías de puertas, códigos TIM/COSMOS, documentos, criterios de retirada, pendientes y visores 3D integrados).
- `models/`: catálogo de fichas (`elementos.json`), pegatinas WebP (`models/pegatinas/`) y constructores 3D de biblioteca.
- `motor/`: motor gráfico compartido y utilidades Three.js.
- `catalogo/`: Catálogo 3D de piezas (`index.html`, `app.mjs`, `visor.mjs`, `prueba.mjs`, `referencias.mjs`).
- `datos/`: proveedores de contenidos, búsqueda, interiores, revisiones unificadas (`revisiones.mjs`) y registro local de modelos.
- `manual/`: lector de consulta de la guía `16-FR-MN-001` e ilustraciones (`manual/figuras/`), pendiente de sustitución por Averías.
- `tests/` y `tools/`: pruebas, comprobación de contenidos y generador de edición sin conexión (`edicion.mjs`).

## Exclusiones de búsqueda y lectura
- **No buscar ni leer completos** salvo petición explícita: `node_modules/`, `vendor/`, `edicion.js` (autogenerado), `Fotos/`, `Planos_3D_coches/`, `Planos_Interiores_3D/`, `planos/laminas/` y `manual/guia.json`.
- En archivos largos (`catalogo/app.mjs`, `planos/referencia.json`, JSONs grandes), usar búsqueda puntual (`rg`) y lectura por rangos de líneas.

## Documentación bajo demanda (NO leer al inicio)
Consulta únicamente el archivo que corresponda al área modificada:
- [Plan maestro de Averías](docs/averias/README.md): antes de trabajar en Averías o en la sustitución del lector, consulta el plan y su [seguimiento](docs/averias/seguimiento.md). Registra dudas y discrepancias en [problemas](docs/averias/problemas.md). Distingue protocolo, experiencia y material pendiente. El plan no autoriza por sí solo programar, retirar el lector ni publicar.
- [docs/modelado-desde-fotos.md](docs/modelado-desde-fotos.md): al recibir fotos para incorporar una pieza o un panel 3D desde Codex Cloud.
- [docs/arquitectura.md](docs/arquitectura.md): contratos globales, acceso a datos y renderizado.
- [docs/objetos-catalogo.md](docs/objetos-catalogo.md): al crear o modificar fichas de `catalogo.html` o `models/elementos.json`.
- [docs/desarrollo.md](docs/desarrollo.md): configuración de entorno, servidor local y pruebas.
- Docs por módulo en `docs/` (`motor-3d.md`, `componentes-3d.md`, `biblioteca-3d.md`, `trenes-3d.md`, `cuadros-3d.md`, `navegacion-2.md`, `busqueda.md`, `manuales-interactivos.md`, `instalacion.md`): solo si la tarea toca ese módulo.

## Reglas no evidentes
- **Composiciones de objetos:** si un objeto tiene varias composiciones, su ficha debe permitir elegir cada una directamente.
- **Controles de las fichas:** añade solo las opciones que el usuario haya pedido para ese objeto. Conserva los controles comunes de navegación y cámara. La edición de color, rótulos, tarjetas y otros mandos específicos debe habilitarse expresamente en las fichas que la necesiten.
- **Proporción del visor:** en 3D y Prueba, el lienzo debe ocupar toda el área disponible. Calcula la proyección con el ancho y alto reales del visor al redimensionarlo. Usa la misma escala en horizontal y vertical y encuadra la pieza o pegatina completa, con margen. Comprueba en pantallas anchas y estrechas, también al cambiar de composición. Ejecuta `npm run test:catalogo` al añadir una ficha o modificar el visor y conserva la prueba de encuadre.
- **Simplicidad y eficiencia de piezas 3D y pegatinas:** prioriza silueta y lectura funcional. Presupuesto orientativo: ≤ 5–10 mallas, ≤ 1.000 triángulos y ≤ 6 materiales compartidos en piezas pequeñas; ≤ 20–25 mallas, ≤ 3.500 triángulos y ≤ 10 materiales compartidos en piezas complejas. Evita bucles de mallas sueltas (usa `InstancedMesh` o geometría continua), limita tornos/cilindros a 16–24 segmentos, `ExtrudeGeometry` a `bevelSegments: 1, curveSegments: 4`, evita `MeshPhysicalMaterial` salvo necesidad justificada y mantén los lienzos `CanvasTexture` en ≤ 512 px de lado. Al crear o rehacer una pieza 3D del catálogo, ejecuta `node tools/check-peso-modelos.mjs <id>`. En pegatinas, usa WebP recortado al tamaño mínimo legible (256–512 px) con la compresión más ligera que conserve nitidez. Detalle completo en [docs/objetos-catalogo.md](docs/objetos-catalogo.md), [docs/modelado-desde-fotos.md](docs/modelado-desde-fotos.md) y [docs/pegatinas-3d.md](docs/pegatinas-3d.md).
- **Propiedad y rigor:** solo el usuario declara reutilizable un objeto. Respeta las fuentes locales y la separación entre el contenido público y los materiales privados de trabajo (`Fotos/` y fuentes locales). No inventes manuales, referencias técnicas ni relaciones de diagnóstico sin fuentes verificadas.
- **Animaciones:** mantener activas las animaciones con cualquier ajuste de movimiento reducido del sistema.
- **Publicación en GitHub (`origin/main` → `HerniTxo/MetroEdu`):** solo cuando el usuario la solicite. Al subir:
  1. Actualizar `<time id="fecha-version">` en [catalogo.html](catalogo.html) con día y hora de subida (`DD/MM/AAAA HH:MM` y `datetime` ISO).
  2. Subir el parámetro `?v=` de los recursos en [catalogo.html](catalogo.html), [planos.html](planos.html), [averias.html](averias.html), [catalogo/index.html](catalogo/index.html), [buscar.html](buscar.html), [documentacion.html](documentacion.html), [manual/index.html](manual/index.html) y [revisiones.html](revisiones.html) (conservando `#recargar-web`).
  3. Ejecutar `npm.cmd run edicion` e incluir [edicion.js](edicion.js) en la subida.

## Validación por niveles
- **Nivel 1 (por defecto para cambios puntuales, también al publicarlos):** `npm.cmd run test:fast` (sin navegador) o el test concreto del módulo modificado.
- **Nivel 2 (cambios en el Catálogo 3D):** `$env:PLAYWRIGHT_BROWSERS_PATH='0'; npm.cmd run test:catalogo`.
- **Nivel 3 (batería general):** `npm.cmd run edicion` + `npm.cmd test` (con servidor local en `127.0.0.1:3000`). Si un cambio transversal o un riesgo concreto justifica ejecutarla, avisa al usuario antes de empezar, explica el motivo y el tiempo estimado, y espera su confirmación. Si el usuario ya la pidió expresamente, basta con avisar antes de empezar.

## Ejecución y bloqueos
- Empieza por la comprobación más corta que demuestre el resultado pedido y ejecuta el nivel de validación que corresponda. Si falla una prueba ajena al cambio, anota el fallo y valida por separado lo que sí cambió. Amplía el diagnóstico solo si hace falta para entregar el resultado.
- Reutiliza los scripts existentes. Tras un fallo, reintenta solo si hay evidencia nueva o si vas a cambiar algo que pueda resolver la causa. Si el mismo bloqueo aparece dos veces, cierra esa vía, sigue con lo que sí puedas completar e informa de qué queda pendiente. Si hay una alternativa, explica qué va a comprobar antes de ejecutarla.
- Evita lanzar procesos duplicados o consultar repetidamente un proceso que sigue en marcha. Agrupa las comprobaciones independientes y espera señales de avance, como una fase completada, un error nuevo o la salida del proceso.
- No ocultes fallos ni declares pruebas no ejecutadas. No corrijas fallos preexistentes ajenos salvo autorización.

## Seguimiento de tareas largas
- Antes de iniciar un paso que pueda tardar más de un minuto, avisa qué vas a hacer, por qué hace falta y cuánto prevés que tarde, si puedes estimarlo.
- Mientras dure, informa al usuario al cambiar de fase, al encontrar un bloqueo y, como máximo, cada minuto. Si sigues esperando, indica qué está en marcha, cuál fue el último avance y qué falta para poder cerrar el paso. Mantén las actualizaciones breves.
