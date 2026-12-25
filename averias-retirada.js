// 08-MM-PR-136. Transcripción de las columnas de las pp. 6 y 7.
// Orden de valores: 5XX de 4 coches, 500 de 5 coches, 600. "-" conserva el guion impreso.
const notasRetirada = [
  '',
  'Grafitis · Las pintadas requieren la intervención de la B.R.U. de Material Móvil.',
  'Tres puertas del mismo lado de un coche · El PMC valora si están del lado del andén o de la vía, la cantidad de viajeros, la ubicación de la UT y las circunstancias. La nota contempla retirada a taller al final del trayecto o evacuación y retirada inmediata.',
  'TETRA · A la salida de Residencias se considera avería crítica. Las UT sin TETRA operativo no salen al servicio. Si resulta imprescindible por falta de parque, Jefatura de Operaciones facilita un portátil. En circulación se cambia la UT si hay otra útil y es posible. Si falta una UT o el PMC no puede realizar el cambio, Jefatura de Operaciones facilita un TETRA portátil.',
  'Detector de cajas de grasa calientes · Tramo IND–SAM, vía 1. Detecta sobretemperatura de caja de grasa, reductora, acoplamiento y motor. La alarma crítica se transmite al PMC. La nota establece evacuación en la primera estación y retirada sin servicio hasta el apartadero más próximo a 10 km/h como máximo. En taller se utiliza la fosa disponible. En otro apartadero, Mantenimiento de Material Móvil analiza el equipo cuanto antes para decidir el traslado al taller.'
];
const tiposRetirada = {
 RI:'Inmediata', RFT:'Fin de trayecto', RFJ:'Fin de jornada', '-':'Guion en la tabla', '?':'Según valoración'
};
const criteriosRetirada = [
 ['ALEX','Alumbrado exterior sin funcionamiento','RI'],
 ['ATB','Fallo de antibloqueo que impide abrir las puertas','RI'],
 ['ATC','ATP no funciona','RFT',true],
 ['ATC','ATP sin comunicación con FLG','RFT',false,'Aplica urgencia directamente, sin corte de tracción ni freno de servicio.'],
 ['BOGIE','Ruido o vibración anómalos','RFT',true],
 ['BOGIE','Avería de suspensión','RI',true],
 ['BOGIE','Bogie agarrotado','RI',true],
 ['CAJA','Gotera importante','RFT',false,'A criterio de Jefatura de Operaciones.'],
 ['CAJA','Luna rota y abombada','RFT'],
 ['CAJA','Grafiti exterior','RFT',false,'Intervención de Material Móvil.',1],
 ['CESIS','Avería de hombre muerto','RFT',false,'RFT con acompañamiento al maquinista. Sin acompañamiento, RI.'],
 ['CESIS','CESIS no registra','RFT'],
 ['CLIMATIZ','Climatización con afección notable al confort de viajeros y conducción','RFT',true,'En alerta naranja o roja por calor, fallo de aire acondicionado de cabina implica RFT. En los demás casos evalúa Jefatura de Operaciones.'],
 ['COMPRESOR','Un compresor fuera de servicio','RFT',true],
 ['INTERIORISMO','Deterioro que supone riesgo para los viajeros','?',false,'Valoración de Jefatura de Operaciones. Sin código de retirada en la tabla.'],
 ['CONVERTIDOR','Un convertidor fuera de servicio','RFT',true],
 ['ESPEJOS','Espejo que no abre o no resulta funcional por desajuste','RI',true],
 ['FLG','Un FLG anulado','RFT RFT -',true],
 ['FR. NEUM.','Dos coches sin freno neumático de servicio','RFT',true],
 ['LAZOS SEGUR.','El lazo de tracción no cierra de forma continua','RI',false,'La tabla cita retirada sin servicio con by-pass de tracción.'],
 ['LAZOS SEGUR.','El lazo de urgencia no cierra','RI',false,'La tabla cita retirada sin servicio con by-pass de urgencia.'],
 ['LIMPIAPARAB.','Lluvia abundante y limpiaparabrisas averiado','RI'],
 ['MOTOR TRACC.','Temperatura alta del motor de tracción (> 175 ºC)','- RFT -',true,'Solo UT 500 de 5 coches. No anula tracción ni reduce prestaciones. Si ya había otro coche fuera de servicio, la observación indica RI.'],
 ['MOTOR TRACC.','Temperatura máxima del motor de tracción','RFT RFT -',true,'Anula la tracción en el coche.'],
 ['MOTOR TRACC.','Sobretemperatura del motor de tracción','- - RFJ',true,'Anula la tracción en el bogie.'],
 ['ONDULADOR','Un inversor fuera de servicio (7/8)','- - RFJ',true],
 ['ONDULADOR','Un ondulador fuera de servicio (3/4)','RFJ RFT RFT',true],
 ['ONDULADOR','Dos o más onduladores fuera de servicio','RI',true],
 ['PANTÓGRAFO','Un pantógrafo no sube','RI',true],
 ['PUERTAS','Avería que impide abrir las puertas','RI'],
 ['PUERTAS','Puerta que no cierra y no se puede cerrar a mano o condenar','RI'],
 ['PUERTAS','Dos puertas condenadas en un mismo lado de un coche','RFT'],
 ['PUERTAS','Tres puertas condenadas en un mismo lado de un coche','RI',false,'El PMC puede determinar RI o RFT según las circunstancias. Ver nota 2.',2],
 ['PUERTAS','Puertas 1 o 2 condenadas en coches 1 o 3 (PMR)','RFT',false,'Puertas utilizadas por personas con movilidad reducida.'],
 ['PUERTA DEPARTAMENTO','Cerradura electromecánica que no abre','RFT',false,'Para fallo de batería se cita el kit de emergencia en BT de aire acondicionado de C1.'],
 ['PUPITRE','Avería de manipulador','RFT',false,'Sin consecuencias en ATO. Para conducción en ATP o manual la tabla cita tracción de socorro.'],
 ['SICAS','SICAS en emergencia','RI RI -',false,'La tabla contempla un intento previo de reset.'],
 ['COSMOS','Modo degradado de COSMOS','- - RI'],
 ['TETRA','Fuera de servicio','RFT',false,'Distinguir salida de Residencias y circulación.',3],
 ['BOGIE Y/O MOTOR','Alarma del detector de cajas de grasa calientes en UTXXX','RI',true,'Aplican condiciones específicas de retirada y fosa.',4]
].map(([sistema,averia,tipo,fosa=false,detalle='',nota=0],i)=>({
 sistema,averia,valores:tipo.includes(' ')?tipo.split(' '):Array(3).fill(tipo),
 fosa,detalle,nota,pagina:i<23?6:7,id:i+1
}));
