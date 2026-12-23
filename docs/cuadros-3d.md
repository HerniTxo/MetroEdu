# Cuadros eléctricos · fase 7

## Recorrido

La búsqueda y los enlaces directos aceptan el ID de cuadro o de térmico. [Trenes](../planos/visor.mjs) localiza el armario y completa su recorrido antes de abrir el diálogo. Se puede seleccionar por placa, cuerpo, teclado o toque. Enlace al térmico conserva el montaje concreto incluso si el código se repite. La ficha y los enlaces relacionados proceden del catálogo. Mantener los rótulos existentes y sus fuentes.

El doble clic en un armario lo encuadra ligeramente desde arriba y abre la puerta. El doble clic sobre un panel con visor propio abre **Ver panel** directamente. En los paneles sin visor propio, el doble clic encuadra la pieza. **Acercarse** encuadra de frente el panel montado. La puerta se mantiene abierta mientras se selecciona el armario o su panel y se cierra al salir de ambos.

Cada serie y tipo de coche tiene su propia configuración. Los coches del mismo tipo dentro de una serie comparten la distribución y conservan sus identificadores y estados por montaje.

| Serie | Coche | Referencia | Térmicos por fila | Total |
| --- | --- | --- | --- | --- |
| 500 | M | 505-M3 | 20, 20, 9 | 49 |
| 500 | N | 505-N4 | 12, 12, 9 | 33 |
| 500 | R | 520-R | 4, 10, 4 | 18 |
| 550 | M | 555-M3 | 20, 20, 9 | 49 |
| 550 | N | 562-N2 | 12, 13, 8 | 33 |
| 600 | M | 609-M3 | 16, 16, 16, 0, 7 | 55 |
| 600 | N | 609-N4 | 10, 14, 4 | 28 |
| 600 | R | 600-R5 | 2, 11, 3 | 16 |

El M de la serie 600 conserva el espacio vacío de la fila 4.

Debajo de la última fila del M de la UT 600, el visor muestra el tramo fotografiado con la anulación ATP (46S10), el voltímetro de batería (10P01) y el enchufe A.C. (06X02). Las placas y los equipos comparten la distribución entre el visor del cuadro y el tren. El visor usa los modelos de biblioteca y la vista del tren genera sus siluetas dentro de la misma malla instanciada del cuadro.

## Corrección de la UT 600

En N2 y N4 la posición 17 corresponde a 74Q01, alumbrado de emergencia, y la 18 a 74Q02, alumbrado de limpieza. Confirmación del responsable de MetroEdu del 14/12/2026. El esquema original mantiene el rótulo duplicado. Los enlaces del visor usan 74Q01 y 74Q02.

## Construcción

[El panel BT](../planos/panel-bt-3d.mjs) calcula una sola distribución a partir de las filas y los montajes del catálogo. El armario y **Ver panel** comparten la distribución y el [modelo del térmico](../models/termico.js) por número de polos. El modo del tren simplifica el acabado y selecciona el panel entero. La cámara frontal de **Ver panel** muestra el detalle y permite identificar y accionar los térmicos. Las instancias detalladas comparten geometrías y materiales. Aplicar este contrato a los próximos paneles que se incorporen al coche.

Los botones HTML conservan códigos, carteles, foco y aria-current. El lienzo deja pasar los eventos. [Navegación frontal](../planos/panel-navegable.mjs) aplica zoom y desplazamiento al conjunto, reencaja al redimensionar y desconecta los eventos al cerrar. Tras seleccionar un térmico, su mando cambia la posición de la palanca. El estado se conserva por montaje durante la sesión y actualiza la palanca simplificada al volver al tren.

Al cerrar, liberar la escena y la sesión antes de reanudar el tren. Sin WebGL mantener la lista de botones y los textos consultables. No escribir estados en el catálogo ni en el Estudio.

El [Panel Neumático](../models/panel-neumatico.js) aplica el mismo criterio. El constructor comparte las posiciones, medidas y geometría principal de todas las piezas. La versión montada omite detalles menores y se selecciona como un conjunto. Con el panel encuadrado, un doble clic abre la página de control de ese montaje. Las llaves conservan su posición por montaje durante la sesión. El Panel Neumático queda fuera de la galería.

## Pruebas

Con npm.cmd start activo ejecutar node tests/navegacion.cjs. Comprueba la apertura desde búsqueda en móvil emulado, teclado, toque, enlace de selección, zoom y reutilización del lienzo. Para revisar a mano abrir [M1 UT 500](../planos.html?elemento=ut500-m1-arm-bt-m-cuadro-termicos) y [N2 UT 600](../planos.html?elemento=ut600-n2-arm-bt-n-cuadro-termicos). Probar arrastre, pellizco, ajuste y cierre repetido. Pendiente comprobar en móvil físico en fase 12.
