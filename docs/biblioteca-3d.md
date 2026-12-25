# Biblioteca 3D

## Estado

Las fichas 3D registradas en [elementos.json](../models/elementos.json) (89 fichas entre piezas de cabina, mandos, instrumentos, cuadros y pegatinas) cargan `modelo(T, ficha)` bajo demanda y comparten un renderizador y un lienzo por documento. La cámara ortográfica calcula el encuadre con los límites iniciales del objeto para que una acción no cambie el zoom. Los instrumentos analógicos y la botonera UT 500 abren de frente por defecto; las demás fichas permiten alternar entre frente y vista inicial.

| Ficha | Piezas y comportamiento |
| --- | --- |
| [Voltímetro](../models/voltimetro.js) | Aguja física sobre eje local, escala de tensión y lectura en kV. |
| [Esfuercímetro](../models/esfuercimetro.js) | Aguja con cero central y valores en ambos sentidos. |
| [Velocímetro](../models/velocimetro.js) | Arco de velocidad, objetivo, cifras y parpadeo al superar el objetivo. |
| [Presiones](../models/presiones.js) | Dos arcos independientes con sus controles TDP y freno. |
| [Botonera UT 500](../models/botonera-ut500.js) | 21 teclas físicas con rótulos, posición, iluminación, control por impacto y botones accesibles. |

Las carcasas, el espesor, los biseles y los recorridos son aproximaciones visuales. Los gráficos parten de las escalas originales.

## Contrato de construcción

[Instrumentación](../models/instrumentacion.mjs) contiene utilidades de construcción internas. Los módulos de ficha crean geometría y materiales propios. La cara mira a +Z. El origen se sitúa en el centro del frontal. La escala conserva las unidades gráficas del diseño original y el lienzo invierte Y respecto a la escena. El SVG estático de la escala se decodifica al crear la pieza y se pinta sobre una `CanvasTexture` en sRGB. Las partes móviles se excluyen del gráfico estático. Las lecturas digitales actualizan la textura existente. La botonera repinta solo las teclas cuyo estado varía y comparte material entre sus 21 teclas.

En este grupo cada objeto tiene nodos `carcasa`, `bisel` y `escala`. Los analógicos añaden `aguja` y `eje`. Las teclas usan `tecla/<id>` y `tecla/<id>/rotulo`. Mantener las rutas de `userData.componente` y las claves de `models/elementos.json` al modificar el diseño. El nombre `escala` identifica también el plano que guarda el tamaño gráfico en `userData.superficie`. Al retirar la ficha se liberan mallas, materiales, texturas y lotes mediante `liberarPieza`.

[Prueba del Catálogo](../catalogo/prueba.mjs) aplica el encuadre por ID si existe. Vista frontal recupera el frente ortográfico. En el Catálogo, `3D` sirve para inspeccionar la estructura y los componentes; `Prueba` carga los controles interactivos de la ficha.

Las agujas interpolan desde el ángulo visible durante 300 ms. La revisión de pantalla invalida animaciones y cargas anteriores al cambiar de objeto. La selección por rayo usa la cámara ortográfica actual. Las teclas delegan en los mismos controles accesibles que el teclado. El aviso de sobrevelocidad alterna las cifras cada 500 ms mientras siga activa esa lectura.

## Inversores

[Inversor](../models/inversor.js) construye las variantes registradas en [modelos](../datos/modelos.mjs) (`inversor-individual`, `alojamiento-inversor` y `manipulador-ut500`). Para cambiar el mando usar la transición del grupo desde su pose visible, incluso cuando otra acción interrumpe el recorrido. Comprobar neutro, inserción, ambos sentidos y retirada.

Los SVG de escalas y rótulos viven dentro del modelo. Los [cuadros BT](cuadros-3d.md) reutilizan el térmico con cámara frontal fija. Sin WebGL la ficha conserva los textos y controles y avisa de que falta la imagen.

## Validación

Con el servidor local activo, ejecutar `npm.cmd run test:catalogo` (comprueba encuadre en tres tamaños y catálogo 3D en Chromium), `npm.cmd run test:fast` y `node tests/catalogo.cjs`. Verificar a mano los encuadres estrechos y las acciones momentáneas al modificar geometría.
