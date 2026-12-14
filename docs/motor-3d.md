# Motor gráfico compartido · fase 2

## División del trabajo

| Módulo | Propiedad y uso |
| --- | --- |
| [Gráfica](../motor/grafica.mjs) | Crea el renderizador con Three.js suministrado por el consumidor. Reutiliza orientación, proyección ortográfica, resolución, iluminación de piezas y liberación de recursos exclusivos. |
| [Sesión](../motor/sesion.mjs) | En planos.html mantiene un renderizador por documento. El visor del tren y la pieza aislada lo ocupan por turnos. |
| [Gestos](../motor/gestos.mjs) | Mide el centro, la distancia y el ángulo para dos dedos en catálogo, tren, pieza e inversores. El consumidor decide la acción de la cámara. |
| [Materiales](../motor/materiales.mjs) | Agrupa acabados por color dentro de cada generador. El acabado uniforme de puertas y pulsadores conserva el color en ambos costados. |

## Ciclo de vida

Construir la pieza o el tren antes de reservar la sesión. Al abrir, colocar canvas en el contenedor y asignar etiqueta accesible, foco y controles. Registrar eventos táctiles con eventos.signal. solicitarDibujo agrupa solicitudes del tren hasta el siguiente fotograma y permite solicitar otro durante la animación. Al cerrar, desconectar observadores y controles externos, cancelar animaciones, liberar la geometría y llamar a cerrarSesion. La sesión cancela el fotograma pendiente, retira los eventos, desacopla el lienzo y limpia las listas de renderizado. El contexto permanece disponible para la siguiente apertura.

El generador es dueño de los recursos compartidos de trenes y piezas instaladas. Usar su liberar() al retirar el conjunto. Para objetos de biblioteca de propiedad exclusiva, liberarPieza recorre geometrías, materiales y mapas, y los libera una vez por identidad.

## Cámara e interacción

orientar recibe centro, distancia, azimut y elevación en radianes. proyectarFrontal recibe las dos semidimensiones y el desplazamiento del frustum en unidades de escena. El consumidor calcula la escala para el rectángulo disponible. Los encuadres guardados conservan el convenio de giro local y desplazamientos normalizados. La vista del catálogo sin encuadre personalizado continúa utilizando perspectiva durante la transición.

El giro se mide con el ángulo corto entre muestras. Se activa desde 40 píxeles de separación y 0,14 radianes acumulados. Al iniciar otro gesto reiniciar angAcum y girando. Mantener el sentido de a4fa90a y la separación entre arrastre, pulsación y doble toque.

## Continuación

Consolidar el control de cámara y los adaptadores de entrada específicos. El catálogo, los dos inversores incrustados y el estudio aún tienen contextos propios por documento. El estudio es una aplicación independiente. La continuidad de la sesión entre secciones públicas requiere la navegación persistente de la fase 8. Para probar reutilización ejecutar node tests/generador.cjs. Ejecutar también las suites de catálogo, trenes y estudio ante cambios de controles.
