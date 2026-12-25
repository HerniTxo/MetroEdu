# Material de los cinco accesos frecuentes

[Inventario F01–F05](inventario-frecuentes.md) · [Dudas AV](problemas.md)

Revisión de fichas, constructores y montajes del Aula. **Por recopilar** significa localizar, verificar o conseguir si falta. No se ha revisado el archivo privado de fotografías ni se declara ausente un recurso por no aparecer en el catálogo. Las ilustraciones del manual sirven para cotejo. Comprobar permiso y legibilidad antes de reutilizarlas públicamente.

## Qué buscar primero

1. **Evidencia para resolver ramas** — Documentación vigente de puertas de 600, modificaciones de estacionamiento, paneles ATP y efectos del CESIS. La prioridad es poder distinguir variantes antes de diseñar actuaciones.
2. **Identificación visual** — Serie, tipo de coche, lado, cabina y vista de contexto antes del detalle. Recopilar material existente o de formación autorizado. No provocar averías para obtener ejemplos.
3. **Mejoras posteriores** — Esquema ligero, recortes legibles, resaltado de componentes verificados y, cuando aporte valor, modelo o animación. No duplicar piezas sin revisar lo disponible.

## Lotes de recopilación

Para M01 y M02 consultar la [revisión de F01](F01-condena.md). Los anexos de 2023 ya contienen vistas de ambos lados y detalles de mecanismos.

| Lote y acceso | Disponible o candidato en el Aula | Pendiente de localizar o validar |
|---|---|---|
| M01 · F01/F03 · puerta | Montajes de desbloqueo interior y tirador por puerta. Fichas `desbloqueo-puertas` y `pulsador-puerta-500` en 500/550, `desbloqueo-puertas-600` y `pulsador-puerta` en 600. Fotos guía 19–20 y 52–53 | 500 y 550 por separado, mando lateral, sistema bajo capota, micro y vista exterior. 600, interruptor, tapas, llave, señal roja y rearme por ambos lados. En las tres, señal de fuera de servicio y posición. Confirmar si existen variantes |
| M02 · F01/F03 · control | Cuadros BT M/N de 500/550 con 1-Q102 y 1-Q202. R de 500 con rótulo 1-Q302. En 600 hay referencias por pares 51Q01–51Q03 y funciones distintas en M. Contornos de puertas y manilla de cabina | Plano funcional por coche, tarjeta, correspondencia entre numeración física y Aula, fotos del armario y de la puerta exterior. No confundir control, apertura, lazo y alimentación. Ver AV-16 |
| M03 · F02 · urgencia | Fichas `seta-emergencia`, `inversor-individual`, `panel-cesis`, `presiones`, tiradores específicos y montajes interiores. `manipulador-ut500` y `modo-socorro` de 600. Guía 12–13 y 46–47 | Identificar el mando de hombre muerto por cabina, rótulos BT, escala real TDP, selector de 550 y vista de conjunto del conmutador de 600. Verificar correspondencia entre tirador, interfono y puerta |
| M04 · F02–F05 · pantallas | `pupitre-ut500`, `iris-ut500`, `panel-iris-550`, pilotos y zumbadores. El pupitre 500 contiene ATP, CONFIRMAR, FRENO MANO, PUERTAS y COCHE SIN SERVICIO | Capturas etiquetadas de TIM, IRIS 500 y 550, COSMOS 600 para cada caso. Frontal de pupitre de 550 y 600, distribución, rótulos, estados fijos y parpadeos. No equiparar una carcasa a una pantalla funcional |
| M05 · F02 · FLG | `anulacion-flg-propio`, `anulacion-flg-ajeno`, `termico-baterias`, `reset-bateria`, instrumentos y fotos de p. 14 | Montajes y referencias de mando por coche, auxiliar de batería 500, rearme CMC 550. Comprobar cuál es el propio y cuál el ajeno. No extender a 600 por la lista de series de una ficha |
| M06 · F03 · estacionamiento | Existe un panel neumático con llave de estacionamiento. El montaje figura como geometría aproximada. Pupitre 500 con maneta y pulsador de by-pass, ficha `maneta-puertas` para 500/550 | Fotos de conjunto y detalle del panel, acceso, cadenillas y variantes modificadas. Evidencia por serie del estado posterior del piloto. Verificar selector 550 y pulsadores de cabina 600 frente a los de viajeros |
| M07 · F04/F05 · ATP | `modo-especial`, `llave-cabina`, `velocimetro` y zumbadores como candidatos. Fotos de 23 y 54. BT 600 M incluye 46Q01 con rótulo ATO / ATP | Fotos legibles y esquemas del armario A.A. 500 y 550 y BT 600, identificación de todos los elementos citados, llave por cabina, teleindicador, indicación de velocidad objetivo y referencia documental de los resets. No asignar 46Q01 automáticamente |

## Dónde contrastar

- [Fichas por ID](../../models/elementos.json) y [componentes del pupitre UT 500](../../models/pupitre-ut500.js).
- [Puertas y paneles por composición](../../planos/catalogo.mjs), [montajes interiores](../../planos/interiores.mjs) y [detalle del panel neumático](../../models/panel-neumatico.js).
- [Cuadros y nombres alternativos](../../planos/cuadro-bt-datos.mjs). Mantener separados código del manual, placa, función y destino gráfico.

Para cada aportación anotar lote, serie, coche, lado o cabina, elemento, estado representado, fuente, fecha, permiso de uso, precisión y persona que verificó la relación. Si el mismo recurso sirve a varias series, registrar la evidencia por variante.
