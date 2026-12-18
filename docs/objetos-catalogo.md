# Objetos del catálogo de MetroEdu

Aplica estas normas al añadir o revisar una ficha de [el Estudio](../estudio/index.html). Complementan [la arquitectura](arquitectura.md) y [navegación](navegacion-2.md).

## Identidad y series

- Registra cada objeto en [elementos.json](../models/elementos.json) con ID único y estable, nombre, ubicación, escala, series y módulo o visor. Conserva los enlaces directos de la forma `estudio/#id/Prueba` y la redirección histórica `catalogo.html#id`.
- Asigna al menos una serie en `series`, como números enteros sin duplicados. Si la asignación es provisional, usa `serieProvisional: true` y muestra «Por confirmar» junto a las series. En el catálogo actual, la maneta de puertas corresponde a las UT 500 y 550. El resto de los modelos corresponde a las UT 500, 550 y 600. Consulta las referencias de cada objeto nuevo antes de elegir su serie.
- Al contrastar la asignación, actualiza la lista y retira la marca provisional. Identifica también dimensiones o recorridos aproximados. Usa fuentes verificadas para documentar relaciones técnicas.

## Visor y controles

- Registra el constructor en datos/modelos.mjs. Usa un modelo 3D con cámara frontal ortográfica. Reserva los gráficos SVG para superficies del modelo. Comprueba el aviso y los controles sin WebGL.
- Mantén la imagen despejada. Sitúa los controles de cámara sobre ella y las acciones debajo. Conserva nombre, ubicación y series en la cabecera.
- Limita el texto visible a los datos de la ficha, las etiquetas breves de los controles y los estados o avisos que aporten información. Omite las instrucciones sobre dónde tocar, cómo pulsar, arrastrar o girar y las notas de escala, proporciones o recorridos estimados. Registra estas aproximaciones en los datos o la documentación del modelo.
- Permite actuar sobre las piezas de la imagen siempre que se puedan identificar. Ofrece también botones debajo para las mismas acciones. Sincroniza posición, iluminación, estado pulsado y disponibilidad de los controles desde una sola ficha. Usa un único botón «Pulsar» por pulsador. Respeta las protecciones y el comportamiento momentáneo o enclavado de cada simulación.
- Reproduce la distribución física de las posiciones. Usa una cruceta para la maneta de puertas, un arco para un selector giratorio y una columna para una palanca vertical. En el alojamiento del inversor sitúa atrás a la izquierda, neutro arriba en el centro y adelante a la derecha. Separa insertar y retirar de las tres posiciones.
- Para pocas opciones usa botones con la selección visible. Reserva los desplegables para listas largas como la colección completa. Para los ajustes continuos, usa un control deslizante sin botones de incremento ni decremento.

## Movimiento e interacción

- Anima brevemente cada acción. Gira sobre el eje real, desplaza la pieza móvil y usa transiciones suaves para la luz. Usa unos 300 ms para que se distinga el recorrido entre posiciones. Comprueba los estados intermedios desde el frente y en ángulo. Una nueva acción interrumpe la anterior y parte del estado visible. Mantén las animaciones activas con cualquier preferencia de movimiento del sistema.
- Distingue un toque de un arrastre para girar en 3D. Al soltar, cancelar, perder el foco o cambiar de ficha, termina las pulsaciones momentáneas y los sonidos. Evita seleccionar texto, arrastrar imágenes o abrir menús contextuales al mantener pulsado. Conserva la selección en los campos editables.
- Admite ratón, tacto y teclado. Usa etiquetas en español, foco visible, botones de al menos 44 px de alto y estados accesibles como `aria-pressed`. Distingue el estado por algo más que el color.

## Comprobaciones antes de entregar

1. Abre el enlace directo y recarga. Verifica la serie, el encuadre y los controles en móvil y escritorio.
2. Prueba las posiciones y efectos desde la imagen y desde los botones. Cambia de cámara, arrastra y mantén pulsado. Comprueba el modo de movimiento reducido y el acceso sin WebGL.
3. Ejecuta las [pruebas locales](desarrollo.md). Incluye en la revisión los módulos compartidos y las demás fichas que los reutilizan.

## Selector configurable

[Selector](../models/selector-configurable.js) orienta el mando hacia +Z. Selector Dual, Selector Emergencia y ambos paneles de anulación usan el mismo mando. `giroFrontal` fija el ángulo inicial, en grados. `posicionesGiro` reúne cada rótulo y su ángulo. Los grados negativos giran en sentido horario desde el frente. Las fichas de anulación permiten editar el encabezado y los rótulos durante la prueba.
