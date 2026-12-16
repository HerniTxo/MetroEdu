# Estudio de piezas · MetroEdu

Desde la raíz, ejecuta `npm.cmd start` en Windows o `npm start` en Linux y abre [el estudio](http://127.0.0.1:3000/estudio/) (o mantén pulsado «MetroEdu» en la barra superior). En GitHub Pages funciona en modo consulta (sin edición en disco). Requiere Python 3.11 y navegador con WebGL para 3D. Ctrl+C detiene el servidor. En pantalla táctil se usa en el mismo dispositivo o mediante emulación.

## Consultar las revisiones

[Revisiones pendientes en el móvil](https://hernitxo.github.io/MetroEdu/estudio/#revisiones) abre una lista de propuestas públicas. Busca por palabra o motivo y pulsa el nombre de un modelo. Los enlaces con flecha llevan al tren cuando la pieza carece de vista independiente. Puedes volver a abrir la lista desde el visor. No hay envío de comentarios, notas ni fotos desde GitHub Pages.

## Explorar

1. Elige Todos los modelos o filtra por origen y categoría. Busca por nombre o código y elige una instalación. En Trenes puedes seleccionar el coche y pulsar Explorar coche. La dirección del navegador conserva el identificador de la pieza y el modo.
2. En 3D arrastra para girar, usa la rueda o pellizca para ampliar. Mayús y arrastre desplazan la imagen. Encuadrar recupera el estado inicial.
3. Pulsa una pieza o usa el selector de componentes. Aislar, Transparentar y Ocultar afectan a la inspección. Mostrar todo recupera la visibilidad. En Coche pulsa un montaje identificable para abrirlo aislado.
   En Coche, Vista interior quita el techo y orienta la cámara hacia el salón. Los botones activos indican las capas visibles. Puedes quitar los laterales, el frontal y la cabina de forma independiente. Desliza la fila de botones en pantallas estrechas. Toca una pieza identificada y usa Volver al coche para recuperar la cámara y las capas. Mostrar todo recupera las capas sin mover la cámara.

   Información del modelo muestra mallas, geometrías, materiales y triángulos. En Coche cuenta toda la escena, incluidas las capas ocultas y las repeticiones de las mallas agrupadas. No mide llamadas de dibujo ni tiempo de renderizado.

4. Prueba abre la ficha interactiva de biblioteca con sus controles. Para anotar una zona vuelve a 3D. Si comparas una nota antigua en 2D, usa su captura como referencia de la zona. En la tapa del pulsador de cabina y las puertas de armario usa la barra de tiempo, pausa o cambia la velocidad.
   En una puerta de viajeros elige Apertura o Pulsador en la barra inferior. Puedes parar a mitad de apertura y probar el pulsador sin cerrar la puerta. En 3D elige la cara que quieras revisar. Coche permite ver el movimiento en el montaje. Encuadrar reinicia ambas acciones.
## Dejar indicaciones en local

Abre Modo edición. Elige Punto, Zona o + Nota. Indica la revisión relacionada si procede, el tipo de cambio y su alcance. Si llegaste desde una propuesta, comprueba el identificador seleccionado. Puedes elegir Otra indicación para algo nuevo. Si no reconoces una pieza, marca su ubicación en Coche y describe qué debería poder seleccionarse.

El alcance empieza en Por decidir. Puedes señalar un montaje, el modelo en una serie o el modelo completo. Comprueba los afectados antes de guardar. La lista muestra ejemplos y el registro conserva todos los identificadores previstos. Una serie no implica necesariamente una variante. Las equivalencias deben confirmarse antes de extender una corrección.

Escribe lo que quieres ver o hacer y qué debe conservarse. Puedes adjuntar una foto. Por ejemplo, «R05. Quiero seleccionar el banco entero, mantener la forma actual y que esta corrección afecte solo a esta instalación». Guarda y pide en el chat aplicar esa nota cuando quieras iniciar el trabajo.

En Modo edición, Pendientes reúne todos los objetos sin aprobar. Pide en el chat «Aplica los comentarios pendientes del estudio». Ver recupera la vista. Comparar enfrenta la captura original y la actual, junto a la referencia si existe. Cambia el estado a Aprobado o vuelve a Pendiente y añade otra nota con los ajustes.

En 3D, gira con el ratón, desplaza con Mayús y arrastre y ajusta el zoom. Guardar encuadre 3D escribe la vista en planos/encuadres.json, compartido con el visor. Encuadrar recupera esa vista. Restaurar original elimina el ajuste activo. Para una puerta elige Exterior o Interior antes de ajustar la cámara. Al girar cambia la cara activa. Cada cara tiene un encuadre común a todos los montajes de su modelo. En Trenes aparecen las dos familias de puertas. Para localizar un montaje concreto busca su identificador completo.

El velocímetro, el voltímetro, el esfuercímetro, el indicador de presiones y la botonera UT 500 abren en 3D. Para comentar una pieza elígela en el modelo. Para cambiar lecturas o accionar las teclas usa Prueba.

El tema claro es el inicial. La luna recuerda la preferencia del navegador. Los comentarios se guardan en la carpeta hermana `.metroedu-estudio`. Conserva una copia para trasladarlos a otra máquina. La aplicación pública funciona por separado.

El estudio utiliza proporciones aproximadas y referencias visuales. El servidor local guarda notas y fotos en disco. La aplicación carece de conexión con agentes o servicios externos. Solo el usuario inicia el trabajo desde el chat. Al detectar cambios en los módulos, el navegador vuelve a cargar la pieza y el modo abiertos sin caché. Si estás anotando, la actualización espera a que guardes o canceles. Las notas se actualizan desde disco.

[Arquitectura](../docs/estudio/arquitectura.md) · [Comentarios](../docs/estudio/comentarios.md) · [Objetos](../docs/estudio/objetos.md) · [Validación](../docs/estudio/validacion.md) · [Agentes](AGENTS.md)
