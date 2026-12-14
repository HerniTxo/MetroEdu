# Integración de piezas

Las puertas de viajeros comparten dos definiciones en planos/modelos-puerta.mjs. El generador incorpora el pulsador con su ID y transforma su posición al marco de la puerta. Las caras interiores pertenecen al mismo conjunto. El visor elige la cara por la dirección de la cámara respecto al costado. El archivo planos/encuadres.json almacena giro local, inclinación, zoom y desplazamiento relativo a la ventana. Las claves de puertas usan el objeto y el sufijo .interior o .exterior. Las demás usan el ID de pieza o montaje. El servidor local escribe los ajustes mediante POST /encuadre con control del valor anterior.

Consulta las [normas](../objetos-catalogo.md) y la [Biblioteca 3D](../biblioteca-3d.md). Las 22 fichas de models/elementos.json usan modelo en 3D, incluidos ambos inversores. Prueba carga la ficha interactiva. Las notas 2D antiguas remiten a la captura original.

Los trenes se generan con crearCatalogo, anclaje y crearGenerador. El inventario requiere geometría independiente. Coche usa montarTren y los identificadores por instancia. La vista 2D de puertas exteriores, cubierta, bajos y bogies recorta la zona del plano SVG original. Los interiores se inspeccionan en 3D. La apertura se controla en puerta-armario y metacrilato.

Para extraer una pieza, identifica el constructor y sus consumidores. Separa la función con sus parámetros, materiales y pivotes, conserva la colocación local y conecta el generador al módulo común. Nombra las partes y verifica las variantes simplificadas. La puerta en [puerta.mjs](../../planos/puerta.mjs) comparte constructor con [piezas.mjs](../../planos/piezas.mjs). Inspecciona ambas caras y el montaje en Coche. Incorpora una ficha de biblioteca cuando se solicite y haya referencias suficientes. La extracción e integración se realizan en código por el agente.

En una puerta de viajeros, 3D y Coche permiten probar Apertura y Pulsador con la misma barra. Las acciones conservan avances independientes durante la inspección. En 3D elige Interior o Exterior. Encuadrar devuelve las acciones a reposo. Ver [componentes](../componentes-3d.md).
