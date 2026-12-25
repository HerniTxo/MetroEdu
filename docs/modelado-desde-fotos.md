# Incorporar piezas y paneles 3D desde fotos

Abre `HerniTxo/MetroEdu` en Codex Cloud y adjunta las fotos a la tarea. Identifica la pieza o el panel y, si los conoces, indica serie, coche, ubicación y una medida real. Para un panel, ayuda contar con una foto frontal completa y detalles legibles de rótulos y mandos. Una vista lateral ayuda a reconstruir el espesor. Indica si quieres una ficha independiente, montarla en un coche o ambas cosas.

## De la referencia al visor

1. Revisa las fotos adjuntas y las fuentes versionadas. Distingue dimensiones observadas de estimaciones y deja pendientes los rótulos ilegibles y las funciones sin confirmar. Usa las fotos adjuntas como referencia de trabajo. Guarda archivos privados en el entorno de trabajo, fuera del contenido público y del commit. La carpeta local `Fotos/` está excluida de Git.
2. Busca primero en [las fichas](../models/elementos.json) y en [el registro de constructores](../datos/modelos.mjs). Como referencia para una pieza independiente, el [selector configurable](../models/selector-configurable.js) muestra cómo construir el frontal y configurar posiciones. Sigue el [contrato de fichas](objetos-catalogo.md) y comprueba la ficha en `catalogo/#<id>`. Solo el usuario puede declarar un objeto reutilizable. Conserva fuera del repositorio (por ejemplo, en `Fotos/`) el material de trabajo privado.
3. Para un panel, conserva en una sola definición la distribución y posición de los componentes. Los paneles Cesis e Iris comparten un [constructor parametrizado](../models/panel-cesis-iris.js). Si se pide montar el panel en el tren, usa el [panel neumático](../planos/panel-neumatico.mjs) como ejemplo de integración y el [contrato de cuadros](cuadros-3d.md) para compartir geometría entre el tren y la vista de detalle. Identifica el montaje a partir de las fuentes de esa serie y ese coche.
4. Comprueba en el visor el frontal, el giro, la selección táctil y las acciones que la referencia permita simular. Si una ficha ofrece varias composiciones, permite seleccionarlas directamente. Para un panel instalado, abre también su enlace desde Trenes y comprueba el paso a la vista de detalle.

## Simplicidad y eficiencia desde la creación

### Piezas 3D
- **Presupuesto orientativo:** prioriza la silueta y la lectura funcional sobre el micro-relieve. Apunta a ≤ 5–10 mallas y ≤ 1.000 triángulos en piezas pequeñas (pilotos, zumbadores, tapas, teléfonos) y a ≤ 20–25 mallas y ≤ 3.500 triángulos en piezas complejas (linterna, extintor, paneles).
- **Segmentación moderada:** usa 16–24 segmentos en `LatheGeometry` y `CylinderGeometry` (10–14 en elementos diminutos como tornillos, pasadores o bisagras), `12, 6` o `16, 8` en `SphereGeometry`, `24` en `CircleGeometry`, y `bevelSegments: 1, curveSegments: 4` en `ExtrudeGeometry` (salvo curvas protagonistas que necesiten `8`).
- **Sin bucles de mallas sueltas:** no crees decenas de `Mesh` individuales para estrías, nervios, ranuras o segmentos de bisagra. Usa geometría continua (p. ej., un único cilindro en una bisagra), un `InstancedMesh` con `BoxGeometry` (con `computeBoundingBox()` y `computeBoundingSphere()`), o un `BufferGeometry` fusionado cuando sean coplanares.
- **Primitivas ligeras y texturas de canvas:** para placas finas (< 2 mm) usa `BoxGeometry` en vez de `ExtrudeGeometry` biselada. En `superficie(T, ancho, alto, densidad)`, usa `densidad = 1` por defecto y reserva `1.5` para texto muy fino.
- **Identidad y comprobación final:** asigna `userData.componente` único a cada parte seleccionable y comprueba el recuento final de mallas (contando cada `InstancedMesh` como 1) y triángulos antes de entregar.

### Pegatinas
- **Formato y dimensiones:** exporta siempre en WebP sRGB sin metadatos ni márgenes sobrantes. Usa 256 px en el lado largo para iconos, pictogramas y señales de suelo, y 384–512 px como máximo para rótulos con texto que deban leerse de cerca.
- **Compresión y peso orientativo:** compara WebP con pérdida (calidad ~80–85) frente a sin pérdida y conserva el archivo más ligero que mantenga bordes nítidos y texto legible. Como referencia: ≤ 5 KB en pictogramas simples y ≤ 10–15 KB en rótulos con texto.
- **Transparencia y reutilización:** activa canal alfa (`transp: true`) solo si hay huecos interiores o silueta recortada; en pegatinas rectangulares opacas usa `transp: false`. Reutiliza la misma textura y material en un único plano de dos triángulos (ver [pegatinas-3d.md](pegatinas-3d.md)).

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
