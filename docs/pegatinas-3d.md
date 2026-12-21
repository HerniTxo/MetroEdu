# Pegatinas y gráficos planos en 3D

Propuesta para una implementación futura. El mismo sistema servirá para pegatinas, pictogramas, rótulos y otros gráficos planos en cualquier parte del tren. Se podrá montar sobre un cristal, una hoja móvil, una pared, la cara de un armario o una superficie inclinada. Cada diseño se autoriza y registra una vez, y se instala donde corresponda. La pegatina de seguridad adjunta se usa aquí como muestra de tamaño y compresión.

## Imagen de trabajo e imagen del visor

**WebP para todas las texturas del visor.** Se conserva el original que convenga para editar cada diseño: SVG si ya es vectorial, PNG u otra imagen si procede de una foto o un escaneo. Los originales de trabajo quedan fuera de la edición del Aula. Se exporta un WebP por diseño o variante gráfica aprobada. No hace falta vectorizar los textos ni crear dos sistemas de renderizado.

| Diseño | Exportación inicial |
| --- | --- |
| Pictogramas, fondos planos y texto fino | WebP sin pérdida como referencia. Probar con pérdida y conservarlo únicamente si mantiene los trazos y el contraste en el visor. |
| Fotografías, texturas o ilustración con degradados | WebP con pérdida, ajustado al encuadre más cercano en el que deba verse. |
| Contorno recortado o partes transparentes | WebP con alfa. Mantener el blanco impreso opaco y reservar la transparencia para los huecos reales. |

Recortar el margen sobrante, conservar la proporción y exportar en sRGB sin metadatos innecesarios. Probar primero con el lado largo a **256 px** (iconos y señales de suelo) o **384–512 px** como máximo cuando haya texto que deba leerse de cerca. Subir a **768 o 1024 px** solo si una vista de detalle exige distinguir trazos que no se lean a 512 px. Como referencia orientativa de peso, apuntar a **≤ 5 KB** en pictogramas simples y **≤ 10–15 KB** en rótulos con texto, eligiendo la exportación más ligera (comparando pérdida ~80–85 frente a sin pérdida) que cumpla en móvil y escritorio. En pegatinas rectangulares opacas usar `transp: false` y reservar el canal alfa (`transp: true`) para siluetas recortadas o huecos reales. El tamaño de descarga y la memoria gráfica se miden por separado: bajar la calidad de compresión reduce la descarga, mientras que bajar las dimensiones reduce la textura decodificada. Si un texto importa para la consulta técnica, guardar su transcripción en los datos del diseño para mostrarla como texto accesible cuando exista una ficha que la necesite.

La muestra original ocupa **1.295.122 bytes** (719 × 2188 px). El WebP proporcionado ocupa **20.620 bytes** (300 × 913 px, con alfa), aproximadamente **63 veces menos**. La muestra sirve para probar exportaciones inferiores y comparar los cuatro pictogramas en pantalla. El tamaño de descarga y la memoria gráfica se miden por separado: bajar la calidad de compresión reduce la descarga, mientras que bajar las dimensiones reduce la textura decodificada.

## Catálogo de diseños y montajes

Separar el archivo visual de su posición. Los nombres de carpetas y campos siguientes son una propuesta de contrato.

| Registro | Campos |
| --- | --- |
| Diseño, en `datos/pegatinas.json` | `id` estable, `imagen` WebP bajo `models/pegatinas/`, dimensiones de exportación, descripción y transcripción si procede. La cara inversa solo requiere otro diseño cuando cambia el arte. |
| Montaje, junto a la configuración del objeto o del tren | ID, referencia al diseño, selector explícito de instalaciones o variantes, ID local de superficie, cara, centro `u,v`, tamaño y giro. Diferentes montajes pueden reutilizar el mismo diseño. |
| Superficie, en el constructor que la conoce | ID local, origen y dos ejes en coordenadas del objeto, anchura y altura útiles, normal de la cara y vínculo con la pieza móvil si corresponde. Una superficie puede ser toda una cara o una región seleccionada de ella. |

El centro se expresa de 0 a 1 desde la esquina inferior izquierda **mirando la cara elegida**. El tamaño se define mediante un solo valor editable: altura en milímetros o fracción de la altura útil. La anchura se deriva de la proporción del archivo. Cada cara fija sus propios ejes para leer el texto desde el lado correcto, incluso en coches invertidos. El giro se aplica alrededor de la normal. Para superficies con huecos o bordes recortados, declarar un área útil que contenga la pegatina. El primer alcance cubre superficies planas con cualquier orientación. En una superficie curva se podría reutilizar el mismo diseño y registro de montaje con una malla adaptada al contorno cuando haga falta.

La muestra de seguridad ilustra una altura de `1/3` de la altura útil del cristal, sin fijar hoja, cara ni posición. En el [constructor actual de puertas de viajeros](../planos/puerta.mjs), la luna mide 990 mm de alto, así que serían aproximadamente 330 mm de alto y 108 mm de ancho con la proporción del WebP. Es un ejemplo de escala, no un montaje registrado.

## Integración con el visor

1. **Resolver los anclajes en el constructor.** Registrar las superficies donde ya se conocen sus medidas, como en [puerta.mjs](../planos/puerta.mjs) y [ventana.mjs](../models/ventana.mjs). El montador común resuelve los registros solicitados y crea un plano en la cara indicada, con una separación pequeña respecto de la superficie para evitar parpadeos. El plano pertenece a la pieza que decora. En las puertas, vincularlo a la misma hoja y actualización de matrices que usa el cristal, incluido el recorrido de apertura y el agrupado de mallas. En una zona fija conserva la transformación local del coche o del armario.
2. **Resolver cada cara de forma explícita.** Dibujar el gráfico por una sola cara. Si debe leerse desde ambos lados del cristal, montar una instancia por cara con sus ejes de lectura y reutilizar el WebP si el arte coincide. El [cristal actual](../models/ventana.mjs) tiene material transparente y no escribe profundidad. Para pegatinas impresas, empezar con un material de color opaco con recorte alfa, prueba y escritura de profundidad. Comprobar el orden del cristal y del gráfico desde ambos lados. Reservar la mezcla alfa para diseños realmente translúcidos y probar su orden por separado.
3. **Mantener la interacción de la pieza.** Las pegatinas son decoración. Comparten la visibilidad de la superficie, su recorte por capas y su comportamiento al ocultar el soporte. Resolver los impactos como parte del soporte, incluidos los transparentes y los agrupados, sin duplicar la ruta de selección del cristal ni añadir una ficha por pegatina. La identificación de la hoja que usa [controlarApertura](../planos/modelos-puerta.mjs) debe conservarse por separado de la identificación para el usuario.
4. **Compartir recursos.** Dentro de un generador o sesión, reutilizar la geometría del plano y una carga de textura por URL. Compartir también el material por textura y acabado. Cargar solo los diseños que se usan en la escena y pedir un redibujado cuando terminen de cargar, si la escena sigue activa. Un error de imagen deja visible la superficie. Liberar los recursos compartidos con el generador cuando se retire el último consumidor, siguiendo el [ciclo de vida del motor](motor-3d.md).
5. **Agrupar si la medición lo justifica.** Empezar con WebP individuales y dos triángulos por plano. Agrupar instancias del mismo diseño y acabado cuando respeten selección, capas y movimiento. Considerar un atlas solo si muchos diseños coinciden habitualmente en pantalla y se detecta un coste real en cargas o llamadas de dibujado. Un atlas obliga a reservar margen entre recortes para el filtrado y a descargar juntos diseños que quizá no se usen.

## Edición sin conexión y validación

Cuando se implante, añadir al [inventario de edición](../tools/edicion.mjs) el registro y cada WebP referenciado por montajes publicados, una vez por ruta. Resolver rutas relativas para que funcionen bajo `/MetroEdu/` y excluir las fotos originales y las pruebas de exportación. La carga en el visor seguirá siendo bajo demanda, aunque los recursos publicados queden disponibles en la edición sin conexión.

Empezar con un montaje aprobado en superficie móvil y otro en superficie fija. Comprobar apertura y cierre de la puerta, ambas caras, lectura en un coche invertido, selección del soporte y visibilidad por capas. Comparar un encuadre general y el más cercano en móvil y escritorio para detectar parpadeo, reflejo invertido o pérdida de legibilidad. Medir bytes, texturas únicas y llamadas de dibujado antes y después en un coche y en la unidad completa. Verificar que repetir un diseño no añade descargas y que el dibujo sigue disponible sin red. Validar IDs, referencias, coordenadas y que el rectángulo girado quede dentro de su zona útil.
