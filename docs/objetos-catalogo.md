# Objetos del catálogo de MetroEdu

Aplica estas normas al añadir o revisar una ficha de [el Catálogo](../catalogo/index.html). Complementan [la arquitectura](arquitectura.md) y [navegación](navegacion-2.md).

## Identidad y series

- Registra cada objeto en [elementos.json](../models/elementos.json) con ID único y estable, nombre, ubicación, escala, series y módulo o visor. Conserva los enlaces directos `catalogo/#id/Prueba` y la entrada `catalogo.html#id`.
- Asigna al menos una serie en `series`, como números enteros sin duplicados. Si la asignación es provisional, usa `serieProvisional: true` y muestra «Por confirmar» junto a las series. Consulta las fuentes verificadas de cada objeto antes de elegir o confirmar sus series.
- Al contrastar la asignación, actualiza la lista y retira la marca provisional. Identifica también dimensiones o recorridos aproximados. Usa fuentes verificadas para documentar relaciones técnicas.

## Visor y controles

- Registra el constructor en `datos/modelos.mjs`. Usa un modelo 3D con cámara frontal ortográfica. Reserva los gráficos SVG para superficies del modelo. Comprueba el aviso y los controles sin WebGL.
- Mantén la imagen despejada. Sitúa los controles de cámara sobre ella y las acciones debajo. Conserva nombre, ubicación y series en la cabecera.
- Limita el texto visible a los datos de la ficha, las etiquetas breves de los controles y los estados o avisos que aporten información. Omite las instrucciones sobre dónde tocar, cómo pulsar, arrastrar o girar y las notas de escala, proporciones o recorridos estimados. Registra estas aproximaciones en los datos o la documentación del modelo.
- Permite actuar sobre las piezas de la imagen siempre que se puedan identificar. Ofrece también botones debajo para las mismas acciones. Sincroniza posición, iluminación, estado pulsado y disponibilidad de los controles desde una sola ficha. Usa un único botón «Pulsar» por pulsador. Respeta las protecciones y el comportamiento momentáneo o enclavado de cada simulación.
- Reproduce la distribución física de las posiciones. Usa una cruceta para la maneta de puertas, un arco para un selector giratorio y una columna para una palanca vertical. En el alojamiento del inversor sitúa atrás a la izquierda, neutro arriba en el centro y adelante a la derecha. Separa insertar y retirar de las tres posiciones.
- Para pocas opciones usa botones con la selección visible. Reserva los desplegables para listas largas como la colección completa. Para los ajustes continuos, usa un control deslizante sin botones de incremento ni decremento.

## Movimiento e interacción

- Anima brevemente cada acción. Gira sobre el eje real, desplaza la pieza móvil y usa transiciones suaves para la luz. Usa unos 300 ms para que se distinga el recorrido entre posiciones. Comprueba los estados intermedios desde el frente y en ángulo. Una nueva acción interrumpe la anterior y parte del estado visible. Mantén las animaciones activas con cualquier preferencia de movimiento del sistema.
- Distingue un toque de un arrastre para girar en 3D. Al soltar, cancelar, perder el foco o cambiar de ficha, termina las pulsaciones momentáneas y los sonidos. Evita seleccionar texto, arrastrar imágenes o abrir menús contextuales al mantener pulsado. Conserva la selección en los campos editables.
- Admite ratón, tacto y teclado. Usa etiquetas en español, foco visible, botones de al menos 44 px de alto y estados accesibles como `aria-pressed`. Distingue el estado por algo más que el color.

## Presupuesto y eficiencia de modelos 3D

La mediana real de los 67 modelos 3D del catálogo está en torno a **~8 mallas y ~812 triángulos** (ejemplos de referencia: `piloto-rectangular` con 4 mallas / 86 tris, `seta-emergencia.js` con 7 mallas / 1.316 tris y `extintor.js` con 11 mallas / 1.450 tris). Toda pieza nueva o rehecha debe ajustarse a estos límites desde la primera versión:

| Tipo de pieza | Mallas (cada `InstancedMesh` = 1) | Triángulos totales | Materiales únicos | Texturas |
| --- | --- | --- | --- | --- |
| Pequeña / estándar (pilotos, pulsadores, zumbadores, tapas, placas) | ≤ 10 | ≤ 1.000 | ≤ 6 | ≤ 2 |
| Compleja o panel (linterna, extintor, botoneras, conjuntos con mando) | ≤ 25 | ≤ 3.500 | ≤ 10 | ≤ 3 |

El archivo fuente debería mantenerse compacto (~2–6 KB en piezas estándar; evitar superar ~8 KB salvo paneles multi-componente).

### Reglas de construcción

- **Segmentación contenida:** usa `16–24` segmentos en `LatheGeometry` y `CylinderGeometry` (`10–14` en tornillos, pasadores o detalles diminutos), `(12, 6)` o `(16, 8)` en `SphereGeometry`, `24` en `CircleGeometry`, y `bevelSegments: 1, curveSegments: 4` en `ExtrudeGeometry`. No uses `64`/`96` segmentos ni `curveSegments: 32`.
- **Reutilizar materiales y geometrías:** declara una paleta de 3–6 `MeshStandardMaterial` compartidos al inicio del módulo (como en [extintor.js](../models/extintor.js)). No crees `new T.MeshStandardMaterial` dentro de bucles ni de helpers por cada subpieza. Evita `MeshPhysicalMaterial` (`clearcoat`, `transmission`) salvo necesidad justificada.
- **Sin bucles de mallas sueltas ni micro-relieves:** prioriza silueta y lectura funcional. Usa `BoxGeometry` en placas finas (< 2 mm) en lugar de `ExtrudeGeometry` biselada; agrupa repeticiones (tornillos, estrías, ranuras, LEDs) en `InstancedMesh` o sustituye detalles menores por `CanvasTexture`.
- **Canvas ligeros:** en `superficie(T, ancho, alto, densidad)` usa `densidad = 1` (máximo `1.5` para texto muy fino). Evita lienzos sobredimensionados (> 512 px de lado) y evita crear varias `CanvasTexture` cuando un único lienzo puede cubrir todo el frontal.
- **Modelos repetidos en el tren:** cualquier pieza que se instancie decenas de veces en trenes (térmicos, pulsadores, desbloqueos, tiradores) debe priorizar el mínimo número de mallas y materiales, y ofrecer modo simplificado si procede.

## Comprobaciones antes de entregar

1. Ejecuta `node tools/check-peso-modelos.mjs <id>` y confirma que la pieza cumple el presupuesto (≤ 25 mallas, ≤ 3.500 triángulos, ≤ 10 materiales; objetivo ≤ 10 / 1.000 / 6 en piezas pequeñas).
2. Abre el enlace directo y recarga. Verifica la serie, el encuadre y los controles en móvil y escritorio.
3. Prueba las posiciones y efectos desde la imagen y desde los botones. Cambia de cámara, arrastra y mantén pulsado. Comprueba el modo de movimiento reducido y el acceso sin WebGL.
4. Ejecuta las [pruebas locales](desarrollo.md) (`npm.cmd run test:fast` y `npm.cmd run test:catalogo`). Incluye en la revisión los módulos compartidos y las demás fichas que los reutilizan.

## Selector configurable

[Selector](../models/selector-configurable.js) orienta el mando hacia +Z. Selector Dual, Selector Emergencia y ambos paneles de anulación usan el mismo mando. `giroFrontal` fija el ángulo inicial, en grados. `posicionesGiro` reúne cada rótulo y su ángulo. Los grados negativos giran en sentido horario desde el frente. Las fichas de anulación permiten editar el encabezado y los rótulos durante la prueba.
