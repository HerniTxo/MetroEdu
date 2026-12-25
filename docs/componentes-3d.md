# Componentes y montajes

## Puertas de viajeros

El catálogo registra un modelo común de puerta de viajeros y un modelo de pulsador con ficha propia. Cada montaje conserva su ID. El generador integra el pulsador en la puerta mediante `attach`. Para localizar la puerta desde el pulsador se sigue `montaje.puerta`.

Las hojas A y B corresponden a X local negativa y positiva. La hoja B lleva el pulsador en las dos caras. Las rutas `pulsador/interior/tecla` y `pulsador/exterior/tecla` identifican los mandos. El Catálogo (`catalogo/visor.mjs`) usa `controlarPulsador` en la pieza aislada para mover cada tecla desde su posición de reposo.

La apertura de viajeros saca las hojas 180 mm hacia el exterior antes de desplazarlas 600 mm hacia los lados. El pulsador sigue a la hoja B. El cierre recorre las mismas fases en orden inverso. La animación actualiza las matrices de las instancias y las cajas de selección de las hojas y el pulsador.

En el tren, `agrupar` conserva los ID y los componentes por índice de `InstancedMesh`. En vista de tren completo (`simple: true`), los pulsadores de puerta UT 600 también se agrupan en `InstancedMesh`. Usar `identidadImpacto` y `componenteImpacto` de [oclusión](../planos/oclusion.mjs) con la misma intersección.

## Otras piezas

[Componentes](../motor/componentes.mjs) reconoce los pivotes `accion` y `metacrilato` del catálogo. [Armario](../planos/armario.mjs) declara `puerta-armario`, `panel` y `tirador`. Para los perfiles instalados emplea `cuadro/<clave local del térmico>/<parte>`. Las claves proceden del ID del montaje, incluidos los códigos repetidos. Los perfiles permanecen estáticos. No crear objetos reutilizables a partir de sus partes sin indicación del usuario.

Al definir una parte seleccionable, asignar `userData.componente` único dentro del objeto y verificarlo con `indexarComponentes`. Conservar su ruta entre versiones y niveles de detalle. [Referencias del catálogo](../catalogo/referencias.mjs) resuelve partes y `InstancedMesh` (con o sin `userData.ids`) usando `userData.componente`, nombre y firma geométrica.

## Pruebas

Con el servidor del Aula activo, `node tests/generador.cjs` verifica independencia, restauración, recursos y referencias de térmicos. `node tests/trenes.cjs` comprueba ambas caras laterales en coche y composición, selección mediante rayos y posición del pulsador. `npm.cmd run test:catalogo` valida encuadre y renderizado 3D del catálogo.
