/* Averías 2 · Datos verificados contra 98-MM-PR-083 v12 (19/10/2023) y 13-MM-PR-121 v5 (19/10/2023) */
(() => {
  'use strict';

  const TIM_500 = [
    { num: 1, tipo: 'S', codigo: 'S: PUERTAS PUERTA X ABIERTA', desc: 'La puerta permanece abierta después de transcurrido un tiempo desde la orden de cierre.', provoca: '< DESCONOCIDO >', desaparece: '< DESCONOCIDO >' },
    { num: 2, tipo: 'S', codigo: 'S: PUERTAS PUERTA X CONDENADA', desc: 'Condena de puerta accionada.', provoca: 'Accionando el mando de condena de la puerta.', desaparece: 'Tras rearmar el mando de condena.' },
    { num: 3, tipo: 'B', codigo: 'B: PUERTAS PUERTA X DESBLOQUEADA', desc: 'Desbloqueo de puerta accionado.', provoca: 'Accionando el mando de desbloqueo de la puerta.', desaparece: 'Tras rearmar el mando de desbloqueo.' },
    { num: 4, tipo: 'S', codigo: 'S: PUERTAS TEST EN CURSO', desc: 'Test en curso.', provoca: '< DESCONOCIDO >', desaparece: '< DESCONOCIDO >' },
    { num: 5, tipo: 'A', codigo: 'A: PUERTAS PLETINA PUERTA X AVERIADA', desc: 'Test concluido con fallo.', provoca: '< DESCONOCIDO >', desaparece: '< DESCONOCIDO >' },
    { num: 6, tipo: 'A', codigo: 'A: PUERTAS PUERTA X NO CIERRA', desc: 'Puerta no cerrada después de transcurridos 10 s desde la orden de cierre.', provoca: 'Partiendo de puerta abierta: a) obstáculo impidiendo el cierre y orden de cierre; b) desconectando el motor y ordenando el cierre.', desaparece: 'Sólo tras el reset de la tarjeta.' },
    { num: 7, tipo: 'A', codigo: 'A: PUERTAS PUERTA X NO ABRE', desc: 'Puerta no abierta después de transcurridos 10 s desde la orden de apertura.', provoca: 'Partiendo de puerta cerrada con permiso de apertura: a) pulsar apertura impidiendo mecánicamente el movimiento; b) desconectar motor y pulsar apertura.', desaparece: 'Al cerrarse correctamente la puerta después de su apertura, una vez desaparecida la causa.' },
    { num: 8, tipo: 'A', codigo: 'A: PUERTAS ENCODER PUERTA X AVERIADO', desc: 'Defecto encoder.', provoca: 'a) Con puerta abierta, forzar manualmente hacia cierre (cede y reabre). b) Desconectar encoder y ordenar apertura/cierre (se mueve lento).', desaparece: 'Tras dar orden de cierre, la puerta cierra lentamente y desaparece al completarse.' },
    { num: 9, tipo: 'A', codigo: 'A: PUERTAS AVERÍA EN PUERTA X', desc: 'Fallo pletina.', provoca: '< DESCONOCIDO >', desaparece: '< DESCONOCIDO >' },
    { num: 10, tipo: 'A', codigo: 'A: PUERTAS ACCIONAM_LENTO PUERTA X', desc: 'Tiempo apertura/cierre excesivo.', provoca: 'Obstáculo o motor desconectado al cerrar desde abierta, o al abrir desde cerrada con permiso de cabina.', desaparece: 'Sólo tras el reset de la tarjeta.' },
    { num: 11, tipo: 'A', codigo: 'A: PUERTAS PUERTA X DESCONECTADA', desc: 'Puerta desconectada / no comunica.', provoca: 'a) Quitando alimentación a la pletina. b) Soltando el conector de comunicación de la pletina.', desaparece: 'Al restablecerse la comunicación con la puerta.' },
    { num: 12, tipo: 'B', codigo: 'B: PUERTAS PUERTA X NO CERRADA', desc: 'Puerta abierta con orden de cierre.', provoca: 'a) Tras un tiempo desde orden de cierre, la tarjeta detecta que no ha cerrado. b) Instantáneamente si se abre el final de carrera de la hoja izda.', desaparece: 'Al desaparecer la causa de la avería o al dar permiso de apertura.' }
  ];

  const TIM_550 = [
    { num: 1, tipo: 'S', codigo: 'S: PUERTAS PUERTA X ABIERTA', desc: 'La puerta permanece abierta después de transcurrido un tiempo desde la orden de cierre.', provoca: 'Partiendo de puerta abierta: a) obstáculo impidiendo el cierre y orden de cierre; b) desconectando el motor y ordenando el cierre.', desaparece: 'Al desaparecer el obstáculo y cerrarse la puerta o al dar permiso de apertura.' },
    { num: 2, tipo: 'S', codigo: 'S: PUERTAS PUERTA X CONDENADA', desc: 'Condena de puerta accionada.', provoca: 'Accionando el mando de condena de la puerta.', desaparece: 'Tras rearmar el mando de condena.' },
    { num: 3, tipo: 'B', codigo: 'B: PUERTAS PUERTA X DESBLOQUEADA', desc: 'Desbloqueo de puerta accionado.', provoca: 'Accionando el mando de desbloqueo de la puerta.', desaparece: 'Tras rearmar el mando de desbloqueo.' },
    { num: 4, tipo: 'S', codigo: 'S: PUERTAS TEST EN CURSO', desc: 'Test en curso.', provoca: '< DESCONOCIDO >', desaparece: '< DESCONOCIDO >' },
    { num: 5, tipo: 'A', codigo: 'A: PUERTAS PLETINA PUERTA X AVERIADA', desc: 'Test concluido con fallo.', provoca: '< DESCONOCIDO >', desaparece: '< DESCONOCIDO >' },
    { num: 6, tipo: 'A', codigo: 'A: PUERTAS PUERTA X NO CIERRA', desc: 'Puerta no cerrada después de transcurridos 10 s desde la orden de cierre.', provoca: 'Partiendo de puerta abierta: a) obstáculo impidiendo el cierre y orden de cierre; b) desconectando el motor y ordenando el cierre.', desaparece: 'Tras cerrar la puerta correctamente.' },
    { num: 7, tipo: 'A', codigo: 'A: PUERTAS PUERTA X NO ABRE', desc: 'Puerta no abierta después de transcurridos 10 s desde la orden de apertura.', provoca: 'Partiendo de puerta cerrada con permiso de apertura: pulsar apertura impidiendo mecánicamente la apertura.', desaparece: 'Tras dar orden de cierre.' },
    { num: 8, tipo: 'A', codigo: 'A: PUERTAS ENCODER PUERTA X AVERIADO', desc: 'Defecto encoder.', provoca: '< DESCONOCIDO >', desaparece: '< DESCONOCIDO >' },
    { num: 9, tipo: 'A', codigo: 'A: PUERTAS AVERÍA EN PUERTA X', desc: 'Fallo pletina.', provoca: '< DESCONOCIDO >', desaparece: '< DESCONOCIDO >' },
    { num: 10, tipo: 'A', codigo: 'A: PUERTAS ACCIONAM_LENTO PUERTA X', desc: 'Tiempo apertura/cierre excesivo.', provoca: 'Obstáculo o motor desconectado al cerrar desde abierta, o impedimento mecánico al abrir desde cerrada.', desaparece: 'Al cerrar: tras autorizar apertura y abrir con pulsador. Al abrir: tras dar orden de cierre.' },
    { num: 11, tipo: 'A', codigo: 'A: PUERTAS PUERTA X DESCONECTADA', desc: 'Puerta desconectada / no comunica.', provoca: 'a) Quitando alimentación a la pletina. b) Soltando el conector de comunicación de la pletina.', desaparece: 'Al restablecerse la comunicación con la puerta.' },
    { num: 12, tipo: 'B', codigo: 'B: PUERTAS PUERTA X NO CERRADA', desc: 'Puerta abierta con orden de cierre.', provoca: 'a) Tras un tiempo desde orden de cierre, la tarjeta detecta que no ha cerrado. b) Instantáneamente si se abre el final de carrera de la hoja izda.', desaparece: 'Al desaparecer la causa de la avería o tras dar permiso de apertura.' }
  ];

  const COSMOS_600 = [
    { tipo: 'B', codigo: 'x906', desc: 'Cable roto en circuito del motor de puerta', rec: 'Avisar a mantenimiento' },
    { tipo: 'B', codigo: 'x907', desc: 'Fallo sensor fin de carrera de puerta cerrada y bloqueada', rec: 'Avisar a mantenimiento' },
    { tipo: 'B', codigo: 'x908', desc: 'Puerta no abre tras espera de 3 segundos', rec: 'Avisar a mantenimiento' },
    { tipo: 'B', codigo: 'x909', desc: 'Fallo sensor de posición de la puerta', rec: 'Avisar a mantenimiento' },
    { tipo: 'B', codigo: 'x910', desc: 'Sobrecorriente motor', rec: 'Avisar a mantenimiento. Monitorización de corriente de motor activada 3 veces durante la apertura' },
    { tipo: 'B', codigo: 'x911', desc: 'Fallo del relé interno de seguridad de la DCU', rec: 'Avisar a mantenimiento' },
    { tipo: 'B', codigo: 'x912', desc: 'Cortocircuito en la salida de la DCU para freno electromagnético', rec: 'Avisar a mantenimiento' },
    { tipo: 'B', codigo: 'x913', desc: 'Fallo del dispositivo de cierre de puerta', rec: 'Condenar la puerta', condenar: true },
    { tipo: 'B', codigo: 'x914', desc: 'La puerta se abre sin permiso', rec: 'Condenar la puerta', condenar: true },
    { tipo: 'A', codigo: 'x916', desc: 'Fallo en la salida A1', rec: 'Falla la iluminación verde del pulsador de dentro y fuera' },
    { tipo: 'A', codigo: 'x917', desc: 'Fallo en la salida A2', rec: 'Fallo en botón del zumbador PMR' },
    { tipo: 'A', codigo: 'x918', desc: 'Fallo en la salida A3', rec: 'Fallo en iluminación roja del pulsador de dentro y fuera' },
    { tipo: 'A', codigo: 'x919', desc: 'Fallo en la salida A4', rec: 'Fallo en elementos de alimentación en la hoja de la puerta' },
    { tipo: 'A', codigo: 'x920', desc: 'Fallo en la salida A6', rec: 'Fallo en lámpara de aviso' },
    { tipo: 'A', codigo: 'x921', desc: 'Fallo en la salida A7', rec: 'No afecta a movimiento de las puertas ni a otras funciones' },
    { tipo: 'A', codigo: 'x922', desc: 'Fallo en la salida A8', rec: 'Fallo en zumbador de aviso' },
    { tipo: 'A', codigo: 'x923', desc: 'Fallo en la batería del registro de diagnóstico', rec: 'Se ha perdido el registro de fallos de esta puerta' },
    { tipo: 'A', codigo: 'x924', desc: 'Fallo en el botón interior de apertura de la puerta', rec: 'Sin recomendación adicional en la tabla' },
    { tipo: 'A', codigo: 'x925', desc: 'Fallo leve en puerta', rec: 'Continuar la marcha y avisar a mantenimiento al final del servicio' },
    { tipo: 'A', codigo: 'x950', desc: 'Puerta desbloqueada', rec: 'Rearmar el mando de desbloqueo de la puerta' }
  ];

  // Anexos estructurados para reutilizar tanto en el Modo Clásico como en los modales del Modo Guiado
  const ANEXOS_500 = {
    anexo1: {
      titulo: 'Anexo 1 · Desbloqueo de puerta de viajeros',
      pagina: 'pp. 13–15',
      html: `
        <p>Permite la apertura de las puertas de forma manual.</p>
        <div class="av2-case-grid">
          <div class="av2-case-box">
            <strong>A) Desde el interior de la UT</strong>
            <p>Opción válida para viajeros en emergencias o para evacuar la UT. Acciona el mando de desbloqueo siguiendo el sentido de giro indicado en la pegatina del cuadro.</p>
          </div>
          <div class="av2-case-box">
            <strong>B) Desde el exterior de la UT</strong>
            <p>Acciona el mando exterior en el sentido de giro indicado.</p>
            <div class="av2-alert pmc"><strong>Nota</strong>Si por error se ha condenado en vez de desbloqueado, no se puede volver a desbloquear desde fuera: acude al mando interior para normalizarla previamente.</div>
          </div>
        </div>
        <div class="av2-chip-row"><button type="button" class="av2-anexo-btn" data-act="modelo3d:desbloqueo-puertas:desbloqueo">Ver cuadro 3D</button><button type="button" class="av2-anexo-btn" data-act="tren">Localizar puerta en tren</button></div>`
    },
    anexo2: {
      titulo: 'Anexo 2 · Rearme de puerta desbloqueada',
      pagina: 'pp. 16–17',
      html: `
        <p>Permite rearmar una puerta previamente desbloqueada.</p>
        <div class="av2-alert critica"><strong>Solo desde el interior</strong>En UT 500 y UT 550 el rearme de desbloqueo <b>solo</b> puede realizarse desde el interior de la UT.</div>
        <ol class="av2-steps">
          <li><span class="av2-step-num">1</span><span>Abre el cuadro interior de desbloqueo de la puerta afectada.</span></li>
          <li><span class="av2-step-num">2</span><span>Gira el mando en el sentido indicado para el rearme desde el interior.</span></li>
        </ol>
        <div class="av2-chip-row"><button type="button" class="av2-anexo-btn" data-act="modelo3d:desbloqueo-puertas:rearme">Ver cuadro 3D</button><button type="button" class="av2-anexo-btn" data-act="tren">Localizar puerta en tren</button></div>`
    },
    anexo3: {
      titulo: 'Anexo 3 · Condena eléctrica y mecánica de hojas',
      pagina: 'pp. 18–22',
      html: `
        <p>La condena se realiza en <strong>dos actuaciones</strong>:</p>
        <div class="av2-case-box" style="margin-bottom:8px">
          <strong>1º Condena eléctrica (interior o exterior)</strong>
          <p>Anula la alimentación al motor y a los pulsadores de la puerta.</p>
          <ul class="av2-list">
            <li><strong>Interior:</strong> bombín superior de llave T del cuadro de desbloqueo (girar en sentido de condena).</li>
            <li><strong>Exterior:</strong> mando de condena exterior.</li>
          </ul>
          <p class="av2-muted"><strong>Comprueba:</strong> una vez condenada, intenta abrirla para asegurarte de que no se abre.</p>
        </div>
        <div class="av2-case-box">
          <strong>2º Condena (fijación) mecánica de las hojas (bajo capota)</strong>
          <p>Une ambas hojas de forma solidaria y <strong>excluye la puerta del Lazo de Tracción (LZT)</strong>.</p>
          <ol class="av2-steps">
            <li><span class="av2-step-num">1</span><span>Accede al mecanismo situado bajo la capota superior de la puerta (estado inicial: «liberado»).</span></li>
            <li><span class="av2-step-num">2</span><span>Con el <strong>llavín de acceso a UT</strong>, gira en el sentido indicado en el pictograma de señalización.</span></li>
            <li><span class="av2-step-num">3</span><span>Verifica que el final de carrera queda «pisado» y la puerta excluida del LZT.</span></li>
          </ol>
        </div>
        <div class="av2-flex-note">
          <img class="av2-stop-img" src="models/pegatinas/stop-provisional.webp" alt="Pegatina STOP provisional">
          <div><strong>Señalización:</strong> coloca las pegatinas de «Fuera de servicio» en ambas caras (interior y exterior), junto al pulsador. <span class="av2-muted">(Icono STOP provisional.)</span></div>
        </div>
        <div class="av2-proto-note">Detalle pendiente: el rearme del mecanismo mecánico bajo capota no está detallado en este prototipo. No invertir esta secuencia sin confirmación.</div>
        <div class="av2-chip-row"><button type="button" class="av2-anexo-btn" data-act="modelo3d:desbloqueo-puertas:condena">Ver cuadro 3D</button><button type="button" class="av2-anexo-btn" data-act="tren">Localizar puerta en tren</button></div>`
    },
    anexo4: {
      titulo: 'Anexo 4 · Sujeción de puerta desencajada',
      pagina: 'pp. 23–26',
      html: `
        <p>Material: bolsa «zip» con <strong>2 piezas y 3 bridas</strong> en el armario izquierdo bajo el pupitre de ambas cabinas.</p>
        <p class="av2-muted">Si faltan piezas o bridas, realiza Parte de Avería para su reposición.</p>
        <ol class="av2-steps">
          <li><span class="av2-step-num">1</span><span>Cierra manualmente la puerta lo máximo posible.</span></li>
          <li><span class="av2-step-num">2</span><span>Introduce las piezas por la hendidura superior de la puerta y deslízalas hasta el final del carril.</span></li>
          <li><span class="av2-step-num">3</span><span>Coloca y cierra la <strong>primera brida</strong> en la posición correcta, dejándola lo más tensa posible.</span></li>
          <li><span class="av2-step-num">4</span><span>Coloca una <strong>segunda brida</strong> para reforzar la sujeción.</span></li>
        </ol>`
    }
  };

  const ANEXOS_600 = {
    anexo1: {
      titulo: 'Anexo 1 · Desbloqueo de puerta de viajeros',
      pagina: 'pp. 16–18',
      html: `
        <p>Permite la apertura de las puertas de forma manual.</p>
        <div class="av2-case-grid">
          <div class="av2-case-box">
            <strong>A) Desde el interior de la UT</strong>
            <p>Lateral <strong>izquierdo</strong> de la puerta, tras trampilla de metacrilato:</p>
            <ul class="av2-list">
              <li><strong>Clientela en emergencia:</strong> romper la trampilla (no requiere llave).</li>
              <li><strong>Personal de línea:</strong> usar <strong>llave de UT</strong> para abrir la trampilla sin romperla.</li>
            </ul>
          </div>
          <div class="av2-case-box">
            <strong>B) Desde el exterior de la UT</strong>
            <p>Lateral <strong>derecho</strong> de la puerta. Se acciona con <strong>llave de UT</strong> (personal de línea o Servicios de Emergencia).</p>
          </div>
        </div>
        <div class="av2-chip-row"><button type="button" class="av2-anexo-btn" data-act="modelo3d:desbloqueo-puertas-600:desbloqueo">Ver cuadro 3D</button><button type="button" class="av2-anexo-btn" data-act="tren">Localizar puerta en tren</button></div>`
    },
    anexo2: {
      titulo: 'Anexo 2 · Rearme de puerta desbloqueada',
      pagina: 'pp. 19–21',
      html: `
        <div class="av2-alert pmc"><strong>Mismo lado que el desbloqueo</strong>El rearme solo puede realizarse desde el <b>mismo lado</b> desde el que se desbloqueó la puerta.</div>
        <div class="av2-case-grid">
          <div class="av2-case-box">
            <strong>A) Desbloqueo interior → Rearme interior</strong>
            <p>Solo desde el interior. <strong>No requiere llave de UT.</strong> Gira en el sentido de rearme.</p>
          </div>
          <div class="av2-case-box">
            <strong>B) Desbloqueo exterior → Rearme exterior</strong>
            <p>Solo desde el exterior. <strong>Requiere llave de UT.</strong> Gira en el sentido de rearme.</p>
          </div>
        </div>
        <div class="av2-chip-row"><button type="button" class="av2-anexo-btn" data-act="modelo3d:desbloqueo-puertas-600:rearme">Ver cuadro 3D</button><button type="button" class="av2-anexo-btn" data-act="tren">Localizar puerta en tren</button></div>`
    },
    anexo3: {
      titulo: 'Anexo 3 · Condena de puerta de viajeros',
      pagina: 'pp. 22–26',
      html: `
        <div class="av2-alert critica"><strong>Puerta previamente cerrada</strong>La condena mecánica debe realizarse <b>siempre con la puerta cerrada</b> (tanto desde dentro como desde fuera). Actúa sobre una hoja pero inmoviliza las dos (tornillo único) y <b>excluye la puerta del Lazo de Tracción</b>.</div>
        <div class="av2-case-grid">
          <div class="av2-case-box">
            <strong>A) Desde el interior</strong>
            <p>Trampilla en la parte <strong>inferior derecha</strong> de la puerta. Tanto la cerradura como el mando se accionan con <strong>llave de UT</strong>.</p>
          </div>
          <div class="av2-case-box">
            <strong>B) Desde el exterior</strong>
            <p>Extremo de la <strong>hoja izquierda</strong>. Se acciona con <strong>llave de UT</strong>.</p>
          </div>
        </div>
        <h3>Comprobación obligatoria tras condenar</h3>
        <ol class="av2-steps">
          <li><span class="av2-step-num">1</span><span>El <strong>pulsador de apertura</strong> debe lucir en <strong>rojo fijo por ambas caras</strong> (interior y exterior). Si no, repite la maniobra de condena.</span></li>
          <li><span class="av2-step-num">2</span><span>Si tras varios intentos sigue sin lucir en rojo (posible fallo del microrruptor): asegura que está cerrada y condenada, y <strong>desconéctala eléctricamente</strong> (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo5">Anexo 5</button>).</span></li>
          <li><span class="av2-step-num">3</span><span>Coloca las pegatinas de <strong>«Fuera de servicio»</strong> por ambas caras, junto al pulsador.</span></li>
          <li><span class="av2-step-num">4</span><span>En el sinóptico de <strong>COSMOS</strong>, la puerta condenada aparece como un <span class="av2-swatch blue"></span> <strong>rectángulo azul</strong>.</span></li>
        </ol>
        <div class="av2-flex-note">
          <img class="av2-stop-img" src="models/pegatinas/stop-provisional.webp" alt="Pegatina STOP provisional">
          <div><span class="av2-muted">Señalización de fuera de servicio en ambas caras (imagen STOP provisional).</span></div>
        </div>`
    },
    anexo4: {
      titulo: 'Anexo 4 · Rearme de puerta condenada',
      pagina: 'pp. 27–29',
      html: `
        <div class="av2-alert pmc"><strong>Autorización PMC</strong>Si te encuentras una puerta previamente condenada en servicio, <b>no la rearmes sin autorización del PMC</b>.</div>
        <p>El rearme de una puerta condenada puede realizarse <strong>indistintamente desde el interior o desde el exterior</strong>, con independencia del lado desde el que se realizó la condena.</p>
        <div class="av2-case-grid">
          <div class="av2-case-box"><strong>A) Interior</strong><p>Trampilla inferior derecha, con llave de UT. Girar en sentido de rearme.</p></div>
          <div class="av2-case-box"><strong>B) Exterior</strong><p>Extremo de la hoja izquierda, con llave de UT. Girar en sentido de rearme.</p></div>
        </div>`
    },
    anexo5: {
      titulo: 'Anexo 5 · Desconexión eléctrica de puerta',
      pagina: 'pp. 30–31',
      html: `
        <p>Interruptor situado bajo la <strong>capota superior</strong> de la puerta.</p>
        <ol class="av2-steps">
          <li><span class="av2-step-num">1</span><span>Acciona el interruptor de la posición <strong>«I»</strong> a la posición <strong>«0»</strong>.</span></li>
        </ol>
        <div class="av2-alert critica"><strong>No excluye del Lazo de Tracción</strong>Esta acción solo anula la alimentación eléctrica de la puerta. <b>No</b> excluye la puerta del Lazo de Tracción.</div>`
    },
    anexo6: {
      titulo: 'Anexo 6 · Sujeción de puerta desencajada',
      pagina: 'pp. 32–33',
      html: `
        <p>Material: bolsa «zip» con <strong>2 bridas</strong> en el armario izquierdo bajo el pupitre de ambas cabinas.</p>
        <p class="av2-muted">Si faltan las bridas, realiza Parte de Avería para su reposición.</p>
        <ol class="av2-steps">
          <li><span class="av2-step-num">1</span><span>Cierra manualmente la puerta lo máximo posible.</span></li>
          <li><span class="av2-step-num">2</span><span>Coloca las bridas <strong>uniendo los dos brazos de las horquillas</strong> para reforzar la puerta.</span></li>
          <li><span class="av2-step-num">3</span><span>Aprieta las bridas tensándolas al máximo. Puedes unir dos o más bridas en longitud para abarcar la distancia.</span></li>
        </ol>`
    }
  };

  // Diagramas de flujo fieles a p. 7 (500/550) y p. 8 (600)
  const FLOW_500 = `
    <div class="av2-flow" role="region" aria-label="Diagrama de flujo apartado 3.1.2 UT 500 y 550">
      <div class="av2-flow-title">Diagrama de actuación · UT 500 / 550</div>
      <div class="av2-flow-node">Accionar mando de desbloqueo <small><button type="button" class="av2-anexo-btn" data-act="anexo:anexo1">Anexo 1</button></small></div>
      <div class="av2-flow-arrow">↓</div>
      <div class="av2-flow-node">Rearmar mando de desbloqueo <small><button type="button" class="av2-anexo-btn" data-act="anexo:anexo2">Anexo 2</button></small></div>
      <div class="av2-flow-arrow">↓</div>
      <div class="av2-flow-node decision">¿Cierra eléctricamente?</div>
      <div class="av2-flow-split">
        <div class="av2-flow-branch">
          <span class="av2-branch-tag no">NO</span>
          <div class="av2-flow-node">Realizar condena eléctrica <small><button type="button" class="av2-anexo-btn" data-act="anexo:anexo3">Anexo 3</button></small></div>
          <div class="av2-flow-arrow">↓</div>
          <div class="av2-flow-node">Cerrar a mano y asegurar que no se abre empujándola</div>
        </div>
        <div class="av2-flow-branch">
          <span class="av2-branch-tag si">SÍ</span>
          <div class="av2-flow-node">Realizar condena eléctrica <small><button type="button" class="av2-anexo-btn" data-act="anexo:anexo3">Anexo 3</button></small></div>
        </div>
      </div>
      <div class="av2-flow-merge">↓ Convergen ambas ramas ↓</div>
      <div class="av2-flow-node">Accionar mecanismo de condena mecánica de hojas<small>Puenteado el Lazo de Tracción (LZT) · <button type="button" class="av2-anexo-btn" data-act="anexo:anexo3">Anexo 3</button></small></div>
      <div class="av2-flow-arrow">↓</div>
      <div class="av2-flow-node">Colocar pegatinas de «puerta sin servicio» (ambas caras)</div>
      <div class="av2-flow-arrow">↓</div>
      <div class="av2-flow-node decision">¿Puerta da Lazo de Tracción?</div>
      <div class="av2-flow-split">
        <div class="av2-flow-branch">
          <span class="av2-branch-tag no">NO</span>
          <div class="av2-flow-node end-crit">Evacuar la UT y retirar con by-pass de Tracción (informar al PMC)</div>
        </div>
        <div class="av2-flow-branch">
          <span class="av2-branch-tag si">SÍ</span>
          <div class="av2-flow-node end-ok">FIN</div>
        </div>
      </div>
    </div>`;

  const FLOW_600 = `
    <div class="av2-flow" role="region" aria-label="Diagrama de flujo apartado 3.1.2 UT 600">
      <div class="av2-flow-title">Diagrama de actuación · UT 600</div>
      <div class="av2-flow-node start">PUERTA NO CERRADA</div>
      <div class="av2-flow-arrow">↓</div>
      <div class="av2-flow-node">Accionar mando de desbloqueo <small><button type="button" class="av2-anexo-btn" data-act="anexo:anexo1">Anexo 1</button></small></div>
      <div class="av2-flow-arrow">↓</div>
      <div class="av2-flow-node">Rearmar mando de desbloqueo <small><button type="button" class="av2-anexo-btn" data-act="anexo:anexo2">Anexo 2</button></small></div>
      <div class="av2-flow-arrow">↓</div>
      <div class="av2-flow-node decision">¿Cierra eléctricamente?</div>
      <div class="av2-flow-split">
        <div class="av2-flow-branch">
          <span class="av2-branch-tag si">SÍ</span>
          <div class="av2-flow-node">Pasa directo a condenar y colocar pegatinas ↓</div>
        </div>
        <div class="av2-flow-branch">
          <span class="av2-branch-tag no">NO</span>
          <div class="av2-flow-node decision">¿Se puede cerrar a mano?</div>
          <div class="av2-flow-node"><span class="av2-branch-tag si">SÍ</span> Cerrar a mano la puerta → condenar ↓</div>
          <div class="av2-flow-node">
            <span class="av2-branch-tag no">NO</span>
            <small>1. Accionar desbloqueo <button type="button" class="av2-anexo-btn" data-act="anexo:anexo1">A1</button><br>2. Cerrar a mano la puerta<br>3. Rearmar desbloqueo <button type="button" class="av2-anexo-btn" data-act="anexo:anexo2">A2</button></small>
          </div>
          <div class="av2-flow-arrow">↓</div>
          <div class="av2-flow-node decision">¿Se mantiene cerrada?</div>
          <div class="av2-flow-node"><span class="av2-branch-tag si">SÍ</span> → condenar ↓</div>
          <div class="av2-flow-node">
            <span class="av2-branch-tag no">NO</span>
            <small>1. Desconectar interruptor <button type="button" class="av2-anexo-btn" data-act="anexo:anexo5">A5</button><br>2. Accionar desbloqueo <button type="button" class="av2-anexo-btn" data-act="anexo:anexo1">A1</button><br>3. Cerrar a mano la puerta<br>4. Rearmar desbloqueo <button type="button" class="av2-anexo-btn" data-act="anexo:anexo2">A2</button></small>
          </div>
        </div>
      </div>
      <div class="av2-flow-merge">↓ Convergen todas las ramas ↓</div>
      <div class="av2-flow-node">Condenar la puerta y colocar pegatinas <small><button type="button" class="av2-anexo-btn" data-act="anexo:anexo3">Anexo 3</button></small></div>
      <div class="av2-flow-arrow">↓</div>
      <div class="av2-flow-node decision">¿Puerta da Lazo de Tracción?</div>
      <div class="av2-flow-split">
        <div class="av2-flow-branch">
          <span class="av2-branch-tag no">NO</span>
          <div class="av2-flow-node end-crit">Evacuar la UT y retirar con by-pass de Tracción (informar al PMC)</div>
        </div>
        <div class="av2-flow-branch">
          <span class="av2-branch-tag si">SÍ</span>
          <div class="av2-flow-node end-ok">FIN</div>
        </div>
      </div>
    </div>`;

  // Pasos del Modo Guiado (tono directo y accionable)
  function guiada(serie) {
    const seis = serie === '600';
    return {
      inicio: {
        sec: 's3',
        kicker: 'Puertas · UT ' + serie,
        titulo: '¿Qué ves en cabina o en la puerta?',
        texto: 'Elige el síntoma que coincide con la situación actual.',
        sintomas: true
      },
      averia_lazo: {
        sec: 's31',
        kicker: 'Avería o no cierra',
        titulo: '¿Está encendido el piloto PUERTAS?',
        texto: seis
          ? 'Comprueba el <button type="button" class="av2-ref-inline" data-act="ver-pupitre:piloto-puertas">piloto PUERTAS</button> del pupitre y el sinóptico de <strong>COSMOS</strong> (<span class="av2-swatch x">X</span> avería ≠ <span class="av2-swatch green"></span> abierta).'
          : 'Comprueba el <button type="button" class="av2-ref-inline" data-act="ver-pupitre:piloto-puertas">piloto PUERTAS</button> del pupitre. Un aviso en el TIM no demuestra por sí solo que falte el lazo.',
        opciones: [
          { t: 'Sí, hay lazo (piloto encendido)', sub: 'La puerta está cerrada realmente', to: 'con_lazo', cls: 'yes' },
          { t: 'No hay lazo (piloto apagado)', sub: 'Lazo de tracción abierto', to: 'sin_lazo_1', cls: 'no' },
          { t: 'No puedo comprobarlo ahora', to: 'sin_comprobar' }
        ]
      },
      con_lazo: {
        sec: 's311',
        kicker: 'Hay lazo de tracción',
        titulo: '¿La puerta abre con normalidad?',
        texto: seis
          ? 'Si el <button type="button" class="av2-ref-inline" data-act="ver-pupitre:piloto-puertas">piloto PUERTAS</button> luce y solo aparece el aspa de avería <span class="av2-swatch x">X</span> en COSMOS, la puerta está realmente cerrada.'
          : 'Si el <button type="button" class="av2-ref-inline" data-act="ver-pupitre:piloto-puertas">piloto PUERTAS</button> luce, la puerta está realmente cerrada aunque indique avería.',
        opciones: [
          { t: 'Sí, es solo el aviso de avería', sub: 'No condenar la puerta', to: 'res_con_lazo', cls: 'yes' },
          { t: 'No, está cerrada y no abre', sub: 'Caso particular', to: 'no_abre', cls: 'no' }
        ],
        anexos: seis ? [] : []
      },
      res_con_lazo: {
        sec: 's311',
        tipo: 'ok',
        kicker: 'Actuación',
        titulo: 'No condenes la puerta',
        pasos: seis ? [
          'Informa al <strong>PMC</strong> de la incidencia.',
          'Espera a que el PMC te indique cuándo hacer el <strong>reset</strong> de la puerta afectada.',
          'Haz el reset con el magnetotérmico correspondiente en Armario BT (<em>puertas 1 y 2</em>, <em>3 y 4</em> o <em>5 y 6</em>) o con el interruptor bajo capota (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo5">Anexo 5</button>).',
          'Si el aviso sigue tras el reset, informa al PMC para el Parte de Avería y continúa en servicio.'
        ] : [
          'No realices ninguna actuación sobre la puerta (<strong>no condenar</strong>).',
          'Informa al <strong>PMC</strong> para que genere el Parte de Avería.',
          'Continúa circulando en servicio con viajeros.'
        ],
        alerta: { tipo: 'pmc', titulo: 'Aviso PMC', texto: 'Comunica siempre la incidencia al PMC. Puedes consultar el código en el anexo de mensajes.' },
        extra: 'codigos'
      },
      no_abre: {
        sec: 's3111',
        tipo: 'ok',
        kicker: 'Caso particular',
        titulo: 'Condena la puerta sin moverla a mano',
        pasos: seis ? [
          'Con la puerta <strong>cerrada</strong> y el lazo establecido, realiza la condena (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo3">Anexo 3</button>) sin desbloquear ni mover las hojas a mano.',
          'Comprueba que el pulsador luce en <strong>rojo fijo por ambas caras</strong> y que COSMOS muestra rectángulo azul.',
          'Coloca pegatinas de <strong>«Fuera de servicio»</strong> por ambas caras, junto al pulsador.',
          'Informa al PMC para el seguimiento y posible retirada.'
        ] : [
          'Con la puerta <strong>cerrada</strong> y el lazo establecido, realiza la condena eléctrica y mecánica (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo3">Anexo 3</button>).',
          'Coloca pegatinas de <strong>«Fuera de servicio»</strong> por ambas caras, junto al pulsador.',
          'Informa al PMC para el seguimiento y posible retirada.'
        ],
        alerta: { tipo: 'pmc', titulo: 'Retirada', texto: 'Comunica al PMC qué coche, lado y puerta están condenados (y si es puerta PMR).' },
        extra: 'retirada_puertas'
      },
      sin_lazo_1: {
        sec: 's312',
        kicker: 'Sin lazo de tracción',
        titulo: '1. Desbloquea y rearma el mando',
        texto: seis
          ? 'En la puerta afectada suena el zumbador y luce el piloto sobre la capota (intermitentes). COSMOS muestra rectángulo verde.'
          : 'El lazo está abierto. Antes de condenar, intenta el cierre eléctrico.',
        pasos: [
          'Acciona el mando de desbloqueo (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo1">Anexo 1</button>).',
          'Rearma el mando de desbloqueo (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo2">Anexo 2</button>).',
          'Comprueba si la puerta <strong>cierra eléctricamente</strong>.'
        ],
        alerta: { tipo: 'pmc', titulo: '¿No puedes acceder entre estaciones?', texto: 'Avisa por megafonía y circula a velocidad reducida hasta la siguiente estación para acceder por el andén.' },
        opciones: [
          { t: 'Sí, cierra eléctricamente', to: seis ? 'sl_condenar_600' : 'sl_elec_si_500', cls: 'yes' },
          { t: 'No cierra eléctricamente', to: seis ? 'sl_manual_600' : 'sl_elec_no_500', cls: 'no' },
          { t: 'No se puede asegurar el cierre', to: 'excepcion_cierre', cls: 'no' }
        ]
      },
      sl_elec_si_500: {
        sec: 's312',
        kicker: 'UT ' + serie + ' · Cierra eléctricamente',
        titulo: '2. Realiza la condena completa',
        pasos: [
          'Realiza la <strong>condena eléctrica</strong> (llave T superior interior o mando exterior).',
          'Acciona la <strong>condena mecánica de hojas</strong> bajo capota con el llavín de acceso (excluye del LZT).',
          'Coloca pegatinas de <strong>«Fuera de servicio»</strong> por ambas caras.',
          'Vuelve a cabina y comprueba el <button type="button" class="av2-ref-inline" data-act="ver-pupitre:piloto-puertas">piloto PUERTAS</button> (Lazo de Tracción).'
        ],
        anexos: ['anexo3'],
        opciones: [
          { t: 'Hay Lazo de Tracción', to: 'res_lazo_ok', cls: 'yes' },
          { t: 'Sigue sin Lazo de Tracción', to: 'res_sin_lazo', cls: 'no' }
        ]
      },
      sl_elec_no_500: {
        sec: 's312',
        kicker: 'UT ' + serie + ' · No cierra eléctricamente',
        titulo: '2. Condena eléctrica, cierre manual y fijación',
        pasos: [
          'Realiza la <strong>condena eléctrica</strong> <button type="button" class="av2-anexo-btn" data-act="anexo:anexo3">Anexo 3</button>.',
          '<strong>Cierra a mano</strong> la puerta y asegúrate de que <strong>no se abre al empujarla</strong>.',
          'Acciona la <strong>condena mecánica de hojas</strong> bajo capota (excluye del LZT).',
          'Coloca pegatinas de <strong>«Fuera de servicio»</strong> por ambas caras.',
          'Comprueba si la puerta da Lazo de Tracción.'
        ],
        opciones: [
          { t: 'Hay Lazo de Tracción', to: 'res_lazo_ok', cls: 'yes' },
          { t: 'Sigue sin Lazo de Tracción', to: 'res_sin_lazo', cls: 'no' },
          { t: 'No se puede asegurar el cierre', to: 'excepcion_cierre', cls: 'no' }
        ]
      },
      sl_manual_600: {
        sec: 's312',
        kicker: 'UT 600 · No cierra eléctricamente',
        titulo: '¿Se puede cerrar a mano?',
        texto: 'Intenta llevar las hojas a la posición cerrada.',
        opciones: [
          { t: 'Sí, se cierra a mano', to: 'sl_condenar_600', cls: 'yes' },
          { t: 'No, no cierra a mano', sub: 'Desbloquear, cerrar a mano y rearmar', to: 'sl_estab_600', cls: 'no' },
          { t: 'Imposible asegurar el cierre', to: 'excepcion_cierre', cls: 'no' }
        ]
      },
      sl_estab_600: {
        sec: 's312',
        kicker: 'UT 600 · Cierre manual',
        titulo: 'Desbloquea, cierra a mano y rearma',
        pasos: [
          'Acciona el mando de desbloqueo (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo1">Anexo 1</button>).',
          'Cierra la puerta <strong>a mano</strong>.',
          'Rearma el mando de desbloqueo (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo2">Anexo 2</button>).',
          'Comprueba si la puerta <strong>se mantiene cerrada</strong>.'
        ],
        opciones: [
          { t: 'Sí, se mantiene cerrada', to: 'sl_condenar_600', cls: 'yes' },
          { t: 'No, no se mantiene cerrada', sub: 'Desconectar interruptor bajo capota', to: 'sl_desc_600', cls: 'no' }
        ]
      },
      sl_desc_600: {
        sec: 's312',
        kicker: 'UT 600 · Desconexión eléctrica',
        titulo: 'Desconecta la puerta y ciérrala a mano',
        pasos: [
          'Desconecta la puerta mediante el interruptor bajo capota de <strong>I → 0</strong> (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo5">Anexo 5</button>).',
          'Acciona el mando de desbloqueo (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo1">Anexo 1</button>).',
          'Cierra a mano la puerta.',
          'Rearma el mando de desbloqueo (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo2">Anexo 2</button>).'
        ],
        alerta: { tipo: 'critica', titulo: 'Importante', texto: 'El interruptor bajo capota NO excluye la puerta del lazo. Debes condenarla en el siguiente paso.' },
        opciones: [
          { t: 'Cerrada · pasar a condenar', to: 'sl_condenar_600', cls: 'yes' },
          { t: 'No se puede asegurar el cierre', to: 'excepcion_cierre', cls: 'no' }
        ]
      },
      sl_condenar_600: {
        sec: 's312',
        kicker: 'UT 600 · Condena y comprobación',
        titulo: 'Condena la puerta y coloca pegatinas',
        pasos: [
          'Con la puerta <strong>cerrada</strong>, acciona la condena interior (trampilla inferior derecha) o exterior (hoja izquierda) con llave de UT (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo3">Anexo 3</button>).',
          'Comprueba que el pulsador luce en <strong>rojo fijo por ambas caras</strong>. Si falla tras varios intentos, desconecta el interruptor (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo5">Anexo 5</button>).',
          'Coloca pegatinas de <strong>«Fuera de servicio»</strong> por ambas caras.',
          'Comprueba si la puerta da <strong>Lazo de Tracción</strong> (<button type="button" class="av2-ref-inline" data-act="ver-pupitre:piloto-puertas">piloto PUERTAS</button> encendido).'
        ],
        opciones: [
          { t: 'Sí, hay Lazo de Tracción', to: 'res_lazo_ok', cls: 'yes' },
          { t: 'No, sigue sin Lazo de Tracción', to: 'res_sin_lazo', cls: 'no' }
        ]
      },
      res_lazo_ok: {
        sec: 's35',
        tipo: 'ok',
        kicker: 'Fin del procedimiento',
        titulo: 'Puerta condenada con Lazo establecido',
        pasos: [
          'Asegura que las pegatinas de «Fuera de servicio» están colocadas por ambas caras.',
          'Informa al <strong>PMC</strong> indicando coche, lado y número de puerta.',
          'El PMC valorará la retirada según los criterios vigentes de retirada a talleres.'
        ],
        extra: 'retirada_puertas'
      },
      res_sin_lazo: {
        sec: 's312',
        tipo: 'critica',
        kicker: 'Lazo abierto tras condena',
        titulo: 'Evacuar la UT y retirar con by-pass de Tracción',
        alerta: { tipo: 'critica', titulo: 'Sin lazo de tracción', texto: 'Informa previamente al PMC. Evacua la UT antes de retirarla usando el By-Pass de Tracción según el procedimiento vigente.' },
        pasos: [
          'Comunica la situación al <strong>PMC</strong>.',
          'Evacua a los viajeros antes de retirar la UT.',
          'Retira la unidad aplicando el By-Pass de Tracción conforme al procedimiento vigente.'
        ]
      },
      excepcion_cierre: {
        sec: 's3',
        tipo: 'critica',
        kicker: 'Excepción de seguridad',
        titulo: 'Evacuar la UT · Precaución por golpe en andén',
        alerta: { tipo: 'critica', titulo: 'Cierre no asegurado', texto: 'Si no se puede asegurar el cierre de una puerta, se debe evacuar la UT. La puerta puede golpear en los andenes.' },
        pasos: [
          'Comunica de inmediato al <strong>PMC</strong>.',
          'Entra en la estación a <strong>máximo 10 km/h</strong>.',
          'Presta atención permanente a través de los espejos retrovisores.',
          'Evacua la UT.'
        ]
      },
      desbloqueada: {
        sec: 's32',
        kicker: 'Puerta desbloqueada',
        titulo: '¿Está la UT parada o en marcha?',
        texto: 'Suena el zumbador de intrusión y no hay lazo de tracción.',
        opciones: [
          { t: 'UT parada', to: 'desb_parada' },
          { t: 'UT en marcha', sub: 'Detener de inmediato', to: 'desb_marcha', cls: 'no' }
        ]
      },
      desb_parada: {
        sec: 's321',
        kicker: 'UT parada',
        titulo: 'Rearma el mando de desbloqueo',
        alerta: { tipo: 'critica', titulo: 'Prohibido By-Pass sin rearmar', texto: 'No uses el By-Pass de Tracción para salir de una estación con puerta desbloqueada sin haber acudido a rearmarla.' },
        pasos: [
          seis
            ? 'Rearma el mando de desbloqueo <strong>desde el mismo lado</strong> donde se accionó (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo2">Anexo 2</button>).'
            : 'Rearma el mando de desbloqueo <strong>desde el interior</strong> (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo2">Anexo 2</button>).',
          'Comprueba que el <button type="button" class="av2-ref-inline" data-act="ver-pupitre:piloto-puertas">piloto PUERTAS</button> se enciende y desaparece el aviso de lazo abierto.'
        ],
        opciones: [
          { t: 'Lazo restablecido', to: 'res_lazo_desb_ok', cls: 'yes' },
          { t: 'No se puede normalizar el desbloqueo', to: 'res_sin_lazo', cls: 'no' }
        ]
      },
      desb_marcha: {
        sec: 's322',
        kicker: 'UT en marcha',
        titulo: 'Detén la UT de inmediato',
        alerta: { tipo: 'critica', titulo: 'Parada inmediata', texto: 'Por principio no se puede usar el By-Pass de Tracción con una puerta desbloqueada.' },
        pasos: [
          'Detén la UT de inmediato y actúa como en <strong>UT parada</strong> (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo2">Anexo 2</button>).',
          'Solo si fuera <strong>absolutamente imposible rearmarla</strong> (aglomeración, etc.): comunica al PMC. Con su autorización para llegar a la siguiente estación, avisa por megafonía y circula a <strong>máx. 10 km/h</strong> con el <strong>espejo retrovisor abierto</strong>.',
          'Al llegar a la siguiente estación, rearma la puerta y comprueba el lazo.'
        ],
        opciones: [
          { t: 'Ya detenida · ir a rearmar', to: 'desb_parada' }
        ]
      },
      res_lazo_desb_ok: {
        sec: 's321',
        tipo: 'ok',
        kicker: 'Normalizado',
        titulo: 'Desbloqueo rearmado y lazo cerrado',
        pasos: [
          'Confirma que el <button type="button" class="av2-ref-inline" data-act="ver-pupitre:piloto-puertas">piloto PUERTAS</button> luce fijo.',
          seis
            ? 'Confirma que en COSMOS ya no figura «S: Lazo de tracción abierto».'
            : 'Confirma que en el TIM ya no figura «A: Lazo Tracción».',
          'Informa al PMC del incidente.'
        ]
      },
      desconectada: {
        sec: 's33',
        kicker: seis ? 'No comunica' : 'Puerta desconectada',
        titulo: 'Comprueba cierre físico y lazo',
        texto: seis
          ? 'En COSMOS aparece rectángulo con interrogación (<span class="av2-swatch q">?</span>). Aunque los comandos van por cableado directo, <strong>se condena siempre</strong> por uniformidad con UT 500/550.'
          : 'No hay información de estado desde cabina. <strong>Se condena siempre</strong> la puerta afectada.',
        opciones: [
          { t: 'Puerta cerrada Y hay lazo', to: 'desc_caso_a', cls: 'yes' },
          { t: 'Puerta abierta y/o NO hay lazo', to: 'desc_caso_b', cls: 'no' }
        ]
      },
      desc_caso_a: {
        sec: 's33',
        kicker: 'Caso A',
        titulo: 'Condena directamente la puerta',
        pasos: [
          'Realiza la condena según <button type="button" class="av2-anexo-btn" data-act="anexo:anexo3">Anexo 3</button>.',
          'Coloca pegatinas de <strong>«Fuera de servicio»</strong> por ambas caras, junto al pulsador.',
          'Comprueba el Lazo de Tracción.'
        ],
        opciones: [
          { t: 'Hay Lazo de Tracción', to: 'res_lazo_ok', cls: 'yes' },
          { t: 'Sigue sin Lazo de Tracción', to: 'res_sin_lazo', cls: 'no' }
        ]
      },
      desc_caso_b: {
        sec: 's33',
        kicker: 'Caso B',
        titulo: 'Cierra a mano y condena la puerta',
        pasos: [
          'Cierra la puerta <strong>manualmente</strong>.',
          'Realiza la condena según <button type="button" class="av2-anexo-btn" data-act="anexo:anexo3">Anexo 3</button>.',
          'Coloca pegatinas de <strong>«Fuera de servicio»</strong> por ambas caras, junto al pulsador.',
          'Comprueba el Lazo de Tracción.'
        ],
        opciones: [
          { t: 'Hay Lazo de Tracción', to: 'res_lazo_ok', cls: 'yes' },
          { t: 'Sigue sin Lazo de Tracción', to: 'res_sin_lazo', cls: 'no' },
          { t: 'No se puede asegurar el cierre', to: 'excepcion_cierre', cls: 'no' }
        ]
      },
      desencajada: {
        sec: 's34',
        tipo: 'critica',
        kicker: 'Puerta desencajada',
        titulo: 'Detener, sujetar con bridas y evacuar',
        alerta: { tipo: 'critica', titulo: 'Parada y retirada obligatoria', texto: 'Si la UT está en marcha, deténla de inmediato. Se evacuará la unidad en la siguiente estación para retirarla.' },
        pasos: seis ? [
          'Cierra la puerta manualmente lo máximo posible.',
          'Sujeta las horquillas con las <strong>2 bridas</strong> del armario izquierdo bajo pupitre (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo6">Anexo 6</button>).',
          'Desconecta eléctricamente la puerta (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo5">Anexo 5</button>) para que actúe el trinquete.',
          'Coloca pegatinas de <strong>«Fuera de servicio»</strong>.',
          'Comunica al PMC. Con su autorización para By-Pass de Tracción, avisa por megafonía y circula a <strong>máx. 10 km/h</strong> con el <strong>espejo retrovisor abierto</strong>.',
          'En la siguiente estación, evacua la UT para retirarla.'
        ] : [
          'Cierra la puerta manualmente lo máximo posible.',
          'Sujeta la puerta con las <strong>2 piezas y 3 bridas</strong> del armario izquierdo bajo pupitre (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo4">Anexo 4</button>).',
          'Coloca pegatinas de <strong>«Fuera de servicio»</strong>.',
          'Comunica al PMC. Con su autorización para By-Pass de Tracción, avisa por megafonía y circula a <strong>máx. 10 km/h</strong> con el <strong>espejo retrovisor abierto</strong>.',
          'En la siguiente estación, evacua la UT para retirarla.'
        ]
      },
      rearme_inicio: {
        sec: 's3',
        kicker: 'Rearme de puerta',
        titulo: '¿Qué mando necesitas rearmar?',
        texto: 'El desbloqueo y la condena tienen reglas y ubicaciones distintas.',
        opciones: [
          { t: 'Una puerta condenada', sub: 'Requiere autorización del PMC si ya estaba condenada', to: 'rearme_condena' },
          { t: 'Un mando de desbloqueo', sub: seis ? 'Desde el mismo lado donde se desbloqueó' : 'Solo desde el interior', to: 'desb_parada' }
        ]
      },
      rearme_condena: {
        sec: seis ? 'anexo4' : 's3',
        kicker: 'Rearme de condena',
        titulo: '¿Estaba la puerta previamente condenada?',
        alerta: { tipo: 'pmc', titulo: 'Regla general', texto: 'Si te encuentras una puerta previamente condenada durante el servicio, NO la rearmes sin autorización del PMC.' },
        opciones: [
          { t: 'Sí, o tengo duda → Consultar autorización', to: 'rearme_condena_pasos' },
          { t: 'No, ha sido un error propio al condenar', to: 'rearme_condena_pasos' }
        ]
      },
      rearme_condena_pasos: {
        sec: seis ? 'anexo4' : 'anexo3',
        tipo: seis ? 'ok' : 'info',
        kicker: seis ? 'Anexo 4 · UT 600' : 'Detalle pendiente · UT ' + serie,
        titulo: seis ? 'Rearme desde interior o exterior' : 'Detalle mecánico pendiente',
        pasos: seis ? [
          'Confirma que cuentas con autorización del PMC si estaba condenada previamente.',
          'Rearma el mando con llave de UT desde <strong>interior</strong> (trampilla inferior derecha) <strong>o exterior</strong> (hoja izquierda), con independencia del lado donde se condenó.',
          'Comprueba el estado de la puerta y del lazo antes de continuar.'
        ] : [
          'Consta el rearme del mando de desbloqueo (Anexo 2) y la advertencia de autorización del PMC para puertas condenadas.',
          'El rearme completo del conjunto mecánico bajo capota <strong>no está detallado</strong> en este prototipo. Consulta al PMC o la documentación vigente.'
        ],
        anexos: seis ? ['anexo4'] : ['anexo3']
      },
      sin_comprobar: {
        sec: 's3',
        tipo: 'info',
        kicker: 'Consulta en pausa',
        titulo: 'No decidas con datos incompletos',
        pasos: [
          'Comprueba el <button type="button" class="av2-ref-inline" data-act="ver-pupitre:piloto-puertas">piloto PUERTAS</button> en cabina y el estado físico real de la puerta.',
          'Si no puedes acceder entre estaciones, avisa por megafonía y avanza a velocidad reducida hasta la siguiente estación.',
          'Informa al PMC si los datos de cabina y el estado real se contradicen.'
        ]
      }
    };
  }

  // Documentos del apartado "Documentos" (el campo `fuente` es solo interno y no se renderiza en pantalla)
  const DOCUMENTOS = [
    {
      etiqueta: 'Retirada',
      fuente: '08-MM-PR-136 · Mixta: v13 (04/09/2025) pp. 1–5 y v12 (19/10/2023) pp. 6–8',
      titulo: 'Criterios para la retirada de UTs a talleres',
      meta: '40 supuestos · 4 notas',
      desc: 'Tabla comparativa para UT 5XX (4 coches), UT 500 (5 coches) y UT 600. Clasificación RI, RFT y RFJ con filtros rápidos.',
      estado: 'Indexado',
      accion: 'retirada',
      btn: 'Abrir tabla comparativa'
    },
    {
      etiqueta: 'UT 500 / 550',
      fuente: '98-MM-PR-083 · v12 · 19/10/2023 · 31 pp.',
      titulo: 'Anomalías en puertas de viajeros · UT 500 / 550',
      meta: 'Apartados 1–3.5 y Anexos 1–5 (TIM)',
      desc: 'Procedimiento completo con diagrama de actuación, condena eléctrica/mecánica, sujeción desencajada y los 12 avisos TIM de cada serie.',
      estado: 'Indexado',
      accion: 'clasica:500',
      btn: 'Abrir procedimiento UT 500',
      extraBtn: { act: 'clasica:550', t: 'UT 550' }
    },
    {
      etiqueta: 'UT 600',
      fuente: '13-MM-PR-121 · v5 · 19/10/2023 · 35 pp.',
      titulo: 'Anomalías en puertas de viajeros · UT 600',
      meta: 'Apartados 1–3.5 y Anexos 1–7 (COSMOS)',
      desc: 'Procedimiento completo con diagrama de actuación, desconexión eléctrica, rearme de condena, sujeción desencajada y 20 códigos COSMOS.',
      estado: 'Indexado',
      accion: 'clasica:600',
      btn: 'Abrir procedimiento UT 600'
    },
    {
      etiqueta: 'En preparación',
      fuente: '96-OS-PR-136 y resto de carpeta local',
      titulo: 'Otros procedimientos técnicos',
      meta: 'Sin adaptar en este prototipo',
      desc: 'By-Pass de tracción y urgencia, tracción-freno, neumáticos, balonas, FLG, SICAS, COSMOS degradado y TCUs.',
      estado: 'Pendiente',
      pendiente: true
    }
  ];

  // Anexos de la vista Guiada: parten del mismo contenido base que Clásica, pero son
  // independientes para poder adaptarlos y mejorarlos sin alterar el reflejo fiel del manual original.
  const ANEXOS_500_GUIADA = Object.fromEntries(Object.entries(ANEXOS_500).map(([k, v]) => [k, { ...v }]));
  const ANEXOS_600_GUIADA = Object.fromEntries(Object.entries(ANEXOS_600).map(([k, v]) => [k, { ...v }]));

  window.AV2_DATOS = {
    TIM_500,
    TIM_550,
    COSMOS_600,
    ANEXOS_500,
    ANEXOS_600,
    ANEXOS_500_GUIADA,
    ANEXOS_600_GUIADA,
    FLOW_500,
    FLOW_600,
    guiada,
    DOCUMENTOS
  };
})();
