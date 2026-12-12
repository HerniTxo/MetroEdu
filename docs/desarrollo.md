# Desarrollo y validación

## Estructura y desarrollo

- `index.html`, `app.js` y `styles.css` son el punto de entrada, el catálogo y los estilos. El parámetro `modelo` permite enlazar directamente a una vista.
- `viewer.js` gestiona la selección de componentes, las fichas, el zoom y el desplazamiento. Los modelos viven en `models/`. Cada componente debe tener un ID único en su modelo y una zona SVG con el mismo valor en `data-component`.
- Mantén la navegación y las fichas en español. Conserva el manejo por teclado, ratón y pantalla táctil. Identifica los detalles aproximados y distingue los datos confirmados para cada serie.

## Validación local

En la raíz del repositorio, inicia un servidor con `python3 -m http.server 3000`. Ejecuta `node tests/viewer.cjs` en otra terminal con Playwright disponible para Node.js y Chromium instalado. La prueba usa el puerto 3000 y `/usr/bin/chromium` por defecto. Se pueden indicar otros valores mediante `VIEWER_URL` y `CHROMIUM_PATH`.

Al cambiar los modelos ferroviarios, comprueba los cuatro coches desde el selector y verifica que se puede entrar en la cabina de la serie 500 y volver al exterior.

## Comprobación del prototipo 3D

El prototipo utiliza Three.js 0.160.1, incluido localmente con su [licencia MIT](../vendor/three/LICENSE). Desde el coche intermedio de cada serie, abre «Explorar coche intermedio en 3D». Comprueba el giro, «Acercar al panel», las cinco válvulas simuladas y «Vista completa». Esta comprobación es independiente de la prueba automatizada del visor 2D.
