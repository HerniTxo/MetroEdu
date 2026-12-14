# Arquitectura acordada para MetroEdu 2.0

Este documento fija el destino de la migración. Consulta [el registro](migracion.md) para conocer lo que funciona hoy. Los documentos históricos describen la versión anterior donde todavía se menciona una vista SVG independiente.

## Datos y propiedad de los objetos

El Aula y el estudio consumen los mismos constructores. El estudio escucha en localhost y gestiona anotaciones y encuadres. Su servidor, archivos de revisión y fotografías de trabajo quedan fuera de la aplicación instalable. Lee [el protocolo de revisión](../estudio/AGENTS.md) antes de atender una petición.

| Entidad | Identidad y responsabilidad |
| --- | --- |
| Objeto | ID estable, constructor local, materiales, acciones, encuadres y series. La publicación y la reutilización son decisiones independientes del usuario. |
| Componente | Ruta semántica dentro del objeto. Puede seleccionarse, animarse y recibir comentarios. Un pulsador integrado pertenece a la puerta. |
| Montaje | ID de instalación, serie, coche, orientación, anclaje y variante. Cada montaje conserva su estado visual individual. |
| Vista | Identificador del encuadre, giro local, inclinación, centro relativo y zoom. El montaje transforma estas coordenadas al coche. |
| Acción | ID local, componentes implicados, estado inicial y final, duración y transición interrumpible. Una pieza admite varias acciones. |
| Referencia | Destino por ID de objeto o montaje y, cuando proceda, componente, vista y acción. Conservar fuente, edición y ubicación de lectura. |

Mantener los identificadores actuales. Migrar las rutas numéricas de comentarios mediante equivalencias verificadas por modelo y versión. Si una pieza cambió, recuperar captura y texto y señalar la referencia pendiente de reasignación. Proteger los originales. Evitar cualquier diagnóstico o contenido técnico inventado.

## Acceso a datos

[El proveedor estático](../datos/contenidos.mjs) resuelve rutas relativas a su módulo para funcionar bajo un subdirectorio de GitHub Pages. leerContenido recibe un tipo y opciones de versión, caché y cancelación. Devuelve una promesa con datos nuevos y valida la estructura básica. La biblioteca entrega el array de fichas, trenes entrega la geometría maestra y manual el documento con capítulos, edición e índice. crearCatalogo transforma datos de trenes y biblioteca en mapas de objetos, coches, unidades y montajes.

[Interiores](../datos/interiores.mjs) y [encuadres](../datos/encuadres.mjs) cargan una vez por módulo mediante el proveedor antes de ejecutar los constructores síncronos. Node lee las URL file locales en las pruebas y el navegador utiliza fetch. El estudio solicita encuadres con no-store para editar. [El registro local](../datos/modelos.mjs) resuelve los archivos admitidos en biblioteca y estudio. Ver [motor 3D](motor-3d.md) para el ciclo de vida de los recursos. El adaptador de Firebase podrá obtener metadatos de Firestore y resolver archivos de Storage. Antes de conectarlo, inspeccionar el esquema y los permisos reales. Los módulos ejecutables se distribuyen con la aplicación. Resolver identificadores de constructor mediante una lista local controlada. Validar enlaces e integridad antes de activar una edición.

## Renderizado y gestos

WebGL 2 para los objetos físicos. Una geometría por objeto y cámaras ortográficas para frontales, plantas, alzados, cabina y detalles. Reservar SVG dentro del modelo para escalas, rotulación y marcas. Cada instrumento tiene construcción propia. Conservar ilustraciones explicativas del manual. Mantener disponibles los textos, la búsqueda y la documentación si falla WebGL.

Compartir una URL de Three.js y, dentro de la navegación persistente, una sesión gráfica con iluminación y materiales comunes. Cargar el motor al entrar en trenes y preparar solo el contenido necesario. Renderizar al cambiar estado, cámara o tamaño. Liberar observadores, eventos, texturas y materiales cuando se retire el último consumidor. Usar geometría completa o simplificada según la vista. Reutilizar mallas repetidas preservando la identidad por instancia.

Conservar la dirección del giro de a4fa90a. En vistas libres, arrastre para giro, rueda o pellizco para zoom, dos dedos para desplazar y girar, Mayús y arrastre para desplazar. Evitar el salto al levantar un dedo. Distinguir pulsación y arrastre. El doble toque acerca a la selección o recupera el encuadre según contexto. Mantener teclado, nombres accesibles, foco visible y animaciones activas. Al cambiar una acción, partir del estado visible.

Las puertas Faiveley 500–550 e IFE 600 tienen encuadres interior y exterior compartidos por familia. Comprobar ambos costados, coches invertidos y vista interior con paredes visibles. Los cuadros BT admiten selección, zoom y desplazamiento frontal. Bloquear giro, perspectiva y cambios de estado de los térmicos instalados. El térmico aislado de biblioteca mantiene su acción.

## Navegación, lectura y búsqueda

Entrada directa a Trenes. Cabecera con enlaces a secciones disponibles. Conservar catalogo.html#id y planos.html?elemento=…&vista=…&unidad=…. Al retirar los planos interactivos traducir vista=2d a la cámara equivalente. Si falta geometría propia, enfocar el conjunto identificado y conservar el ID solicitado. Volver debe recuperar búsqueda, capítulo, posición y foco. Reservar una página de Documentación para archivos originales, PDF, láminas y fotografías de referencia. Mantener las imágenes integradas en el contenido explicativo.

La búsqueda global agrupa por entidad, muestra instalaciones desplegables y filtra por serie y coche. Normalizar mayúsculas, tildes y separadores de códigos. Dar precedencia a un ID exacto. Para el resto comparar coincidencia textual, intención, contexto y prioridad editorial. Usar crítica 4, alta 3, normal 2 por defecto y secundaria 1. A igualdad de coincidencia favorecer guías de averías y procedimientos pertinentes. Desempatar por ID estable. Probar códigos exactos, alias, consultas sin acentos, términos parciales, duplicados y consultas sin resultado. Las relaciones técnicas requieren fuentes.

## Instalación y publicación

PWA con aplicación, Three.js, modelos, índice, manuales e ilustraciones explicativas disponibles localmente. Descargar originales pesados bajo demanda. Generar un manifiesto de rutas, tamaños, huellas y dependencias de cada edición. Actualizar solo cambios, comprobar integridad en una caché provisional y activar la edición completa. Conservar la edición anterior ante cortes o falta de espacio. Comprobar versión al iniciar, reconectar, volver al primer plano, periódicamente y desde Actualizar. Respetar la lectura y mostrar la disponibilidad real. Probar instalación limpia, actualización interrumpida y arranque sin red bajo el subdirectorio del proyecto.

Quedan solo como opciones documentadas las previsualizaciones en el texto, el reproductor avanzado de secuencias y las miniaturas o frontales derivados automáticamente del 3D.
