# Desarrollo y validación

## Estructura y desarrollo

- `index.html`, `app.js` y `styles.css` son el punto de entrada, el catálogo y los estilos. El parámetro `modelo` permite enlazar directamente a una vista.
- `viewer.js` gestiona la selección de componentes, las fichas, el zoom y el desplazamiento. Los modelos viven en `models/`. Cada componente debe tener un ID único en su modelo y una zona SVG con el mismo valor en `data-component`.
- Mantén la navegación y las fichas en español. Conserva el manejo por teclado, ratón y pantalla táctil. Identifica los detalles aproximados y distingue los datos confirmados para cada serie.

## Validación local

Usa Python 3 y Node.js 20 o posterior. En PowerShell, desde la raíz del repositorio, instala las dependencias de desarrollo y el navegador de pruebas dentro de `node_modules`.

```powershell
npm.cmd ci
$env:PLAYWRIGHT_BROWSERS_PATH = '0'
npx.cmd playwright install chromium
npm.cmd start
```

Abre [MetroEdu en local](http://127.0.0.1:3000/). Mantén el servidor abierto y ejecuta la validación desde otra terminal.

El servidor de desarrollo envía los recursos con `Cache-Control: no-store` y recarga las páginas abiertas al detectar un archivo guardado. Si cambias desde el servidor anterior, recarga cada pestaña abierta una vez para activar esta función. La recarga reinicia el estado temporal de la vista.

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH = '0'
npm.cmd test
```

`npm.cmd run check:content` se ejecuta sin navegador ni servidor. Comprueba los IDs de capítulos y fichas, las referencias de página y la existencia de las imágenes, portadas y archivos del catálogo. La comprobación de página que realiza es de formato. Contrasta cada página y cada relación técnica con el original al editar el contenido.

En Linux o macOS usa `npm` y `npx` sin `.cmd`, y `export PLAYWRIGHT_BROWSERS_PATH=0`. El comando de arranque espera que `python` esté en el PATH. Si solo tienes `python3`, usa `python3 tools/dev-server.py`. Playwright usa su Chromium si no se indica otro ejecutable mediante `CHROMIUM_PATH`. Las variables `VIEWER_URL` y `CATALOGO_URL` permiten cambiar las URL de las pruebas.

Al cambiar los modelos ferroviarios, comprueba los cuatro coches desde el selector y verifica que se puede entrar en la cabina de la serie 500 y volver al exterior.

## Guías, modelos y enlaces

| Para trabajar en | Archivos y herramientas |
| --- | --- |
| Guía web | Edita `manual/guia.json` en UTF-8. Conserva los IDs de los capítulos y la página del PDF original en `source`. Las imágenes WebP están en la carpeta indicada por `edition`. Para consultar o extraer material de un PDF, usa PyMuPDF (`python -m pip install PyMuPDF` si falta) y coteja el resultado con el PDF. |
| Esquemas 2D y fichas | Edita el SVG generado por los módulos de `models/` y las fichas de `models/elementos.json`. Usa DevTools para comprobar la geometría, los atributos y la selección. Los módulos del catálogo proporcionan `svg(ficha)` y `modelo(THREE, ficha)`. |
| Exterior 3D | Edita `models/coche-intermedio-3d.js` y revisa el resultado en el navegador. Three.js ya se sirve desde `vendor/three/`. Blender es opcional para preparar geometría GLB compleja. La carga de un GLB nuevo requiere integrarlo en el visor. |
| Enlaces directos | Usa `manual/#<id-capítulo>` para un capítulo, `catalogo.html#<id-ficha>` para una ficha, `?modelo=<id-modelo>` para un esquema y `coche-3d.html` para el prototipo. Abre y recarga el enlace para comprobar su destino. Los enlaces `?elemento=<id>` están previstos en el [diseño de navegación](navegacion.md). |

## Comprobación del prototipo 3D

El prototipo utiliza Three.js 0.160.1, incluido localmente con su [licencia MIT](../vendor/three/LICENSE). Desde el coche intermedio de cada serie, abre «Explorar coche intermedio en 3D». Comprueba el giro, «Acercar al panel», las cinco válvulas simuladas y «Vista completa». Esta comprobación es independiente de la prueba automatizada del visor 2D.
