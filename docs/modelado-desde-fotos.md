# Incorporar piezas y paneles 3D desde fotos

Abre `HerniTxo/MetroEdu` en Codex Cloud y adjunta las fotos a la tarea. Identifica la pieza o el panel y, si los conoces, indica serie, coche, ubicación y una medida real. Para un panel, ayuda contar con una foto frontal completa y detalles legibles de rótulos y mandos. Una vista lateral ayuda a reconstruir el espesor. Indica si quieres una ficha independiente, montarla en un coche o ambas cosas.

## De la referencia al visor

1. Revisa las fotos adjuntas y las fuentes versionadas. Distingue dimensiones observadas de estimaciones y deja pendientes los rótulos ilegibles y las funciones sin confirmar. Usa las fotos adjuntas como referencia de trabajo. Guarda archivos privados en el entorno de trabajo, fuera del contenido público y del commit. La carpeta local `Fotos/` está excluida de Git.
2. Busca primero en [las fichas](../models/elementos.json) y en [el registro de constructores](../datos/modelos.mjs). Como referencia para una pieza independiente, el [selector configurable](../models/selector-configurable.js) muestra cómo construir el frontal y configurar posiciones. Sigue el [contrato de fichas](objetos-catalogo.md) y comprueba la ficha en `catalogo/#<id>`. Solo el usuario puede declarar un objeto reutilizable. Conserva en el Estudio el material de trabajo privado.
3. Para un panel, conserva en una sola definición la distribución y posición de los componentes. Los paneles Cesis e Iris comparten un [constructor parametrizado](../models/panel-cesis-iris.js). Si se pide montar el panel en el tren, usa el [panel neumático](../planos/panel-neumatico.mjs) como ejemplo de integración y el [contrato de cuadros](cuadros-3d.md) para compartir geometría entre el tren y la vista de detalle. Identifica el montaje a partir de las fuentes de esa serie y ese coche.
4. Comprueba en el visor el frontal, el giro, la selección táctil y las acciones que la referencia permita simular. Si una ficha ofrece varias composiciones, permite seleccionarlas directamente. Para un panel instalado, abre también su enlace desde Trenes y comprueba el paso a la vista de detalle.

## Validación en un entorno Linux de Codex Cloud

```sh
npm ci
export PLAYWRIGHT_BROWSERS_PATH=0
npx playwright install chromium
python3 tools/dev-server.py
```

Con el servidor activo en `127.0.0.1:3000`, ejecuta desde otra terminal:

```sh
export PLAYWRIGHT_BROWSERS_PATH=0
npm run test:fast
npm run test:catalogo
```

Para una publicación, sigue los pasos de versión de [AGENTS.md](../AGENTS.md) y ejecuta `npm run edicion` y `npm test` con el servidor activo. Revisa los archivos del commit antes de subir. Incluye la geometría, los datos y los recursos públicos necesarios para reproducir el resultado desde un checkout limpio.
