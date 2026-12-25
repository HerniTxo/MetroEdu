# Averías · Plan maestro de MetroEdu

**Objetivo principal** — Que un maquinista en apuros pueda llegar rápidamente a la información aplicable a su tren, reconocer el elemento físico y mantener a la vista las condiciones y advertencias que afectan a su consulta. La formación llegará después.

**Estado** — [Prototipo local de F01 y Documentos](../../averias.html) en pruebas. El propietario es el único responsable del proyecto y decide sobre prioridades, incorporación de materiales y resolución de dudas. La vigencia técnica y la aptitud para servicio deben quedar acreditadas por separado.

## Documentos como consulta independiente

Se puede entrar sin elegir una avería ni una serie. Priorizar información indexada por apartados, búsqueda interna, notas en contexto, filtros por variante y comparaciones ordenables. Los PDF se conservan como fuentes de trabajo. Mostrar código, edición, página y cobertura de cada adaptación sin depender de un visor de originales. Primer caso transversal, criterios de retirada a talleres. Las secciones de puertas comparten contenido con el modo clásico. Mantener aparte lo que aún no se ha indexado.

## Cómo retomar el trabajo

**Método acordado** — Avanzar una avería cada vez en las tres series. Estudiar, diseñar, aclarar dudas, completar recursos, implementar cuando se solicite y comprobar antes de pasar a la siguiente. No esperar al inventario de todo el manual. Registrar lo que quede abierto por rama. El [seguimiento](seguimiento.md) fija la cola y los criterios de cierre.

Primer caso · [F01 Condena de puertas](F01-condena.md) · [Criterios de diseño (Averías 1 vs. 2)](criterios-diseno.md) · [Inventario inicial](inventario-frecuentes.md) · [Material de partida](material-frecuentes.md).

1. Leer este plan y el [seguimiento por fases](seguimiento.md). Identificar la tarea solicitada y el último avance. Las fases futuras no son órdenes de ejecución.
2. Consultar las [reglas de contenido e integración](contenido.md) y los [problemas abiertos](problemas.md) que afecten al caso. No hace falta recuperar conversaciones anteriores.
3. Al cerrar una tarea, actualizar el seguimiento con evidencias, alcance pendiente y siguiente paso. Registrar los conflictos donde se descubran y enlazarlos desde el procedimiento afectado. Si el propietario cambia una decisión, explicar el cambio en el seguimiento y actualizar este plan.
4. Respetar [AGENTS.md](../../AGENTS.md), incluidas las exclusiones de lectura, la separación Aula/Estudio, las pruebas por nivel y la autorización expresa para publicar.

## Alcance acordado

- **Entrada** desde la portada del Aula como opción «Averías». Durante el diseño no se creará un icono independiente. Identidad propia con acceso a los recursos compartidos cuando hagan falta.
- **Distribución inicial** pública para facilitar pruebas. Identificar claramente la versión de pruebas y su cobertura. Revisar la distribución antes de pasar a servicio. La visibilidad prevista no autoriza subir contenido ahora ni publicar automáticamente los originales, fotografías o notas privadas.
- **Sustitución** completa del lector anterior. Construir contenidos y recorridos desde las fuentes originales. No importar la lógica, identificadores ni relaciones de `manual/guia.json` como base. Conservar el acceso a la fuente documental pertinente cuando esté disponible y autorizada.
- **Cobertura** de las averías técnicas de UT 500, 550 y 600. Ampliable con documentación técnica adicional. Quedan fuera comunicaciones y fraseología como apartado, primeros auxilios, salidas de emergencia y mapa de evacuación. Conservar las menciones al PMC que sean condiciones de un procedimiento.
- **Evolución** mediante fotografías, objetos, paneles, esquemas, explicaciones y nuevas fuentes independientes del motor. El editor de Estudio y la simulación formativa quedan para fases posteriores.

## Experiencia en cabina

Diseño documental adaptativo, primero en móvil vertical y después en tablet y escritorio. Tipografía legible, controles amplios, alto contraste, temas claro y oscuro, rótulos además del color. Sin bienvenida intermedia, animaciones decorativas ni dependencia de WebGL para leer. Medir en pruebas si los accesos frecuentes se alcanzan en dos o tres pulsaciones desde Averías.

**Portada** — Serie visible, buscador, accesos frecuentes y familias de averías. Permitir consulta por síntoma, piloto, mensaje de IRIS o COSMOS, térmico, equipo, ubicación e índice clásico. El buscador propio admite términos, etiquetas, expresiones habituales, códigos y sinónimos revisados. Integrar también en la búsqueda global. Un resultado enlaza al procedimiento aplicable y conserva sus requisitos previos. Una coincidencia textual no establece una relación técnica.

**Buscador de códigos IRIS y COSMOS** — Incorporar un buscador sobre los listados de averías de IRIS y COSMOS (y TIM donde corresponda) que vaya más allá de mostrar texto informativo: cada código o mensaje debe permitir identificar la avería y enlazar directamente con las guías guiada y clásica, procedimientos y soluciones vinculadas. En el estado actual los listados son solo informativos y no dan acceso a procedimientos ni soluciones. Los vínculos entre códigos y procedimientos deben estar verificados en fuentes técnicas (nunca inferidos automáticamente por coincidencia de texto).

**Selección por serie** — Sin pedir matrícula de unidad. Reutilizar las configuraciones de [Trenes](../../planos/catalogo.mjs). Preguntar la composición de una 500 únicamente cuando influya. Solicitar cabina, coche, modificación o situación concreta en el punto en que cambien las opciones.

| Serie | Coches | Orden de referencia del Aula |
|---|---|---|
| UT 500 | 4 o 5 | M1 · N2 · N4 · M3 o M1 · N2 · R5 · N4 · M3 |
| UT 550 | 4 | M1 · N2 · N4 · M3 |
| UT 600 | 5 | M1 · N2 · R5 · N4 · M3 |

Permitir invertir la vista del tren. Mantener identificadores, selección y posición física de los equipos. Distinguir la orientación de pantalla de un cambio real de cabina.

**Accesos frecuentes iniciales** — Páginas impresas de la guía 16-FR-MN-001, versión 3 de 2016. Son puntos de entrada documentales pendientes de revisión. En este PDF la página física es la impresa más dos para estas entradas.

| Acceso directo | UT 500 y 550 | UT 600 |
|---|---|---|
| Condena de puertas | § 4.7, p. 20 | § 4.7, p. 53 |
| Apertura del lazo de urgencia | § 2.3, p. 12 | § 2.3, p. 46 |
| Apertura del lazo de tracción | § 2.2, p. 10 | § 2.2, p. 44 |
| Error leve de ATP | § 7, p. 23 | § 6, p. 54 |
| Error fatal de ATP | § 7, p. 23 | § 6, p. 54 |

Mantener los dos accesos de ATP diferenciados. Para el fatal, conservar la distinción documental entre cabina propia y contraria. La ordenación se podrá ajustar tras las pruebas.

**Dos vistas del mismo contenido** — Guiada con una decisión o conjunto breve de pasos relacionados, y clásica con el procedimiento completo, ramas y excepciones identificadas. Cambiar de vista conserva posición, respuestas, contexto y avisos. Permitir volver, corregir, consultar la fuente y abrir ayudas sin reiniciar. En vista completa distinguir las alternativas de la rama aplicable.

**Ayuda contextual** — «Dónde está» abre una vista integrada con la mejor representación disponible para esa tarea. Alternar entre foto, esquema, detalle 3D y tren completo con retorno al punto exacto. Las demostraciones animadas serán voluntarias y nunca el único soporte de información esencial.

**Continuidad** — Consulta esencial sin conexión después de instalar la edición. Mostrar versión y cobertura. Una consulta interrumpida se recupera como anterior, con revisión de los datos que puedan haber cambiado. Una nueva consulta empieza sin observaciones heredadas.

## Criterio de aceptación

Una persona debe poder encontrar el caso por la terminología que conoce, identificar la serie y el elemento, consultar el origen, distinguir protocolo de experiencia, rectificar una respuesta y continuar sin perder advertencias. Si falta un dato decisivo o hay un conflicto documental, debe quedar claro qué falta y dónde consultar la fuente. Ningún agente debe completar ese vacío por inferencia.
