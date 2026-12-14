# Trenes 3D · fase 6 en curso

## Entrada y destinos

[Visor](../planos/visor.mjs) abre planos.html en 3D. Si falta un destino, se elige M1. La entrada normal oculta el selector del plano. El visor, la pieza aislada y los planos heredados ya no dibujan cotas. Conservar los datos geométricos y los originales.

- [Unidad desde cubierta](../planos.html?unidad=ut600-5&alcance=unidad&camara=arriba). Sin elemento, alcance=unidad muestra la composición. Se admiten ut500-4, ut500-5, ut550-4 y ut600-5.
- [Coche desde bajos](../planos.html?elemento=ut600-m1&unidad=ut600-5&camara=abajo). Al indicar elemento se resuelve su coche y se prefiere la unidad solicitada si contiene ese coche.
- camara admite libre, izquierdo, derecho, arriba, abajo, frente y final. Los extremos de una composición corresponden a cabinas. Se ignoran valores desconocidos.
- Los montajes conservan su identificador. Los ejes se localizan mediante su padre. Para un térmico se resuelve el armario y se conserva el destino hasta abrir su cuadro.

## Aislar pieza

Al seleccionar un montaje exterior con posición propia, Aislar pieza abre [la previsualización](../planos/preview.mjs). La [escena](../planos/escena.mjs) suspende el tren mientras se usa el lienzo compartido. Al cerrar se reanuda únicamente si sigue siendo la escena activa. Conservar el estado de cámara, selección y capas. No reconstruir el tren al cerrar el diálogo. Si falla la apertura, devolver el control al tren.

## Cómo continuar

1. Inventariar los destinos interiores que todavía dependen de planos porque carecen de modelo3d o armarioModular. Definir su cámara o referencia 3D antes de retirar la proyección. Revisar también los recortes de tren del Estudio.
2. Mantener de momento vista=2d para enlaces explícitos y el plano de emergencia ante errores de WebGL. Migrar los recorridos de tests/planos-web.cjs, tests/generador.cjs, tests/trenes.cjs y tests/validacion.cjs a comprobaciones de cámara, selección y capas. Después convertir las URL antiguas en destinos 3D. Los tamaños de la prueba de validación corresponden al arranque heredado.
3. Los originales y láminas A3 se trasladarán a su página en fase 8. Revisar el retorno desde una lámina antes de retirar sus accesos. Los cuadros BT corresponden a la fase 7.

Con el servidor activo ejecutar node tests/navegacion.cjs. Comprueba las cuatro composiciones desde cubierta, los bajos del coche, la selección y el retorno desde una pieza mediante comparación de capturas. Repetir npm.cmd test y node tests/estudio.cjs por separado. Falta validar en móvil físico.
