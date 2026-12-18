# Trenes 3D · fase 6

## Entrada y destinos

[Visor](../planos/visor.mjs) abre planos.html en 3D. Si falta un destino, se elige M1. El recorrido interactivo usa exclusivamente geometría 3D. El visor, la pieza aislada y los planos heredados ya no dibujan cotas. Conservar los datos geométricos y los originales.

- [Unidad desde cubierta](../planos.html?unidad=ut600-5&alcance=unidad&camara=arriba). Sin elemento, alcance=unidad muestra la composición. Se admiten ut500-4, ut500-5, ut550-4 y ut600-5.
- [Coche desde bajos](../planos.html?elemento=ut600-m1&unidad=ut600-5&camara=abajo). Al indicar elemento se resuelve su coche y se prefiere la unidad solicitada si contiene ese coche.
- camara admite libre, izquierdo, derecho, arriba, abajo, frente y final. Los extremos de una composición corresponden a cabinas. Se ignoran valores desconocidos.
- Los montajes conservan su identificador. Los ejes se localizan mediante su padre. Para un térmico se resuelve el armario y se conserva el destino hasta abrir su cuadro.

## Aislar pieza

Al seleccionar un montaje exterior con posición propia, Aislar pieza abre [la previsualización](../planos/preview.mjs). La [escena](../planos/escena.mjs) suspende el tren mientras se usa el lienzo compartido. Al cerrar se reanuda únicamente si sigue siendo la escena activa. Conservar el estado de cámara, selección y capas. No reconstruir el tren al cerrar el diálogo. Si falla la apertura, devolver el control al tren.

## Compatibilidad y materiales

Los enlaces vista=2d se resuelven en 3D. Una cámara explícita válida tiene prioridad. El montaje determina el costado, los bajos, la cubierta o el extremo. En el interior se retira el techo y se aproxima la cámara. Si se pide un componente sin proyección individual, se identifica su referencia y se conserva el identificador original para compartir. Los cuadros y térmicos se abren mediante el armario correspondiente. El Estudio trabaja con pieza o coche. En las revisiones antiguas consultar la captura original.

Las caras exteriores de las puertas de viajeros y de cabina comparten la plata de la envolvente. La puerta de viajeros comparte el color del revestimiento interior y alinea su banda negra exterior con la franja lateral del coche. Los detalles de cada cara se montan en el mismo modelo para todas las series.

El [constructor de ventanas](../models/ventana.mjs) comparte el cristal entre el salón, las puertas y la cabina. Los huecos laterales del salón se abren en la carrocería, la franja exterior y el revestimiento interior a partir de los vanos de cada coche. Los paños registrados como opacos conservan su acabado.

La [propuesta para pegatinas y gráficos planos](pegatinas-3d.md) define cómo reutilizar un diseño en distintas superficies fijas o móviles del tren.

Las 33 láminas A3 siguen disponibles como originales y enlazan con cámaras. Las láminas y los PDF se consultan en [Documentación](../documentacion.html). Sin WebGL se conservan el aviso, las fichas enlazadas, el buscador y los documentos. Los SVG originales permanecen en disco. No generar una segunda geometría para esta situación.

## Validación

Con el servidor activo ejecutar npm.cmd test y después node tests/estudio.cjs. tests/planos-web.cjs verifica los originales, el aviso sin WebGL y las cámaras móviles para seis modelos. tests/trenes.cjs cubre capas, gestos y geometría. tests/generador.cjs verifica los colores de las hojas. tests/navegacion.cjs comprueba las cuatro composiciones, enlaces antiguos, retorno desde pieza por comparación de capturas y [cuadros BT](cuadros-3d.md). tests/validacion.cjs mide la entrada directa 3D. No comparar sus bytes iniciales con los del anterior arranque SVG.

### Material de puertas y obstáculos durante el acercamiento

Las superficies plateadas de las puertas conservan el material iluminado de la carrocería. Los detalles de contraste mantienen su material. La ocultación comprueba una cuadrícula sobre la puerta o el armario y se aplica durante el recorrido al BT. Si otro armario o puerta intercepta la vista, el visor oculta también sus detalles identificados durante el fotograma. La escena recupera su estado al terminar el dibujo y respeta las capas ocultadas manualmente.
