# Pegatinas y gráficos planos en 3D

Este sistema gestiona pegatinas, pictogramas, rótulos y otros gráficos planos del tren sobre cristales, hojas móviles, paredes, armarios o superficies inclinadas. Cada diseño se registra una vez en [models/elementos.json](../models/elementos.json) con su archivo WebP bajo `models/pegatinas/` y se construye con [models/pegatina.js](../models/pegatina.js).

## Imagen de trabajo e imagen del visor

**WebP para todas las texturas del visor.** Se conserva el original que convenga para editar cada diseño fuera de la edición del Aula (SVG si es vectorial, PNG u otra imagen si procede de foto o escaneo). Se exporta un WebP por diseño o variante gráfica aprobada.

| Diseño | Exportación |
| --- | --- |
| Pictogramas, fondos planos y texto fino | WebP sin pérdida como referencia. Usar con pérdida únicamente si mantiene trazos y contraste en el visor. |
| Fotografías, texturas o ilustración con degradados | WebP con pérdida, ajustado al encuadre más cercano en el que deba verse. |
| Contorno recortado o partes transparentes | WebP con alfa. Mantener el blanco impreso opaco y reservar la transparencia para los huecos reales. |

Recortar el margen sobrante, conservar la proporción y exportar en sRGB sin metadatos innecesarios. Usar en el lado largo **256 px** (iconos y señales de suelo) o **384–512 px** como máximo cuando haya texto que deba leerse de cerca. Subir a **768 o 1024 px** solo si una vista de detalle exige distinguir trazos ilegibles a 512 px. Como referencia orientativa de peso, apuntar a **≤ 5 KB** en pictogramas simples y **≤ 10–15 KB** en rótulos con texto, eligiendo la exportación más ligera (comparando pérdida ~80–85 frente a sin pérdida) que cumpla en móvil y escritorio. En pegatinas rectangulares opacas usar `transp: false` y reservar `transp: true` para siluetas recortadas o huecos reales. El tamaño de descarga y la memoria gráfica se miden por separado: bajar la calidad de compresión reduce la descarga, mientras que bajar las dimensiones reduce la textura decodificada.

## Registro y montaje

| Elemento | Ubicación |
| --- | --- |
| Textura WebP | `models/pegatinas/<nombre>.webp` |
| Ficha del catálogo | Entrada en [models/elementos.json](../models/elementos.json) (`modulo: "pegatina.js"`, `imagen`, `proporcion`, `transp`, `dobleCara`, `series`) |
| Constructor 3D | [models/pegatina.js](../models/pegatina.js), que reutiliza textura/material y notifica su carga con `alCargarPegatina` |
| Montaje en tren | [planos/generador.mjs](../planos/generador.mjs) (`pegatina` / `pegatinaCatalogo`), compartiendo geometría de plano y materiales en caché |

Cada montaje se vincula al soporte que decora (hoja móvil, cristal, pared, armario o suelo). La anchura se deriva de la proporción del archivo a partir de la altura especificada. Cada cara fija sus propios ejes para leer el texto desde el lado correcto, incluso en coches invertidos.

## Integración con el visor

1. **Resolver los anclajes en el constructor.** En las puertas ([planos/puerta.mjs](../planos/puerta.mjs) y [models/ventana.mjs](../models/ventana.mjs)), vincular cada pegatina a la hoja y actualización de matrices que usa el cristal, incluido el recorrido de apertura y el agrupado de mallas. En zonas fijas conserva la transformación local del coche o del armario.
2. **Resolver cada cara de forma explícita.** Dibujar el gráfico por una sola cara. Si debe leerse desde ambos lados del cristal, montar una instancia por cara con sus ejes de lectura y reutilizar el WebP si el arte coincide.
3. **Mantener la interacción de la pieza.** Las pegatinas son decoración. Comparten la visibilidad de la superficie, su recorte por capas y su comportamiento al ocultar el soporte.
4. **Compartir recursos.** Dentro de un generador o sesión, reutilizar la geometría del plano (`PlaneGeometry(1, 1)`), la carga de textura por URL y el material por textura y acabado. Notificar redibujado cuando terminen de cargar (`alCargarPegatina`). Un error de imagen deja visible la superficie. Liberar los recursos compartidos con el generador siguiendo el [ciclo de vida del motor](motor-3d.md).

## Edición sin conexión y validación

[tools/edicion.mjs](../tools/edicion.mjs) incluye automáticamente todos los archivos `*.webp` de `models/pegatinas/` en el paquete básico offline. Al añadir o modificar una pegatina:

1. Ejecutar `npm.cmd run test:fast` y `npm.cmd run test:catalogo` (verifica encuadre completo en 3D y Prueba en los tres tamaños de pantalla).
2. Comprobar apertura y cierre si va sobre puerta móvil, lectura desde ambas caras y en coches invertidos.
3. Verificar que no haya rutas rotas ni pesos excesivos antes de publicar.
