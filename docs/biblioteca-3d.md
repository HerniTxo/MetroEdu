# Biblioteca 3D · fase 5

## Estado

El catálogo contiene 22 fichas. Veinte cargan un módulo con modelo(T, ficha). Los dos inversores siguen abriendo un documento incrustado. De las veinte, quince aún ofrecen sus vistas heredadas y cinco entran directamente en la cámara frontal del modelo 3D.

| Ficha | Piezas y comportamiento |
| --- | --- |
| [Voltímetro](../models/voltimetro.js) | Aguja física sobre eje local, escala de tensión y lectura en kV. |
| [Esfuercímetro](../models/esfuercimetro.js) | Aguja con cero central y valores en ambos sentidos. |
| [Velocímetro](../models/velocimetro.js) | Arco de velocidad, objetivo, cifras y parpadeo al superar el objetivo. |
| [Presiones](../models/presiones.js) | Dos arcos independientes con sus controles TDP y freno. |
| [Botonera UT 500](../models/botonera-ut500.js) | 21 teclas físicas con rótulos, posición, iluminación, control por impacto y botones accesibles. |

Las carcasas, el espesor, los biseles y los recorridos son aproximaciones visuales. Los gráficos parten de las escalas originales. No se han dado de alta nuevos objetos reutilizables.

## Contrato de construcción

[Instrumentación](../models/instrumentacion.mjs) contiene utilidades de construcción internas. Los módulos de ficha crean geometría y materiales propios. La cara mira a +Z. El origen se sitúa en el centro del frontal. La escala conserva las unidades gráficas del diseño original y el lienzo invierte Y respecto a la escena. El SVG estático de la escala se decodifica al crear la pieza y se pinta sobre una CanvasTexture en sRGB. Las partes móviles se excluyen del gráfico estático. Las lecturas digitales actualizan la textura existente. La botonera repinta solo las teclas cuyo estado varía.

Cada objeto tiene nodos carcasa, bisel y escala. Los analógicos añaden aguja y eje. Las teclas usan tecla/<id> y tecla/<id>/rotulo. Mantener las rutas de userData.componente y las claves de models/elementos.json al modificar el diseño. El nombre escala identifica también el plano que guarda el tamaño gráfico en userData.superficie. Al retirar la ficha se liberan mallas, materiales y mapas mediante liberarPieza.

[Catálogo](../catalogo.js) aplica el encuadre del Estudio por ID si existe. Vista frontal recupera el frente ortográfico sin escribir en disco. En el Estudio, 3D sirve para señalar y guardar encuadres. Prueba carga los controles de la ficha. Las indicaciones de los deslizadores pertenecen a la ficha de prueba, no a la cámara guardada.

Las agujas interpolan desde el ángulo visible durante 300 ms. La revisión de pantalla invalida animaciones y cargas anteriores al cambiar de objeto. La selección por rayo usa la cámara ortográfica actual. Las teclas delegan en los mismos controles accesibles que el teclado. El aviso de sobrevelocidad alterna las cifras cada 500 ms mientras siga activa esa lectura.

## Transición y siguiente paso

Se conserva la vía SVG heredada para las revisiones antiguas y como alternativa si falla WebGL. En uso 3D normal las cinco fichas carecen de selector 2D. La retirada de la representación duplicada sigue abierta.

1. Extraer de models/inversor-individual.html y models/alojamiento-inversor.html la construcción y las acciones. Mantener los enlaces históricos y las posiciones del mando. Registrar los nuevos módulos en datos/modelos.mjs antes de cambiar las fichas. Comprobar la inserción y retirada en la misma sesión de catálogo.
2. Migrar los quince selectores restantes a posiciones de cámara. Mantener acciones por impacto y teclado, sonidos, enclavamientos y estados momentáneos. Comprobar el frente de cada objeto en escritorio y móvil. Separar la lectura de notas antiguas de las rutas públicas antes de retirar fuentes SVG.
3. Ejecutar node tests/catalogo.cjs con el servidor del Aula activo, node tests/estudio.cjs con su almacén temporal y npm.cmd test. La prueba de catálogo recorre las 22 fichas en Chromium. Comprueba los cinco modelos con WebGL, los controles de los instrumentos, la reutilización del lienzo, la botonera y el velocímetro sin WebGL. El recorrido general comprueba presencia del lienzo, no todas las acciones de cada objeto.
