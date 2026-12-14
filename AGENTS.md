# MetroEdu · Aula Técnica

## MetroEdu 2.0

En la rama codex/metroedu-2 empieza por [el registro de migración](docs/migracion.md) y [la arquitectura](docs/arquitectura.md). Estas decisiones prevalecen sobre los requisitos históricos de doble representación, inicio en SVG, cotas y paneles 2D. Durante la transición conserva los enlaces y pruebas de las rutas aún activas. Al cerrar cada fase actualiza el registro con los archivos afectados, comprobaciones, límites y siguiente paso. Solo el usuario declara reutilizable un objeto. Respeta las referencias locales y la separación del estudio respecto al Aula.

Para revisar piezas o aplicar comentarios, lee [estudio/AGENTS.md](estudio/AGENTS.md). El [Estudio de piezas](estudio/README.md) se ejecuta en local y queda fuera de la navegación pública.

El repositorio de referencia es [HerniTxo/MetroEdu](https://github.com/HerniTxo/MetroEdu). En la copia local de Aula Metro, el remoto `origin` apunta a ese repositorio y la rama `main` sigue a `origin/main`.

Cada vez que se suba el proyecto a GitHub (`origin/main`), actualizar la fecha y hora de `<time id="fecha-version">` en la barra superior de [catalogo.html](catalogo.html) con el día y la hora de la subida (formato `DD/MM/AAAA HH:MM` y atributo `datetime` ISO) y subir el parámetro `?v=` de los recursos en [catalogo.html](catalogo.html), [planos.html](planos.html), [manual/index.html](manual/index.html) y [revisiones.html](revisiones.html). Esa misma barra mantiene el botón discreto `#recargar-web` para forzar la recarga sin caché del navegador.

MetroEdu es un visor educativo para explorar los trenes CAF de Metro Bilbao. El objetivo inicial es localizar y explorar los armarios y cuadros técnicos de cada coche y consultar la función de sus componentes. Las vistas del tren sirven para orientarse. Los salones y la experiencia de viaje quedan fuera de la prioridad inicial.

Antes de ampliar el visor, consulta la [guía de diseño visual](docs/diseno-visual.md). Úsala como referencia para la interfaz, la interacción 2D y 3D y la conservación de fuentes. Distingue las funciones disponibles de las previstas. Documenta las decisiones de diseño sin crear manuales, referencias técnicas ni relaciones de diagnóstico de ejemplo. Incorpora contenido técnico cuando se disponga de fuentes y se solicite su integración.

## Plan de trabajo

1. Organizar el catálogo por serie, coche, armario y panel. Registrar los componentes, sus funciones y los fallos asociados.
2. Enlazar las ubicaciones del exterior 3D con los paneles 2D y resaltar los componentes relacionados al consultar un fallo.
3. Ampliar el catálogo con referencias verificadas y comprobar que la búsqueda y el visor sigan siendo ligeros y accesibles.

## Documentación

MetroEdu mantendrá activas las animaciones con cualquier ajuste de movimiento del sistema.

- Antes de crear o modificar objetos de la galería, consulta las [normas de los objetos del catálogo](docs/objetos-catalogo.md).
- [Guía de diseño visual](docs/diseno-visual.md) fija los formatos, la reutilización de módulos, la animación y los criterios de rendimiento.
- [Enlaces y navegación](docs/navegacion.md) define cómo conectar en el futuro los textos, las fichas y los modelos.

- [Catálogo técnico y diagnóstico](docs/catalogo-tecnico.md) recoge la estructura de datos, la búsqueda y las relaciones entre equipos y fallos.
- [Visor técnico](docs/visor.md) describe el estado actual y el recorrido del exterior 3D al panel 2D.
- [Desarrollo y validación](docs/desarrollo.md) explica la estructura del código y cómo ejecutar las pruebas.
