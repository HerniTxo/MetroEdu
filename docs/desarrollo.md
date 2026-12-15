# Desarrollo y validación

> Consultar [la arquitectura](arquitectura.md), [Trenes](trenes-3d.md) y [Biblioteca](biblioteca-3d.md).

## Estructura y desarrollo

El inicio abre [Trenes](../planos.html). Consultar [navegación](navegacion-2.md) y [búsqueda](busqueda.md). Las fichas se definen en `models/elementos.json`. Los módulos de dibujo proporcionan `modelo(THREE, ficha)`. Three.js se sirve localmente con su [licencia MIT](../vendor/three/LICENSE).

## Edición para uso sin conexión

Después de modificar código, HTML, estilos, modelos o datos públicos, ejecutar npm.cmd run edicion antes de la batería completa. Incluir edicion.js junto al cambio. Ver [instalación y actualización](instalacion.md) y [referencias de manuales](manuales-interactivos.md).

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
npm.cmd run test:fast     # comprobación rápida sin navegador
npm.cmd run test:estudio  # pruebas específicas del Estudio 3D
npm.cmd test              # batería completa con Playwright y servidor en :3000
```

`npm.cmd run check:content` se ejecuta sin navegador ni servidor. Comprueba los IDs de capítulos y fichas, las referencias de página y la existencia de las imágenes, portadas y archivos del catálogo. La comprobación de página que realiza es de formato. Contrasta cada página y cada relación técnica con el original al editar el contenido.

En Linux o macOS usa `npm` y `npx` sin `.cmd`, y `export PLAYWRIGHT_BROWSERS_PATH=0`. El comando de arranque espera que `python` esté en el PATH. Si solo tienes `python3`, usa `python3 tools/dev-server.py`. Playwright usa su Chromium si no se indica otro ejecutable mediante `CHROMIUM_PATH`. La variable `CATALOGO_URL` permite cambiar la URL de las pruebas. Comprueba los enlaces `catalogo.html#<id-ficha>` al recargar.

La auditoría de planos (`tools/verificar_planos.py`) se ejecuta por separado con Python 3.10 o posterior.
