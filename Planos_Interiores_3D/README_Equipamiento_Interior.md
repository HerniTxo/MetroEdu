# Guía Técnica de Equipamiento Interior 3D y Alzados Corregidos (Metro Bilbao)

Esta carpeta (`AULA/Planos_Interiores_3D/`) reúne **toda la geometría interior** de los 6 coches (`M`, `N` y `R` de las series `500`, `550` y `600`) en configuración actual de servicio, junto con los **alzados exteriores corregidos** (`alzado_izquierdo` y `alzado_derecho`) para la ventana extrema de `1.100 mm` + paño opaco de `850 mm`.

> **Importante:** La carpeta original `AULA/Planos_3D/` no se ha tocado. Aquí únicamente se incluyen los archivos de `SVG/` y `PNG_Blueprints_3D/` que cambian respecto al original (`alzado_izquierdo` y `alzado_derecho` de los 6 coches), conservando sus mismos nombres y subcarpetas (`01` a `06`).

---

## 1. Estructura de Archivos y Calibración 3D (`0,5 px/mm`)

| Archivo / Carpeta | Contenido |
| :--- | :--- |
| `Planos_Interiores_Trenes_Metro_Bilbao_A3.pdf` | **16 láminas A3 vectoriales** acotadas en `mm` (portada + 2 láminas limpias por coche + esquema global de tren 4/5 coches + cabina ancho completo/armarios + corrección de ventana extrema). |
| `Guia_Tecnica_Equipamiento_Interior.pdf` | Manual técnico A4 explicativo de cada elemento interior y su función. |
| `cotas_interiores_maestras.json` | Diccionario maestro con coordenadas `(X, Y, Z)` en `mm` y calibración exacta en píxeles. |
| `PNG_Interiores_3D/` (48 PNG) | `cad_line/` (24) + `color_funcional/` (24) a **`0,5 px/mm`** sin cotas encima en **4 vistas limpias**: Plantas (`9800/9450 × 1900 px`), Alzados de pared (`9800/9450 × 2500 px`), Secciones transversales (`3800 × 2500 px`). |
| `SVG_Interior/` (48 SVG) | Vectores `1:1` (`mm`) organizados por capas: `guides_axes`, `shell_walls_windows`, `cabinets_cab`, `seats_pmr`, `wall_door_equipment`. |
| `SVG/` y `PNG_Blueprints_3D/` (24 SVG + 24 PNG) | **Únicamente `alzado_izquierdo` y `alzado_derecho`** de los 6 coches con la ventana extrema real de `1.100 mm` y paño negro opaco de `850 mm`. |

---

## 2. Corrección de Ventanas Extremas junto a Fuelles

En el tramo extremo de `2.450 mm` (del borde de la puerta al testero del coche), la trasera de los armarios interiores de esquina ocupa `780–880 mm` desde el testero:
* `100 mm`: esquinero metálico exterior.
* **`850 mm`: cristal negro serigrafiado opaco** detrás del cual se alojan los armarios de testero (`BT`, `AUX`, `A.A.`, `Escalera/Dotación`).
* `100 mm`: montante intermedio.
* **`1.100 mm`: ventana transparente útil real** (`Z = 1.960..3.040 mm`), frente a los `1.750 mm` de las ventanas centrales.
* `300 mm`: jamba de puerta.

---

## 3. Configuración Actual de Asientos y Zona PMR

Se han eliminado todos los **transpuntines abatibles** y todos los **asientos fijos junto a los fuelles**:
* **Coche M (`01` y `04`):** **`24` plazas fijas** (`3` tertulias enfrentadas `2+2` por costado: `1` en la mitad trasera del tramo `P1/P2–P3/P4` y `2` en el tramo `P3/P4–P5/P6`). El tramo delantero junto a `P1` y `P2` queda **libre en ambos costados** (espacio **PMR / silla de ruedas** en costado izquierdo con pulsador `90S09`, y zona diáfana de pie en costado derecho).
* **Coches N y R (`02`, `03`, `05`, `06`):** **`32` plazas fijas** (`4` tertulias enfrentadas `2+2` por costado entre puertas `P1–P3–P5` / `P2–P4–P6`). Ambos vestíbulos junto a los fuelles quedan totalmente diáfanos.
* **Composición total:** `112` plazas sentadas fijas en UT de **4 coches** (`M-N-N-M`) y `144` plazas sentadas fijas en UT de **5 coches** (`M-N-R-N-M`).
* **Cotas de asiento:** Banco de `860 mm` (2 plazas) × `480 mm` de fondo, cojín a `Z = 1.500–1.550 mm`, respaldo hasta `Z = 1.930 mm`, pasillo central útil de `840 mm`.

---

## 4. Cabina y los 4 Tipos de Armarios Interiores

* **Cabina (`Coche M`, `X = 0..2.520 mm`):**
  * **Pupitre envolvente de ancho completo (`Y = -1.300..+1.300 mm`, `2.600 mm` de pared a pared):** `IRIS/TMS` en `S/500-550` frente a `IHM COSMOS` en `S/600`, con butaca centrada y acceso exterior por puerta izquierda abriendo hacia dentro (`X = 1.120..1.870 mm`; solo ventanilla en lado derecho).
  * **Tabique exterior en `X = 2.520 mm` y pasillo entre armarios:** La puerta de comunicación cabina-salón (`700 mm`) está situada en la **pared exterior de cabina (`X = 2.520 mm`)** y **abre hacia dentro** al pasillo central creado entre los dos armarios traseros (`X = 1.920..2.520 mm`, fondo `600 mm`):
    * **Armario BT Cabina (`ARM-BT-M`, costado izquierdo, `950 mm`):** Magnetotérmicos de control 72 Vcc, módulos IO/CCU (`COSMOS` o `SICAS/FLG`).
    * **Armario AUX Cabina (`ARM-AUX-M`, costado derecho, `950 mm`):** Evaporador A/A de cabina, equipos `ATP/ATO` (`EBICAB 800` o `Tigris`) y engrase de pestaña.
* **Armarios en esquinas de testero (salón de viajeros, altura `Z = 1.050..3.300 mm`):**
  * **Coche M (`E2`):** `Armario A.A. Viajeros` (izq.) y `Armario Escalera / Extintor / Dotación` (der.).
  * **Coche N (`E1` y `E2`, fondo `780 mm`):** En `E1`, `Armario BT` + `Armario AUX`; en `E2`, `Armario A.A.` + `Armario Escalera / Extintor / Dotación`.
  * **Coche R (`E1` y `E2`, fondo `880 mm`):** Misma pareja de armarios, con mayor fondo longitudinal y **chaflán interior (`160 mm`)** en el `Armario A.A.` de `E2` (`STONE` en planos CAF).

---

## 5. Equipamiento en Paredes, Puertas y Evacuación

* **Envolvente estructural limpia:** Piso `Z = 1.050 mm` hasta bóveda interior de cubierta (`Z = 3.470 / 3.550 mm`), sin doble techo, barras de sujeción, mamparas, mapas de ruta, altavoces ni cámaras CCTV dibujados.
* **Elementos en pared interior junto a puertas (mirando cada puerta desde el interior):**
  * **Paneles de desbloqueo interior de puerta (`6` por coche, `Z = 2.240..2.500 mm`):** Montados en la pared interior **a la izquierda** de cada una de las 6 puertas (`P1–P6`).
  * **Tiradores de alarma / interfono integrado (`T1, T2, T3`, `Z = 1.980..2.280 mm`):** Montados en la pared interior **a la derecha** de su puerta asociada (`P2, P3, P6` en `Coche M`; `P1, P4, P5` en `Coches N y R`).
  * **Pulsadores de apertura:** Botón verde centrado en cada hoja de puerta (`Z = 2.050 mm`) y pulsador azul `PMR` (`90S09`) en pared izquierda de `Coche M`.
* **Medios de evacuación (`19-MM-DC-052`) en armarios de dotación:**
  * **Escalera amarilla con barandilla:** Coches `1` y `3` (`M1` y `M3`).
  * **Escalera negra sin barandilla:** Coches `2` y `4` en UT 5c (o coche `4` en UT 4c).
  * **Plataforma de traspaso entre UTs:** Coche `5 (R)` en UT 5c / Coche `2` en UT 4c.
