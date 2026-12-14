# Cuadros eléctricos · fase 7

## Recorrido

La búsqueda y los enlaces directos aceptan el ID de cuadro o de térmico. [Trenes](../planos/visor.mjs) localiza el armario y completa su recorrido antes de abrir el diálogo. Se puede seleccionar por placa, cuerpo, teclado o toque. Enlace al térmico conserva el montaje concreto incluso si el código se repite. La ficha y los enlaces relacionados proceden del catálogo. Mantener los rótulos existentes y sus fuentes.

| Familia | Filas por cuadro | Total |
| --- | --- | --- |
| M 500 y 550 | 20, 20, 9 | 49 |
| N 500 y 550 | 12, 12, 9 | 33 |
| M 600 | 16, 16, 16 | 48 |
| N 600 | 10, 14, 4 | 28 |

## Corrección de la UT 600

En N2 y N4 la posición 17 corresponde a 74Q01, alumbrado de emergencia, y la 18 a 74Q02, alumbrado de limpieza. Confirmación del responsable de MetroEdu del 14/12/2026. El esquema original mantiene el rótulo duplicado. El visor traduce los sufijos históricos 74q02-17 y 74q02-18 de esos dos coches a 74q01 y 74q02. Usar los identificadores nuevos en enlaces y referencias.

## Construcción

[Cuadro BT](../planos/cuadro-bt.mjs) suspende la interacción del tren mediante el controlador del visor. Usa una sesión del mismo renderizador y una cámara ortográfica frontal. Se construye una plantilla por número de polos con [el modelo de Biblioteca](../models/termico.js). Las copias comparten geometrías y materiales. La escena mide un píxel lógico por unidad y escala el modelo a 28 por polo. El centro de cada hueco HTML fija su posición antes del ajuste de zoom. Mantener panel-bt como contenedor posicionado y los huecos sin ancestros posicionados intermedios.

El lienzo se dibuja una vez por apertura. Los botones HTML conservan códigos, carteles, foco y aria-current. El lienzo deja pasar los eventos. [Navegación frontal](../planos/panel-navegable.mjs) aplica zoom y desplazamiento al conjunto, reencaja al redimensionar y desconecta los eventos al cerrar. La palanca tiene una pose ilustrativa fija. Solo el modelo aislado de Biblioteca admite conmutación. El armario visto desde el coche conserva el perfil simplificado montarPerfilTermico.

Al cerrar, liberar la escena y la sesión antes de reanudar el tren. Sin WebGL mantener la lista de botones y los textos consultables. No escribir estados en el catálogo ni en el Estudio.

## Pruebas

Con npm.cmd start activo ejecutar node tests/navegacion.cjs. Comprueba los cuatro diseños, la apertura desde búsqueda en móvil emulado, teclado, toque, enlace de selección, zoom y reutilización del lienzo. Para revisar a mano abrir [M1 UT 500](../planos.html?elemento=ut500-m1-arm-bt-m-cuadro-termicos) y [N2 UT 600](../planos.html?elemento=ut600-n2-arm-bt-n-cuadro-termicos). Probar arrastre, pellizco, ajuste y cierre repetido. Pendiente comprobar en móvil físico en fase 12.
