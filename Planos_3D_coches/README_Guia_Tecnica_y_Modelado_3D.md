# Guía Técnica Completa: Planos 3D, Equipos y Diagramas (Metro Bilbao S/500, S/550 y S/600)

Esta carpeta (`AULA/Planos_3D/`) reúne **toda la geometría exterior, arquitectura bajo bastidor, bogies, cotas en milímetros y documentación funcional** necesaria para interpretar los planos técnicos y construir posteriormente los modelos 3D de las unidades de Metro Bilbao.

---

## 1. Estructura de Archivos y Calibración 3D

| Archivo / Carpeta | Contenido | Uso recomendado |
| :--- | :--- | :--- |
| `Planos_Tecnicos_Trenes_Metro_Bilbao_A3.pdf` | **17 láminas vectoriales A3 apaisadas** acotadas en `mm` (6 coches + 2 láminas de bajos + 1 lámina de 3 bogies + 1 lámina de enganches y gálibo). | Consulta técnica de medidas, cotas, leyendas y subconjuntos. |
| `Guia_Tecnica_Equipos_y_Planos.pdf` | **Manual técnico A4** con la explicación funcional de cada equipo, diagrama y diferencia entre series. | Referencia completa de sistemas y nomenclatura. |
| `cotas_maestras.json` | Diccionario maestro con todas las coordenadas `(X, Y, Z)` en `mm` y calibración de píxeles. | Fuente directa para generación paramétrica de mallas 3D. |
| `PNG_Blueprints_3D/cad_line/` (32 PNG) | Plantillas ortogonales limpias a línea CAD pura sobre fondo blanco, **sin cotas encima**. | *Reference Images* en Blender/CAD para modelar sin ruido visual. |
| `PNG_Blueprints_3D/livery_color/` (32 PNG) | Mismas 32 plantillas con colores planos reales de librea (plata, negro, naranja, techo, bajos). | Referencia de materiales, lunas, bandas y acabados. |
| `SVG/cad_line/` y `SVG/livery_color/` (64 SVG) | Vectores a escala `1:1` (`1 unidad = 1 mm`) agrupados por capas (`guides_axes`, `bogies_couplers`, `underframe`, `carbody`, `windows_doors`, `roof_equipment`, `details`). | Importación vectorial directa a CAD/Blender/Illustrator. |

### Calibración exacta de las plantillas PNG (`0,5 px/mm → 1 px = 2 mm`)
Todas las vistas comparten exactamente las mismas dimensiones de caja en píxeles y marcas de origen `(X=0, Y=0, Z=0)`:
* **Coches M (`01_Coche_M_S500-550`, `04_Coche_M_S600`):** Alzados `9800 × 2500 px` | Plantas `9800 × 1900 px` | Frontal y Testero `1900 × 2500 px`.
* **Coches N y R (`02`, `03`, `05`, `06`):** Alzados `9450 × 2500 px` | Plantas `9450 × 1900 px` | Testero/Sección `1900 × 2500 px`.

---

## 2. Composiciones, Numeración y Reglas de Orientación

### Composiciones oficiales por serie
* **Serie 500:** Puede circular en **4 coches (`M - N - N - M`, `72.120 mm`)** o en **5 coches (`M - N - R - N - M`, `90.060 mm`)** incorporando el `Coche R S/500`.
* **Serie 550:** Siempre en composición de **4 coches (`M - N - N - M`, `72.120 mm`)**; **no tiene coche R**.
* **Serie 600:** Siempre en composición de **5 coches (`M - N - R - N - M`, `90.060 mm`)**, con `Coche R S/600`.

### Numeración de coches, semiunidades y puertas
1. **Numeración operativa en UT de 5 coches:** `Coche 1 (M1) - Coche 2 (N2) - Coche 5 (R5) - Coche 4 (N4) - Coche 3 (M3)`.
2. **Semiunidades independientes:** Cada pareja `M-N` forma una semiunidad autónoma en alta tensión. En composiciones de 5 coches, el **Coche R (`5`) queda asociado a la semiunidad `1-2`** a efectos de distribución neumática y ubicación de paneles.
3. **Orientación de costados y numeración de puertas (`P1` a `P6`):**
   * Mirando desde la cabina `E1` hacia el frente:
     * **Costado Izquierdo (`Y > 0`):** Alberga las **puertas impares (`P1, P3, P5`)** y, en los Coches `M`, la **puerta exterior de acceso a cabina** (con estribo en el faldón naranja).
     * **Costado Derecho (`Y < 0`):** Alberga las **puertas pares (`P2, P4, P6`)** y, en los Coches `M`, **solo ventanilla lateral de cabina** (faldón continuo sin puerta ni estribo).

---

## 3. Carrocería, Cabina, Puertas y Cubierta (Techo)

### Dimensiones principales (comunes a las 3 series)
* **Longitudes entre testeros:** Coche `M` = `17.800 mm` | Coches `N` y `R` = `17.300 mm`.
* **Separación entre coches:** `640 mm` (`320 mm` de semi-fuelle por coche; paso interior diáfano `1.600 mm`; fuelle exterior `2.100 × 2.300 mm`).
* **Anchura y alturas:** Anchura exterior = `2.800 mm` (ancho de vía `1.000 mm`), altura de piso = `1.050 mm`, banda de ventanas = `1.900..3.100 mm`, borde de caja = `3.550 mm`, carenado superior de cubierta = `3.850 mm` (`+300 mm`), pantógrafo de trabajo = `4.500 mm`.
* **Puertas de viajeros:** 3 dobles por costado (`1.200 × 1.900 mm`), encajables-deslizantes exteriores (**Faiveley** con enclavamiento mecánico en S/500-550; **IFE** con freno electromecánico en S/600).

### Equipos en Cubierta / Techo y Diferencias entre Series
* **Coche M S/500-550 (base 550):** Toma frontal inclinada de 5 lamas para A/A de cabina (`AC-CAB`), carenado liso superior en los tercios sin equipos, equipo compacto **HVAC de viajeros MERAK** central (`4` ventiladores circulares `2×2`), hueco rebajado en `E2` con **pantógrafo ABB** y pararrayos.
* **Coche N S/500-550 y Coche R S/500:** Carenados extremos con rejillas laterales, paneles superiores lisos y **HVAC central MERAK**.
* **Coche M S/600:** Añade **antena UHF Tren-Tierra (`80W01`)** en la proa del techo, sustituye los paneles lisos por **2 largos bancos de resistencias de freno KLK (`01R01` y `01R02`)** con rejillas superiores de ventilación natural flanqueando el **HVAC (`71A02`)**, y monta **pantógrafo Schunk (`01Y01`)** + pararrayos (`01F01`).
* **Coche N S/600:** Mismos **2 bancos de resistencias de freno KLK (`01R01` y `01R02`)** flanqueando el **HVAC (`71A02`)**.
* **Coche R S/600:** Al carecer de motores de tracción y freno eléctrico, **no lleva resistencias KLK en cubierta**: solo equipa el **HVAC central (`71A02`)** y carenados lisos.
* **Frontal de cabina (`M`):** En **S/500-550** el teleindicador superior va dividido en 2 ventanas (n.º de tren + destino), mientras que en **S/600** es un panel LED ámbar continuo ancho.

---

## 4. Equipos Eléctricos y de Tracción Bajo Bastidor

### Serie 500 y 550
* **Ondulador / Convertidor de Tracción (`OND`, coches `M` y `N`):** Fabricante Bombardier (tiristores **GTO** + electrónica `ALG` en S/500; transistores **IGBT** + `DCU` en S/550). Transforma los `1.500 Vcc` de catenaria en trifásica variable para los 4 motores del coche (las inductancias de filtro van integradas en su interior).
* **Cofre de Resistencias de Freno (`RF`, coches `M` y `N`):** Fabricante ABB con ventilación forzada; disipa la energía del frenado eléctrico no regenerativo bajo bastidor (en S/600 pasan al techo).
* **Cofre de Disyuntores (`DE1 / DE2`, coche `M`):** Aloja las protecciones e interruptores extrarrápidos de alta tensión.
* **Seccionador de Puesta a Tierra (`SPAT1`, coche `M`):** Permite aislar y poner a tierra el circuito de alta tensión de la semiunidad.
* **Convertidor Estático Auxiliar (`CAUX`, coche `N`):** Fabricante SEPSA (`140/145 kVA`) con cargador de baterías integrado; genera `380 Vca / 50 Hz` y `72 Vcc` para servicios auxiliares.
* **Inversor Estático de Emergencia (`INV2`, coche `N`):** Equipo de `2 kVA` en `N` que alimenta alumbrado y ventilación de emergencia ante fallo del convertidor principal.
* **Caja de Baterías (`BAT`, coche `N`):** `72 Vcc · 140 Ah`; alimenta circuitos de control, mando, puertas y emergencia.

### Serie 600
* **Inversor / Convertidor de Tracción (`01U01`, coches `M` y `N`):** Fabricante **CAF (tecnología IGBT)**; ocupa casi todo el ancho entre largueros en el lado cercano a cabina (`M`) o al coche `M` (`N`).
* **Cofre de Inductancias de Filtro (`01L01 / 01L02`, coches `M` y `N`):** Específico de la S/600; va **fuera del cofre convertidor**, justo a continuación hacia el centro del coche.
* **Antena de Baliza CAU (`46B01`, coche `M`):** Montada bajo bastidor entre el bloque de freno y los disyuntores, orientada a las balizas de vía.
* **Cofre de Seccionadores (`01A01`) y Cofre de Disyuntores (`01Q01 / 01Q02`, coche `M`):** Enfrentados uno en cada costado en el extremo lado `N`; `01A01` permite la puesta a tierra y `01Q01/02` protege la alta tensión.
* **Convertidor Auxiliar (`14U01`, coche `N`) y Baterías (`BAT`, coche `N`):** Enfrentados en el extremo opuesto al inversor de tracción.
* **Coche R (`S/500` y `S/600`):** Carece de todos los equipos de tracción, resistencias, inductancias, convertidores y baterías.

---

## 5. Equipos Neumáticos, Bloques de Freno y Paneles

### Bloques de Freno Bajo Bastidor (según tipo de coche)
* **Bloque de Freno Coche M (`BF-M`):** Zona central. Agrupa el **panel de freno**, el **panel de transductores** anexo (detecta presiones y anomalías), llave de aislamiento, llave y grifo de purga, **depósitos auxiliares de `50 L`** y **2 depósitos principales de `100 L`**.
* **Bloque de Freno y Producción de Aire Coche N (`BF-N`):** Zona central. Agrupa panel de freno, panel de transductores, **depósitos auxiliares de `50 L`**, el **motocompresor principal** (pistones Knorr-Bremse en S/500; tornillo en S/600), **secador de aire**, filtro de aceite, válvula de retención y válvula de seguridad (`NHS` / `11 kg/cm²`).
* **Bloque de Freno Coche R (`BF-R`):** Único equipo bajo el bastidor del remolque. Agrupa el panel de freno de 19 elementos + transductores, llave de aislamiento, llave de purga y **3 depósitos auxiliares de `50 L`**.

### Orientación de Paneles y Equipos Neumáticos Repartidos
1. **Paneles Neumáticos Principales:** Siempre orientados hacia el **costado derecho de su semiunidad** (en trenes de 5 coches `M1-N2-R5-N4-M3`, `1`, `2` y `5(R)` miran al mismo costado y `4`, `3` al opuesto). Contienen las llaves rojas de anulación de cilindros de freno (`B1` y `B2`), la llave verde de paso del freno de estacionamiento, la llave de suspensión/balonas y (salvo en el `R`) la llave de areneros.
2. **Panel Auxiliar Frontal (`AC6` en S/500-550 / `PA-F` `Vista X` en S/600):** Bajo el voladizo delantero del coche `M`. Aloja las llaves de aislamiento y electroválvulas de **bocinas, silbato y acoplamiento/desacople neumático** del Scharfenberg.
3. **Paneles Neumáticos Auxiliares de Zapatas de Limpieza (`PNA-Z`):** Hay **1 por cada bogie**, montados siempre bajo las puertas **`P2` (costado derecho, Bogie 1)** y **`P5` (costado izquierdo, Bogie 2)** de cada coche, para alimentar y aislar las zapatas limpiadoras de banda de rodadura.
4. **Llaves de Suspensión Neumática (`SN4`):** Válvula de presión media bajo bastidor; en los `Coche M` de S/500-550 las llaves de aislamiento de balonas van junto a cada bogie.
5. **Areneros (`16` depósitos totales):** Montados bajo bastidor en los coches motores `M` y `N` (`4` por bogie motor; accesibles para recarga desde las tapas laterales), con eyectores en los ejes extremos. El **Coche R no lleva areneros**.

---

## 6. Bogies (3 Variantes CAF) y Enganches

| Característica | 1. Bogie Motor Cabina (`B1` de `M`) | 2. Bogie Motor Estándar (`B2` de `M` y `N`) | 3. Bogie Remolque (`Coche R`) |
| :--- | :---: | :---: | :---: |
| **Bastidor / Empate / Rueda** | `3.696 mm` / `2.200 mm` / `Ø 840 mm` | `3.696 mm` / `2.200 mm` / `Ø 840 mm` | `3.696 mm` / `2.200 mm` / `Ø 840 mm` |
| **Motores de tracción** | 2 longitudinales + reductores en eje | 2 longitudinales + reductores en eje | **Ninguno (sin motores ni reductores)** |
| **Discos de freno (`Ø 640 mm`)** | **2** por bogie (1 por eje) | **2** por bogie (1 por eje) | **4 por bogie (2 por eje)** |
| **Areneros** | 4 depósitos + eyectores | 4 depósitos + eyectores | **Ninguno** |
| **Equipos específicos** | **Quitapiedras**, **2 antenas `PUC` (ATP)**, **engrase de pestaña**, **tacómetro** en caja de grasa, captadores `ATB` | Captadores de velocidad y ruedas fónicas `ATB`, zapatas de limpieza | Puesta a tierra / retorno de corriente, zapatas de limpieza, freno simplificado |

* **Enganche automático Scharfenberg (`E1` de `M`):** Retraído tras capota a `X = 0`; desplegado sobresale `590 mm` (`Z = 780 mm`) con giro horizontal máximo de **`108°`**.
* **Enganche semipermanente (entre coches):** Barra mecánica central (`Z = 780 mm`), tuberías neumáticas (`TDP`/`TFA`) y caja eléctrica de acoplamiento debajo, protegido por el fuelle de `640 mm` (`320 + 320 mm`).
