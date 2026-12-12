# Visor técnico de MetroEdu

## Estado actual

- El [coche intermedio 3D](../coche-3d.html) permite girar el exterior y acercarse al panel neumático situado entre los bogies. Las cinco válvulas tienen un estado abierto o cerrado simulado.
- El visor incluye cuatro esquemas laterales interactivos, con un coche motor de cabeza y un coche intermedio de cada serie (500 y 600).
- La cabina de la serie 500 está reconstruida en 2D a partir de cuatro fotografías aportadas por el usuario. Se abre desde el coche motor de la serie 500 mediante «Entrar en la cabina».
- Los esquemas exteriores son orientativos y queda por contrastar su geometría y sus detalles con referencias verificadas.
- El cuadro eléctrico ferroviario forma parte del catálogo y es el modelo predeterminado.

El acceso «Explorar coche intermedio en 3D» de las dos series abre el mismo prototipo sin cabina. Tiene seis ventanas y tres puertas por lado, dos bogies, cuatro ejes y ocho ruedas. La vista completa y el acercamiento al panel funcionan dentro de la escena 3D. La distribución es orientativa.

## Evolución prevista del visor

- El exterior será un modelo 3D que permita girar alrededor del coche o la unidad, acercarse y seleccionar zonas del chasis, incluidos los bajos. Vincula cada zona seleccionable a la ubicación y al panel técnico correspondientes.
- Desde un fallo, acerca la cámara con una animación breve a la ubicación del panel. A continuación, representa la apertura y muestra el panel completo en 2D. Resalta los térmicos u otros componentes asociados y acerca la vista a su zona. Permite volver al panel completo y al punto de partida en el exterior.
- Usa el 3D para localizar equipos y el 2D para consultar paneles y componentes. Vincula ambas vistas con los mismos identificadores del catálogo, de forma que el panel 2D pueda prepararse y cargarse por separado. Ofrece acceso directo a la misma ficha desde el buscador y evita depender de la animación para consultar los datos. Respeta la preferencia del usuario de reducir el movimiento.

El [catálogo de elementos](../catalogo.html) lee `models/elementos.json`. Cada módulo exporta `svg(ficha)` y `modelo(THREE, ficha)`. El piloto común de los pupitres de las UT 500, 550 y 600 usa ACOPLAM. como rótulo de muestra. Las dimensiones son aproximadas.

[El piloto pulsador](../catalogo.html#pulsador-cabina) comparte geometría entre MANUAL y CON-FIRMAR. La protección opcional de metacrilato gira sobre la bisagra superior y se pliega hacia el marco por abajo. La tapa cerrada impide pulsar. La luz y la posición de la tecla se controlan por separado. La geometría está estimada a partir de las fotos y la asignación por serie queda pendiente.
