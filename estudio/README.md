# Estudio de piezas · MetroEdu

Desde la raíz, ejecuta `npm.cmd run estudio` en Windows o `npm run estudio` en Linux y abre [el estudio](http://127.0.0.1:3100/). Requiere Python 3.11 y navegador con WebGL para 3D. Ctrl+C detiene el servidor. El servidor escucha exclusivamente en la máquina local. En pantalla táctil se usa en el mismo dispositivo o mediante emulación.

1. Elige Biblioteca o Trenes, coche y pieza. El buscador filtra por nombre o identificador dentro del origen elegido. Puedes guardar la URL con el identificador de pieza.
2. En 3D arrastra para girar, usa la rueda o pellizca para ampliar. Mayús y arrastre desplazan la imagen. En los planos heredados de tren arrastra directamente. Encuadrar recupera el estado inicial.
3. Pulsa una pieza o usa el selector de componentes. Aislar, Transparentar y Ocultar afectan a la inspección. Mostrar todo recupera la visibilidad. En Coche pulsa un montaje identificable para abrirlo aislado.
4. Prueba abre la ficha interactiva de biblioteca con sus controles. Para anotar una zona vuelve a 3D. Si comparas una nota antigua de Biblioteca en 2D, usa su captura como referencia de la zona. En la tapa del pulsador de cabina y las puertas de armario usa la barra de tiempo, pausa o cambia la velocidad.
   En una puerta de viajeros elige Apertura o Pulsador en la barra inferior. Puedes parar a mitad de apertura y probar el pulsador sin cerrar la puerta. En 3D elige la cara que quieras revisar. Coche permite ver el movimiento en el montaje. Encuadrar reinicia ambas acciones.
5. Usa + Nota para el objeto o la selección, Punto para señalar y Zona para dibujar un rectángulo. Escribe la indicación y adjunta opcionalmente una foto. Guarda cada nota. En móvil abre Piezas o Notas desde la barra superior.
6. Pendientes reúne todos los objetos sin aprobar. Pide en el chat «Aplica los comentarios pendientes del estudio». Ver recupera la vista. Comparar enfrenta la captura original y la actual, junto a la referencia si existe. Cambia el estado a Aprobado o vuelve a Pendiente y añade otra nota con los ajustes.

En 3D, gira con el ratón, desplaza con Mayús y arrastre y ajusta el zoom. Guardar encuadre 3D escribe la vista en planos/encuadres.json, compartido con el visor. Encuadrar recupera esa vista. Restaurar original elimina el ajuste activo. Para una puerta elige Exterior o Interior antes de ajustar la cámara. Al girar cambia la cara activa. Cada cara tiene un encuadre común a todos los montajes de su modelo. En Trenes aparecen las dos familias de puertas. Para localizar un montaje concreto busca su identificador completo.

El velocímetro, el voltímetro, el esfuercímetro, el indicador de presiones y la botonera UT 500 abren en 3D. Para comentar una pieza elígela en el modelo. Para cambiar lecturas o accionar las teclas usa Prueba.

El tema claro es el inicial. La luna recuerda la preferencia del navegador. Los comentarios se guardan en la carpeta hermana `.metroedu-estudio`. Conserva una copia para trasladarlos a otra máquina. La aplicación pública funciona por separado.

El estudio utiliza proporciones aproximadas y referencias visuales. El servidor local guarda notas y fotos en disco. La aplicación carece de conexión con agentes o servicios externos. Solo el usuario inicia el trabajo desde el chat. Al detectar cambios en los módulos, el navegador vuelve a cargar la pieza y el modo abiertos sin caché. Si estás anotando, la actualización espera a que guardes o canceles. Las notas se actualizan desde disco.

[Arquitectura](../docs/estudio/arquitectura.md) · [Comentarios](../docs/estudio/comentarios.md) · [Objetos](../docs/estudio/objetos.md) · [Validación](../docs/estudio/validacion.md) · [Agentes](AGENTS.md)
