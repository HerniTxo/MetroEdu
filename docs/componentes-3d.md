# Componentes y montajes · fase 3

## Puertas de viajeros

[Modelos](../planos/modelos-puerta.mjs) fija las dos definiciones de tipo. El catálogo conserva tren-puerta-faiveley para 500 y 550 y tren-puerta-ife para 600. Cada instalación conserva su ID, lado, anclaje y variante. El pulsador sigue teniendo un ID de instalación para resolver enlaces existentes. El generador lo integra en la puerta mediante attach. Al buscar una puerta desde ese ID, seguir montaje.puerta. No crear una ficha de biblioteca independiente.

[Puerta](../planos/puerta.mjs) y [salón](../planos/salon.mjs) asignan userData.componente. Mantener las rutas aunque cambie el texto visible o el orden de construcción. hoja-a y hoja-b corresponden a X local negativa y positiva. Ejemplos de rutas son hoja-a/cristal, marco-interior y pulsador/interior/tecla. La representación simple omite detalles y conserva las rutas de los componentes presentes.

[indexarComponentes](../motor/componentes.mjs) recibe una sola pieza antes de agrupar. Rechaza rutas repetidas. Crear accionesPuerta por cada instancia aislada y llamar a pulsar(cara, progreso) con interior o exterior y un valor de 0 a 1. La posición se calcula desde el reposo. Cambiar de cara restaura la anterior. Es una aproximación visual. Las geometrías y materiales compartidos permanecen intactos. Descartar el controlador al liberar la pieza.

En Coche, agrupar conserva ids y componentes por índice de InstancedMesh. Usar identidadImpacto y componenteImpacto de [oclusión](../planos/oclusion.mjs) con la misma intersección. El identificador de instancia de Three.js solo vale durante ese montaje. Las mallas agrupadas sirven para localizar la parte.

## Acciones aisladas e instaladas

En una pieza aislada, crear accionesPuerta una vez con el objeto cerrado. En un tren ya montado usar tren.puertas.get(idMontaje). Ambos ofrecen abrir(fracción), pulsar(cara, fracción) y aplicar({apertura, pulsacion, cara}). Las fracciones están entre 0 y 1. Los campos omitidos conservan su valor. estado devuelve una copia. El consumidor controla la duración, lee el avance actual para interrumpir y solicita el siguiente dibujo.

La apertura es una aproximación visual simétrica. Cada hoja se desplaza según su centro local. El pulsador completo sigue el signo de su posición local. Los marcos son huecos y la envolvente y la banda lateral dejan libre el vano. No modificar el orden de los nodos sin revisar las notas antiguas.

En [trenes](../planos/trenes.mjs), vincularPuerta captura la cadena local antes de agrupar. Un WeakMap relaciona cada malla con su lote e índice. Al variar el estado se recalculan las matrices de esa puerta, se invalidan los límites del lote y se actualizan las cajas de selección de puerta y pulsador en coordenadas mundiales. Esta separación conserva la inversión de coches. No usar la caja del lote como si fuera la de un montaje. Al liberar el tren descartar también las referencias externas a las acciones. La interfaz de prueba está en el Estudio local.

## Otras piezas

[Componentes](../motor/componentes.mjs) reconoce los pivotes accion y metacrilato del catálogo. [Armario](../planos/armario.mjs) declara puerta-armario, panel y tirador. Para los perfiles instalados emplea cuadro/<clave local del térmico>/<parte>. Las claves proceden del ID del montaje, incluidos los códigos repetidos. Los perfiles permanecen estáticos. No crear objetos reutilizables a partir de sus partes sin indicación del usuario.

Al definir una parte seleccionable, asignar userData.componente único dentro del objeto y verificarlo con indexarComponentes. Conservar su ruta entre versiones y niveles de detalle. Las primitivas heredadas sin identificador usan la referencia de inspección descrita en [comentarios](estudio/comentarios.md). Si se modifica su geometría, comprobar primero las notas y proporcionar equivalencias verificadas.

## Pruebas

Con el servidor del Aula activo, node tests/generador.cjs verifica independencia, restauración, recursos y referencias de térmicos. node tests/trenes.cjs comprueba ambas caras laterales en coche y composición, desplazamiento de teclas, reversibilidad y paso libre mediante rayos a dos alturas. node tests/estudio.cjs usa almacenamiento temporal para probar la integración.
