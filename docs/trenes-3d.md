# Trenes 3D

## Entrada y destinos

[Visor](../planos/visor.mjs) abre `planos.html` en 3D. Si falta un destino, se elige M1. El recorrido interactivo usa exclusivamente geometría 3D y conserva los datos geométricos y los originales en `Documentación`.

- [Unidad desde cubierta](../planos.html?unidad=ut600-5&alcance=unidad&camara=arriba). Sin `elemento`, `alcance=unidad` muestra la composición. Se admiten `ut500-4`, `ut500-5`, `ut550-4` y `ut600-5`.
- [Coche desde bajos](../planos.html?elemento=ut600-m1&unidad=ut600-5&camara=abajo). Al indicar `elemento` se resuelve su coche y se prefiere la unidad solicitada si contiene ese coche.
- `camara` admite `libre`, `izquierdo`, `derecho`, `arriba`, `abajo`, `frente` y `final`. Los extremos de una composición corresponden a cabinas. Se ignoran valores desconocidos.
- Los montajes conservan su identificador. Los ejes se localizan mediante su padre. Para un térmico se resuelve el armario y se conserva el destino hasta abrir su cuadro.

## Selección e interacción en el tren

Al seleccionar un montaje en la [escena](../planos/escena.mjs) se muestra su rótulo, su función cuando existe y las acciones aplicables al elemento:

- **Encuadre y aislamiento:** `Encuadrar`, `Acercarse` y `Aislar coche` para pasar de unidad completa a coche individual conservando la selección.
- **Orientación:** `Voltear coche` en coches aislados y `Ver el otro lado de la puerta` en puertas de viajeros, cabina y paso.
- **Acciones:** apertura de puertas y armarios, elevación y plegado del pantógrafo y apertura de **Ver panel** en [cuadros BT](cuadros-3d.md) y panel neumático.
- **Catálogo:** enlace directo a la ficha 3D de la pieza en `catalogo/`.

El resaltado de elementos destacados (`destacar()`) pulsa durante 3,6 s y después pasa a reposo para evitar renderizado continuo.

## Materiales y ventanas

Las caras exteriores de las puertas de viajeros y de cabina comparten la plata de la envolvente. La puerta de viajeros comparte el color del revestimiento interior y alinea su banda negra exterior con la franja lateral del coche. Los detalles de cada cara se montan en el mismo modelo para todas las series.

El [constructor de ventanas](../models/ventana.mjs) comparte el cristal entre el salón, las puertas y la cabina. Los huecos laterales del salón se abren en la carrocería, la franja exterior y el revestimiento interior a partir de los vanos de cada coche. Los paños registrados como opacos conservan su acabado.

El sistema de [pegatinas y gráficos planos](pegatinas-3d.md) reutiliza cada diseño WebP en distintas superficies fijas o móviles del tren.

Las 33 láminas A3 y los PDF originales se consultan en [Documentación](../documentacion.html) y enlazan con cámaras de Trenes. Sin WebGL se conservan el aviso, las fichas enlazadas, el buscador y los documentos.

## Validación

Con el servidor activo ejecutar `npm.cmd test`. `tests/planos-web.cjs` verifica los originales, el aviso sin WebGL y las cámaras móviles para seis modelos. `tests/trenes.cjs` cubre capas, gestos y geometría. `tests/generador.cjs` verifica los colores de las hojas. `tests/navegacion.cjs` comprueba las cuatro composiciones, retorno y [cuadros BT](cuadros-3d.md). `tests/validacion.cjs` mide la entrada directa 3D.

### Material de puertas y obstáculos durante el acercamiento

Las superficies plateadas de las puertas conservan el material iluminado de la carrocería. Los detalles de contraste mantienen su material. La ocultación comprueba una cuadrícula sobre la puerta o el armario y se aplica durante el recorrido al BT. Si otro armario o puerta intercepta la vista, el visor oculta también sus detalles identificados durante el fotograma. La escena recupera su estado al terminar el dibujo y respeta las capas ocultadas manualmente.
