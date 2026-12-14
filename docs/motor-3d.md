# Motor gráfico compartido · fase 2

## División del trabajo

| Módulo | Propiedad y uso |
| --- | --- |
| [Gráfica](../motor/grafica.mjs) | Crea el renderizador con Three.js suministrado por el consumidor. Reutiliza orientación, proyección ortográfica, resolución, iluminación de piezas y liberación de recursos exclusivos. |
| [Sesión](../motor/sesion.mjs) | Mantiene un renderizador por documento. El visor del tren y la pieza aislada lo ocupan por turnos. |
| [Controles](../motor/controles.mjs) | Gestiona arrastre, Mayús, botón secundario, rueda, teclado, pulsación, doble toque, pellizco, desplazamiento y giro. |
| [Gestos](../motor/gestos.mjs) | Mide el centro, la distancia y el ángulo para dos dedos en catálogo, tren, pieza e inversores. El consumidor decide la acción de la cámara. |
| [Materiales](../motor/materiales.mjs) | Agrupa acabados por color dentro de cada generador. El acabado uniforme de puertas y pulsadores conserva el color en ambos costados. |

## Ciclo de vida

Construir la pieza o el tren antes de reservar la sesión. Al abrir, colocar canvas en el contenedor y asignar etiqueta accesible, foco y controles. Registrar eventos táctiles con eventos.signal. solicitarDibujo agrupa solicitudes del tren hasta el siguiente fotograma y permite solicitar otro durante la animación. Al cerrar, desconectar observadores y controles externos, cancelar animaciones, liberar la geometría y llamar a cerrarSesion. La sesión cancela el fotograma pendiente, retira los eventos, desacopla el lienzo y limpia las listas de renderizado. El contexto permanece disponible para la siguiente apertura.

El generador es dueño de los recursos compartidos de trenes y piezas instaladas. Usar su liberar() al retirar el conjunto. Para objetos de biblioteca de propiedad exclusiva, liberarPieza recorre geometrías, materiales y mapas, y los libera una vez por identidad.

## Cámara e interacción

orientar recibe centro, distancia, azimut y elevación en radianes. proyectarFrontal recibe las dos semidimensiones y el desplazamiento del frustum en unidades de escena. El consumidor calcula la escala para el rectángulo disponible. Los encuadres guardados conservan el convenio de giro local y desplazamientos normalizados. La vista del catálogo sin encuadre personalizado continúa utilizando perspectiva durante la transición.

El giro se mide con el ángulo corto entre muestras. Se activa desde 40 píxeles de separación y 0,14 radianes acumulados. Al iniciar otro gesto reiniciar angAcum y girando. Mantener el sentido de a4fa90a y la separación entre arrastre, pulsación y doble toque.

## Alcance e integración

Abrir con abrirSesion(T, densidad) y pasar la sesión a controlarCamara junto con girar, desplazar, pellizco y doble. El desplazamiento recibe píxeles de pantalla y el pellizco usa Y positiva hacia arriba. El arrastre empieza a 5 px. Al levantar un dedo después de un gesto múltiple, esperar a que se suelten todos. Los manejadores se retiran con el AbortController de la sesión.

El tren alterna la sesión con la pieza aislada o el [cuadro frontal](cuadros-3d.md). Al aislar una pieza, suspender y reanudar conservan la escena del tren. Las 22 fichas de Biblioteca comparten sesión y cámara ortográfica por documento. El Estudio reutiliza el renderizador y controlarCamara sobre el contenedor estable. habilitada bloquea los gestos al editar notas. arrastrar y finArrastre reservan el trazado de zonas para la revisión. Compartir código entre páginas HTML no conserva un contexto WebGL al navegar. La [navegación](navegacion-2.md) restaura la vista mediante el historial cuando el navegador reconstruye el documento.

Ejecutar npm.cmd test para comprobar los controles y la reutilización del lienzo. Ejecutar node tests/estudio.cjs al cambiar la sesión o las piezas.
