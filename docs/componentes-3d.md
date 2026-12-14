# Componentes y montajes · fase 3

## Puertas de viajeros

[Modelos](../planos/modelos-puerta.mjs) fija las dos definiciones de tipo. El catálogo conserva tren-puerta-faiveley para 500 y 550 y tren-puerta-ife para 600. Cada instalación conserva su ID, lado, anclaje y variante. El pulsador sigue teniendo un ID de instalación para resolver enlaces existentes. El generador lo integra en la puerta mediante attach. Al buscar una puerta desde ese ID, seguir montaje.puerta. No crear una ficha de biblioteca independiente.

[Puerta](../planos/puerta.mjs) y [salón](../planos/salon.mjs) asignan userData.componente. Mantener las rutas aunque cambie el texto visible o el orden de construcción. hoja-a y hoja-b corresponden a X local negativa y positiva. Ejemplos de rutas son hoja-a/cristal, marco-interior y pulsador/interior/tecla. La representación simple omite detalles y conserva las rutas de los componentes presentes.

[indexarComponentes](../motor/componentes.mjs) recibe una sola pieza antes de agrupar. Rechaza rutas repetidas. Crear accionesPuerta por cada instancia aislada y llamar a pulsar(cara, progreso) con interior o exterior y un valor de 0 a 1. La posición se calcula desde el reposo. Cambiar de cara restaura la anterior. Es una aproximación visual. Las geometrías y materiales compartidos permanecen intactos. Descartar el controlador al liberar la pieza.

En Coche, agrupar conserva ids y componentes por índice de InstancedMesh. Usar identidadImpacto y componenteImpacto de [oclusión](../planos/oclusion.mjs) con la misma intersección. El identificador de instancia de Three.js solo vale durante ese montaje. Las mallas agrupadas sirven para localizar la parte. La prueba de pulsación funciona en la puerta aislada del Estudio.

## Continuación

1. Incorporar acciones de apertura sobre las hojas y el pulsador solidario. Mantener estados por montaje al actualizar las matrices de lotes, la selección y la oclusión. Comprobar ambos costados, las dos familias y las dos representaciones. No duplicar geometría.
2. Ampliar las rutas estables a armarios, tapas y demás piezas. Registrar las equivalencias de versiones antes de reordenar nodos. La autorización para reutilizar un modelo se decide por objeto.
3. En fase 4 migrar las referencias numéricas antiguas y los filtros de visibilidad de las notas con equivalencias verificadas. Conservar capturas y originales. Ver [comentarios](estudio/comentarios.md).

Con el servidor del Aula activo, node tests/generador.cjs verifica familias, independencia, restauración y recursos. node tests/estudio.cjs usa almacenamiento temporal y recupera una nota sobre la tecla interior al 65 % tras recargar.
