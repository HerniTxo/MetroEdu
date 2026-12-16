# Plan de revisión de la colección 3D

La colección y el Estudio comparten el [índice de modelos](../datos/coleccion.mjs). La [guía del Estudio](../estudio/README.md) explica cómo elegir un montaje, abrir el coche y dejar notas. La lista vigente se mantiene en [Revisiones pendientes](../estudio/revisiones.mjs). No mantener otra lista en paralelo.

## Fase 5 · Primera pieza

Elegir una sola propuesta en el Estudio. Se sugiere el armario BT para comprobar el flujo con una puerta móvil, un cuadro y varios montajes. También se puede elegir una pieza que no figure en la lista.

1. Anotar en local qué debe cambiar, qué se conserva y el alcance. Una propuesta puede acabar con la decisión de conservar el modelo actual.
2. Cuando el usuario pida aplicar la nota, contrastar las referencias y los identificadores con la colección actual. Si hay dudas de equivalencia, aclararlas antes de modificar otros montajes. Solo el usuario declara reutilizable un objeto.
3. Registrar el encuadre y los costes iniciales. Comparar la versión aislada, el coche y, si hay muchas instalaciones, la unidad. Medir tiempos y llamadas de dibujo cuando se valore rendimiento. El recuento de mallas por sí solo no justifica un cambio.
4. Corregir el constructor adecuado, respetando anclajes, dimensiones, identificadores, enlaces, acciones, partes seleccionables y estado independiente. No fusionar por coincidencia de nombre ni crear una variante por una simple diferencia de ubicación.
5. Contrastar las mismas vistas y acciones. Revisar notas antiguas y al menos un montaje que deba quedar intacto cuando exista. Ejecutar las pruebas aplicables y resumir cambios, resultados y limitaciones.
6. El usuario decide si aprueba o solicita un ajuste. Tras resolver la cuestión, retirar su propuesta de la lista en la siguiente actualización, conservar el identificador en las notas locales y no volver a utilizarlo. Actualizar las pruebas de la bandeja si cambia el conjunto de propuestas.

## Fase 6 · Familias siguientes

Repetir el ciclo por prioridad acordada. Revisar primero obstáculos de selección, equivalencias dudosas y funciones previstas. Considerar después la complejidad medida. Un elemento puede perder su ficha y seguir instalado, o ganar una ficha si aporta valor didáctico. Antes de cambiar la colección hay que preservar las rutas antiguas y los destinos de las notas.

Para obtener el inventario actualizado ejecutar `node tools/inventario-3d.mjs` en la raíz. El informe se imprime en consola. Compara el primer montaje aislable de cada definición en detalle y en simple, antes de agrupar instancias. Las fichas con constructor de biblioteca se inspeccionan en el Estudio. No sumar conjuntos junto con sus hijos para estimar la carga del coche.

Posponer GLB, texturas y aumentos de fidelidad hasta que la revisión de una pieza los justifique. La publicación se solicita por separado.
