# MetroEdu · Aula Técnica

MetroEdu es un visor educativo para explorar los trenes CAF de Metro Bilbao. El objetivo inicial es localizar y explorar los armarios y cuadros técnicos de cada coche y consultar la función de sus componentes. Las vistas del tren sirven para orientarse. Los salones y la experiencia de viaje quedan fuera de la prioridad inicial.

## Estado actual

- El visor incluye cuatro esquemas laterales interactivos, con un coche motor de cabeza y un coche intermedio de cada serie (500 y 600).
- La cabina de la serie 500 está reconstruida en 2D a partir de cuatro fotografías aportadas por el usuario. Se abre desde el coche motor de la serie 500 mediante «Entrar en la cabina».
- Los esquemas exteriores son orientativos y queda por contrastar su geometría y sus detalles con referencias verificadas.
- El cuadro eléctrico ferroviario forma parte del catálogo y es el modelo predeterminado.

## Catálogo técnico

- Organiza el catálogo por serie del tren, coche, armario, cuadro o panel y componente. Como referencia inicial, suele haber cuatro armarios por coche. Confirma la cantidad y distribución de cada coche con la documentación disponible.
- El catálogo debe admitir varios cuadros y paneles por coche, con térmicos, contactores y otros elementos. Registra el armario y el panel concretos en los que va montado cada componente.
- En la ficha usa el nombre habitual del componente, su número de serie cuando esté disponible y una descripción de su función o del circuito al que pertenece. Distingue el número de serie del componente, la referencia visible en el cuadro y la serie del tren. Deja como pendientes los datos que aún no estén confirmados.

## Navegación, búsqueda y diagnóstico

- Usa el modelo de la unidad como entrada a sus equipos. Cada serie tiene un coche motor de cabeza y un coche intermedio. Incluye los cuadros eléctricos, los paneles neumáticos bajo el coche y cualquier otro equipo técnico, con su ubicación interior o exterior.
- Reutiliza las definiciones de equipos comunes y registra por separado sus montajes en cada coche. La ubicación, la referencia, el número de serie y las relaciones de cada montaje pueden variar. Usa identificadores estables para enlazar vistas y fichas con independencia del tamaño del dibujo o de la pantalla.
- Permite buscar por nombre habitual, referencia, número de serie, función, circuito o fallo. Mantén relaciones de varios a varios entre componentes y funciones, y permite saltar entre sus fichas, cuadros y ubicaciones.
- Para un fallo, muestra los equipos y protecciones asociados, con su ubicación y la fuente de la relación. Cualquier indicación de rearme o maniobra debe remitir al procedimiento oficial aplicable a esa serie y ese coche. Indica cuándo la relación está por verificar.
- Mantén una interfaz sencilla y una carga inicial ligera. Carga los dibujos y fichas detalladas al abrirlos y conserva enlaces directos a las vistas y a los componentes.

## Visor 3D y paneles 2D

- El exterior será un modelo 3D que permita girar alrededor del coche o la unidad, acercarse y seleccionar zonas del chasis, incluidos los bajos. Vincula cada zona seleccionable a la ubicación y al panel técnico correspondientes.
- Desde un fallo, acerca la cámara con una animación breve a la ubicación del panel. A continuación, representa la apertura y muestra el panel completo en 2D. Resalta los térmicos u otros componentes asociados y acerca la vista a su zona. Permite volver al panel completo y al punto de partida en el exterior.
- Usa el 3D para localizar equipos y el 2D para consultar paneles y componentes. Vincula ambas vistas con los mismos identificadores del catálogo, de forma que el panel 2D pueda prepararse y cargarse por separado. Ofrece acceso directo a la misma ficha desde el buscador y evita depender de la animación para consultar los datos. Respeta la preferencia del usuario de reducir el movimiento.

## Estructura y desarrollo

- `index.html`, `app.js` y `styles.css` son el punto de entrada, el catálogo y los estilos. El parámetro `modelo` permite enlazar directamente a una vista.
- `viewer.js` gestiona la selección de componentes, las fichas, el zoom y el desplazamiento. Los modelos viven en `models/`. Cada componente debe tener un ID único en su modelo y una zona SVG con el mismo valor en `data-component`.
- Mantén la navegación y las fichas en español. Conserva el manejo por teclado, ratón y pantalla táctil. Identifica los detalles aproximados y distingue los datos confirmados para cada serie.

## Validación local

En la raíz del repositorio, inicia un servidor con `python3 -m http.server 3000`. Ejecuta `node tests/viewer.cjs` en otra terminal con Playwright disponible para Node.js y Chromium instalado. La prueba usa el puerto 3000 y `/usr/bin/chromium` por defecto. Se pueden indicar otros valores mediante `VIEWER_URL` y `CHROMIUM_PATH`.

Al cambiar los modelos ferroviarios, comprueba los cuatro coches desde el selector y verifica que se puede entrar en la cabina de la serie 500 y volver al exterior.
