/* Averías · Datos verificados contra 98-MM-PR-083 v12 (19/10/2023) y 13-MM-PR-121 v5 (19/10/2023) */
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

  // Pasos del Modo Guiado (tono directo y accionable)
  function guiada(serie) {
    const seis = serie === '600';
    return {
      inicio: {
        sec: '4-1',
        kicker: 'Puertas · UT ' + serie,
        titulo: '¿Qué ves en cabina o en la puerta?',
        texto: 'Elige el síntoma que coincide con la situación actual.',
        sintomas: true
      },
      ninguna_abre: {
        sec: '4-1',
        kicker: 'No abre ninguna puerta',
        titulo: '¿Afecta a todo un lado de la UT o a un solo coche?',
        opciones: [
          { t: 'No abre ninguna puerta de un lado de la UT', to: seis ? 'ninguna_lado_600' : 'ninguna_lado_500', cls: 'no' },
          { t: 'No abre ninguna puerta de un coche', to: 'ninguna_coche' }
        ]
      },
      ninguna_lado_500: {
        sec: '4-1-1',
        kicker: 'Un lado completo · UT ' + serie,
        titulo: '¿Hay averías en IRIS?',
        texto: 'Comprueba si en el IRIS aparece SICAS en emergencia o antibloqueo.',
        opciones: [
          { t: 'Sin averías en IRIS', to: 'ninguna_lado_sin_iris' },
          { t: 'Con averías en IRIS (SICAS en emergencia o antibloqueo)', to: 'ninguna_lado_con_iris', cls: 'no' }
        ]
      },
      ninguna_lado_sin_iris: {
        sec: '4-1-1',
        tipo: 'critica',
        kicker: 'Un lado completo · Sin averías en IRIS',
        titulo: 'Comprobaciones previas antes de retirar',
        pasos: [
          'Pon el inversor en <strong>0</strong> y pasa a <strong>manual</strong>.',
          'Da <strong>dos vueltas completas</strong> al selector de puertas.',
          'Comprueba el <button type="button" class="av2-ref-inline" data-act="ver-pieza:selector-emergencia">selector EM</button> en normal y que el botón de puertas de emergencia <strong>no esté introducido y luciendo</strong>.',
          'Pasa <strong>ATP a modo especial</strong> (con autorización del PMC).',
          'Realiza <strong>Reset UT</strong>.'
        ],
        alerta: { tipo: 'critica', titulo: 'Si no se soluciona', texto: 'Evacuar pasaje y retirar UT.' }
      },
      ninguna_lado_con_iris: {
        sec: '4-1-1',
        tipo: 'critica',
        kicker: 'Un lado completo · Con averías en IRIS',
        titulo: 'Antibloqueo o SICAS en emergencia',
        pasos: [
          '<strong>Con antibloqueo de cabina habilitada:</strong> resetea el térmico <button type="button" class="av2-ref-inline" data-act="ver-bt:1-Q109:M">1Q109 (antibloqueo)</button>.',
          '<strong>SICAS en emergencia:</strong> realiza <strong>Reset UT</strong>. Si no se soluciona, consulta el apartado de SICAS (pendiente de incorporar).'
        ],
        alerta: { tipo: 'critica', titulo: 'Si no se soluciona', texto: 'Evacuar pasaje y retirar UT.' }
      },
      ninguna_lado_600: {
        sec: '4-1',
        tipo: 'critica',
        kicker: 'Un lado completo · UT 600',
        titulo: 'Comprobaciones previas antes de retirar',
        pasos: [
          'Pon el inversor en <strong>0</strong> y pasa a <strong>manual</strong>.',
          'Comprueba <strong>antibloqueos en COSMOS</strong>.',
          'Si los térmicos de puertas de la semiunidad habilitada están caídos: <strong>rearma</strong> <button type="button" class="av2-ref-inline" data-act="ver-bt:50Q01,51Q01,51Q02,51Q03:M:solo">coche M (50Q01, 51Q01–51Q03)</button> y <button type="button" class="av2-ref-inline" data-act="ver-bt:51Q01,51Q02,51Q03:N:solo">coche N (51Q01–51Q03)</button>.',
          'Pasa <strong>ATP a modo especial</strong> (con autorización del PMC).',
          'Realiza reset de térmicos <button type="button" class="av2-ref-inline" data-act="ver-bt:46Q01,46Q02,46Q03:M:solo">ATO/ATP, antena BTP y CTIU</button>.',
          'Realiza <strong>Reset UT</strong>.'
        ],
        alerta: { tipo: 'critica', titulo: 'Si no se soluciona', texto: 'Evacuar pasaje y retirar UT.' }
      },
      ninguna_coche: {
        sec: seis ? '4-1' : '4-1-2',
        kicker: 'Un coche completo · UT ' + serie,
        titulo: 'Comprueba los térmicos del coche afectado',
        pasos: seis ? [
          'Comprueba los <button type="button" class="av2-ref-inline" data-act="ver-bt:51Q01,51Q02,51Q03:M">térmicos de puertas</button> del coche afectado.'
        ] : [
          serie === '500'
            ? 'Comprueba el térmico del coche afectado: <button type="button" class="av2-ref-inline" data-act="ver-bt:1-Q102:M:solo">1Q102 (coche M)</button>, <button type="button" class="av2-ref-inline" data-act="ver-bt:1-Q202:N:solo">1Q202 (coche N)</button> o <button type="button" class="av2-ref-inline" data-act="ver-bt:1-Q302:R:solo">1Q302 (coche R, 5 c.)</button>.'
            : 'Comprueba el térmico del coche afectado: <button type="button" class="av2-ref-inline" data-act="ver-bt:1-Q102:M:solo">1Q102 (coche M)</button> o <button type="button" class="av2-ref-inline" data-act="ver-bt:1-Q202:N:solo">1Q202 (coche N)</button>.',
          'Comprueba en <strong>IRIS</strong> si hay <strong>SICAS emergencia</strong> en el coche afectado.'
        ],
        alerta: { tipo: 'pmc', titulo: 'Aviso PMC', texto: 'Comunica la incidencia y el coche afectado al PMC.' }
      },
      averia_lazo: {
        sec: '4-3',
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
        sec: '4-2',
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
        sec: '4-2',
        tipo: 'ok',
        kicker: 'Actuación',
        titulo: 'No condenes la puerta',
        pasos: seis ? [
          'Informa al <strong>PMC</strong> de la incidencia.',
          'Espera a que el PMC te indique cuándo hacer el <strong>reset</strong> de la puerta afectada.',
          'Haz el reset con el <button type="button" class="av2-ref-inline" data-act="ver-bt:51Q01,51Q02,51Q03:M">térmico de puertas</button> en Armario BT (51Q01–51Q03) o con el interruptor bajo capota (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo5">Anexo 5</button>).',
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
        sec: '4-2',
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
        sec: '4-3',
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
        sec: '4-7',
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
        sec: '4-3',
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
        sec: '4-3',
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
        sec: '4-3',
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
        sec: '4-3',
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
        sec: '4-7',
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
        sec: '4-3',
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
        sec: '4-3',
        tipo: 'critica',
        kicker: 'Lazo abierto tras condena',
        titulo: 'Evacuar la UT y retirar con by-pass de Tracción',
        alerta: { tipo: 'critica', titulo: 'Sin lazo de tracción', texto: 'Informa previamente al PMC. Evacua la UT antes de retirarla usando el By-Pass de Tracción según el procedimiento vigente.' },
        pasos: [
          'Comunica la situación al <strong>PMC</strong>.',
          'Evacua a los viajeros antes de retirar la UT.',
          'Retira la unidad aplicando el <button type="button" class="av2-ref-inline" data-act="ver-pupitre:bypass-traccion">By-Pass de Tracción</button> conforme al procedimiento vigente.'
        ]
      },
      excepcion_cierre: {
        sec: null,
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
        sec: '4-4',
        kicker: 'Puerta desbloqueada',
        titulo: '¿Está la UT parada o en marcha?',
        texto: 'Suena el zumbador de intrusión y no hay lazo de tracción.',
        opciones: [
          { t: 'UT parada', to: 'desb_parada' },
          { t: 'UT en marcha', sub: 'Detener de inmediato', to: 'desb_marcha', cls: 'no' }
        ]
      },
      desb_parada: {
        sec: '4-4',
        kicker: 'UT parada',
        titulo: 'Rearma el mando de desbloqueo',
        alerta: { tipo: 'critica', titulo: 'Prohibido By-Pass sin rearmar', texto: 'No uses el <button type="button" class="av2-ref-inline" data-act="ver-pupitre:bypass-traccion">By-Pass de Tracción</button> para salir de una estación con puerta desbloqueada sin haber acudido a rearmarla.' },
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
        sec: '4-4',
        kicker: 'UT en marcha',
        titulo: 'Detén la UT de inmediato',
        alerta: { tipo: 'critica', titulo: 'Parada inmediata', texto: 'Por principio no se puede usar el <button type="button" class="av2-ref-inline" data-act="ver-pupitre:bypass-traccion">By-Pass de Tracción</button> con una puerta desbloqueada.' },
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
        sec: '4-4',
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
        sec: '4-5',
        kicker: seis ? 'No comunica' : 'Puerta desconectada',
        titulo: seis ? 'Intenta reset primero; si persiste, condena' : 'Comprueba cierre físico y lazo',
        texto: seis
          ? 'En COSMOS aparece rectángulo con interrogación (<span class="av2-swatch q">?</span>). Primero intenta <strong>reset del térmico de puertas o tarjeta de puerta</strong>. Si sigue sin comunicar, comprueba cierre y lazo para condenarla.<div class="av2-proto-note">Nota: el procedimiento específico de 2023 indica condenar directamente por uniformidad con UT 500/550; criterio pendiente de confirmación.</div>'
          : 'No hay información de estado desde cabina. <strong>Se condena siempre</strong> la puerta afectada.',
        pasos: seis ? [
          'Si indica <em>«Tras 3 segundos de espera, puerta no abre»</em>, no actúes si no cambia a <em>no comunica</em>.',
          'Si indica <em>«no comunica»</em>, realiza primero <strong>reset del <button type="button" class="av2-ref-inline" data-act="ver-bt:51Q01,51Q02,51Q03:M">térmico de puertas</button> o tarjeta de puerta</strong>.',
          'Si la avería persiste, comprueba cierre físico y lazo para condenar la puerta.'
        ] : undefined,
        opciones: [
          { t: 'Puerta cerrada Y hay lazo', sub: seis ? 'Si persiste tras reset' : '', to: 'desc_caso_a', cls: 'yes' },
          { t: 'Puerta abierta y/o NO hay lazo', sub: seis ? 'Si persiste tras reset' : '', to: 'desc_caso_b', cls: 'no' }
        ]
      },
      desc_caso_a: {
        sec: '4-5',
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
        sec: '4-5',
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
        sec: null,
        tipo: 'critica',
        kicker: 'Puerta desencajada',
        titulo: 'Detener, sujetar con bridas y evacuar',
        alerta: { tipo: 'critica', titulo: 'Parada y retirada obligatoria', texto: 'Si la UT está en marcha, deténla de inmediato. Se evacuará la unidad en la siguiente estación para retirarla.' },
        pasos: seis ? [
          'Cierra la puerta manualmente lo máximo posible.',
          'Sujeta las horquillas con las <strong>2 bridas</strong> del armario izquierdo bajo pupitre (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo6">Anexo 6</button>).',
          'Desconecta eléctricamente la puerta (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo5">Anexo 5</button>) para que actúe el trinquete.',
          'Coloca pegatinas de <strong>«Fuera de servicio»</strong>.',
          'Comunica al PMC. Con su autorización para <button type="button" class="av2-ref-inline" data-act="ver-pupitre:bypass-traccion">By-Pass de Tracción</button>, avisa por megafonía y circula a <strong>máx. 10 km/h</strong> con el <strong>espejo retrovisor abierto</strong>.',
          'En la siguiente estación, evacua la UT para retirarla.'
        ] : [
          'Cierra la puerta manualmente lo máximo posible.',
          'Sujeta la puerta con las <strong>2 piezas y 3 bridas</strong> del armario izquierdo bajo pupitre (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo4">Anexo 4</button>).',
          'Coloca pegatinas de <strong>«Fuera de servicio»</strong>.',
          'Comunica al PMC. Con su autorización para <button type="button" class="av2-ref-inline" data-act="ver-pupitre:bypass-traccion">By-Pass de Tracción</button>, avisa por megafonía y circula a <strong>máx. 10 km/h</strong> con el <strong>espejo retrovisor abierto</strong>.',
          'En la siguiente estación, evacua la UT para retirarla.'
        ]
      },
      rearme_inicio: {
        sec: null,
        kicker: 'Rearme de puerta',
        titulo: '¿Qué mando necesitas rearmar?',
        texto: 'El desbloqueo y la condena tienen reglas y ubicaciones distintas.',
        opciones: [
          { t: 'Una puerta condenada', sub: 'Requiere autorización del PMC si ya estaba condenada', to: 'rearme_condena' },
          { t: 'Un mando de desbloqueo', sub: seis ? 'Desde el mismo lado donde se desbloqueó' : 'Solo desde el interior', to: 'desb_parada' }
        ]
      },
      rearme_condena: {
        sec: null,
        kicker: 'Rearme de condena',
        titulo: '¿Estaba la puerta previamente condenada?',
        alerta: { tipo: 'pmc', titulo: 'Regla general', texto: 'Si te encuentras una puerta previamente condenada durante el servicio, NO la rearmes sin autorización del PMC.' },
        opciones: [
          { t: 'Sí, o tengo duda → Consultar autorización', to: 'rearme_condena_pasos' },
          { t: 'No, ha sido un error propio al condenar', to: 'rearme_condena_pasos' }
        ]
      },
      rearme_condena_pasos: {
        sec: null,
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
        sec: null,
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
      etiqueta: 'UT 500-550 / UT 600',
      fuente: '16-FR-MN-001 · v3 · 2016',
      titulo: 'Manual de actuación ante averías',
      meta: 'Índice completo por series · Capítulo 4 (Puertas) disponible',
      desc: 'Representación estructurada del manual dividido en dos bloques (UT 500-550 y UT 600), conservando su índice original de capítulos. Actualmente incorporada la sección 4. Puertas.',
      estado: 'Puertas (4.1–4.7)',
      accion: 'manual:500',
      btn: 'Abrir UT 500-550',
      extraBtn: { act: 'manual:600', t: 'UT 600' }
    },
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
      etiqueta: 'TIM / COSMOS',
      fuente: '98-MM-PR-083 v12 y 13-MM-PR-121 v5 (ampliable a otros capítulos)',
      titulo: 'Códigos de averías (TIM / COSMOS)',
      meta: 'UT 500 · UT 550 · UT 600 · Temática Puertas disponible',
      desc: 'Buscador filtrable de mensajes y códigos de cabina por serie y temática. Actualmente incorporados los códigos de Puertas (12 TIM en 500/550 y 20 COSMOS en 600).',
      estado: 'Puertas',
      accion: 'codigos',
      btn: 'Abrir buscador de códigos'
    }
  ];

  // Representación literal estructurada del Manual de actuación ante averías (16-FR-MN-001, v3 / 2016).
  // Solo se incorpora por ahora el capítulo 4 (Puertas); el resto de capítulos aparecen en el índice como pendientes.
  const MANUAL_AVERIAS = {
    '500': {
      titulo: 'UT 500-550',
      indice: [
        { t: '1. UT no arranca (arranque exterior)', nivel: 0, pendiente: true },
        { t: '2. UT parada o no tracciona', nivel: 0, pendiente: true },
        { t: '2.1 Con lazo de tracción', nivel: 1, pendiente: true },
        { t: '2.1.1 Avería de pantógrafo, disyuntor, convertidor', nivel: 2, pendiente: true },
        { t: '2.1.1.1 Sin tensión (avería pantógrafo)', nivel: 3, pendiente: true },
        { t: '2.1.1.2 Con tensión y disyuntores caídos', nivel: 3, pendiente: true },
        { t: '2.1.1.3 Con tensión y convertidores caídos', nivel: 3, pendiente: true },
        { t: '2.1.2 Sin averías en iris', nivel: 2, pendiente: true },
        { t: '2.2 Lazo tracción abierto', nivel: 1, pendiente: true },
        { t: '2.2.1 Freno estacionamiento', nivel: 2, pendiente: true },
        { t: '2.2.1.1 Con pilotos de freno de mano y puertas apagados', nivel: 3, pendiente: true },
        { t: '2.2.2 Puertas', nivel: 2, pendiente: true },
        { t: '2.2.2.1 Con piloto de puertas apagado y freno de manos encendido', nivel: 3, pendiente: true },
        { t: '2.2.3 SICAS en emergencia', nivel: 2, pendiente: true },
        { t: '2.3 Lazo urgencia abierto', nivel: 1, pendiente: true },
        { t: '2.3.1 Seta emergencia', nivel: 2, pendiente: true },
        { t: '2.3.2 Hombre muerto', nivel: 2, pendiente: true },
        { t: '2.3.3 Presión baja TDP', nivel: 2, pendiente: true },
        { t: '2.3.4 Avería manipulador', nivel: 2, pendiente: true },
        { t: '2.3.5 Tirador alarma', nivel: 2, pendiente: true },
        { t: '2.3.6 FLG', nivel: 2, pendiente: true },
        { t: '2.3.7 ATP/ATO', nivel: 2, pendiente: true },
        { t: '3. Freno', nivel: 0, pendiente: true },
        { t: '3.1 Freno neumático', nivel: 1, pendiente: true },
        { t: '3.1.1 Presión bogies', nivel: 2, pendiente: true },
        { t: '3.1.2 Estacionamiento', nivel: 2, pendiente: true },
        { t: '3.2 Freno eléctrico', nivel: 1, pendiente: true },
        { id: '4', t: '4. Puertas', nivel: 0 },
        { id: '4-1', t: '4.1 No abre ninguna puerta', nivel: 1 },
        { id: '4-1-1', t: '4.1.1 No abre ninguna puerta de un lado de la UT', nivel: 2 },
        { id: '4-1-2', t: '4.1.2 No abre ninguna puerta de un coche', nivel: 2 },
        { id: '4-2', t: '4.2 Puerta no abre', nivel: 1 },
        { id: '4-3', t: '4.3 No cierra', nivel: 1 },
        { id: '4-4', t: '4.4 Puerta desbloqueada', nivel: 1 },
        { id: '4-5', t: '4.5 Puerta desconectada', nivel: 1 },
        { id: '4-6', t: '4.6 Desbloqueo de puertas', nivel: 1 },
        { id: '4-7', t: '4.7 Condena puertas', nivel: 1 },
        { t: '5. Sicas', nivel: 0, pendiente: true },
        { t: '5.1 Sicas en modo B', nivel: 1, pendiente: true },
        { t: '5.2 Sicas desconectado o emergencia', nivel: 1, pendiente: true },
        { t: '6. TDP', nivel: 0, pendiente: true },
        { t: '7. ATP (error leve, pérdida de códigos, error fatal)', nivel: 0, pendiente: true },
        { t: '8. ATO', nivel: 0, pendiente: true },
        { t: '9. IRIS', nivel: 0, pendiente: true },
        { t: '10. Fugas', nivel: 0, pendiente: true },
        { t: '10.1 Fuga entre semiunidades', nivel: 1, pendiente: true },
        { t: '10.2 Fuga coche M', nivel: 1, pendiente: true },
        { t: '10.3 Fuga coche N', nivel: 1, pendiente: true },
        { t: '10.4 Fuga coche R', nivel: 1, pendiente: true },
        { t: '10.5 Fuga en los dos coches N', nivel: 1, pendiente: true },
        { t: '10.6 Fuga en coches M y N de distinta semiunidad (acoplando por M sin fuga)', nivel: 1, pendiente: true },
        { t: '10.7 Fuga en coches N y R', nivel: 1, pendiente: true },
        { t: '10.8 Fuga en zapata limpieza (UT 550)', nivel: 1, pendiente: true },
        { t: '11. Remolcado', nivel: 0, pendiente: true },
        { t: '11.1 Remolcado sin cable', nivel: 1, pendiente: true },
        { t: '11.2 Remolcado con cable', nivel: 1, pendiente: true },
        { t: '11.3 Remolcado con dos UT', nivel: 1, pendiente: true },
        { t: 'Térmicos', nivel: 0, pendiente: true },
        { t: 'En caso de no poder rearmar el magnetotérmico', nivel: 0, pendiente: true }
      ],
      secciones: [
        {
          id: '4-1',
          titulo: '4.1 No abre ninguna puerta.',
          nivel: 2,
          html: ''
        },
        {
          id: '4-1-1',
          titulo: '4.1.1 No abre ninguna puerta de un lado de la UT.',
          nivel: 3,
          html: `
            <div class="av2-case-grid">
              <div class="av2-case-box">
                <strong>Sin averías en IRIS</strong>
                <ul class="av2-list">
                  <li>Poner inversor en 0, pasar a manual.</li>
                  <li>Dar dos vueltas completas al selector puertas.</li>
                  <li>Comprobar selector EM en normal y botón puertas emergencia no esté introducido y luciendo.</li>
                  <li>Pasar ATP a modo especial (autorización PMC).</li>
                  <li>Reset UT.</li>
                </ul>
              </div>
              <div class="av2-case-box">
                <strong>Con averías en IRIS: SICAS en emergencia o antibloqueo</strong>
                <ul class="av2-list">
                  <li><strong>Con antibloqueo de cabina habilitada:</strong>
                    <ul class="av2-manual-sublist"><li>Resetear térmico 1Q109 (antibloqueo).</li></ul>
                  </li>
                  <li><strong>SICAS en emergencia:</strong>
                    <ul class="av2-manual-sublist">
                      <li>Reset UT.</li>
                      <li>Si no se soluciona ir a SICAS (capítulo 5, pendiente).</li>
                    </ul>
                  </li>
                </ul>
              </div>
            </div>
            <div class="av2-alert critica"><strong>Actuación final</strong>Evacuar pasaje y retirar UT.</div>`
        },
        {
          id: '4-1-2',
          titulo: '4.1.2 No abre ninguna puerta de un coche.',
          nivel: 3,
          html: `
            <ul class="av2-list">
              <li>Comprobar térmicos 1Q102 en coche M y 1Q202 en coche N.</li>
              <li>Comprobar en IRIS SICAS emergencia de coche afectado.</li>
            </ul>`
        },
        {
          id: '4-2',
          titulo: '4.2 Puerta no abre',
          nivel: 2,
          html: `
            <ul class="av2-list">
              <li>Probar pulsador puerta.</li>
              <li>Resetear térmico o tarjeta de puerta.</li>
              <li>Si no funciona condenar puerta. <button type="button" class="av2-anexo-btn" data-act="mjump:4-7">4.7 Condena puertas</button></li>
            </ul>`
        },
        {
          id: '4-3',
          titulo: '4.3 Puerta no cierra',
          nivel: 2,
          html: `
            <ul class="av2-list">
              <li>Dejar puertas habilitadas lado andén.</li>
              <li>Coger manipulador y teléfono móvil y acudir a la puerta afectada.</li>
              <li>Resetear térmico “control de puertas” (se cerrarán las puertas).</li>
              <li>Desbloquear y rearmar desbloqueo de puerta.</li>
              <li><strong>Si no cierra:</strong>
                <ul class="av2-manual-sublist">
                  <li>condena lateral.</li>
                  <li>cerrar a mano.</li>
                  <li>condena bajo capota.</li>
                  <li>pegatinas fuera de servicio.</li>
                </ul>
              </li>
              <li><strong>Comprobar lazo:</strong>
                <ul class="av2-manual-sublist">
                  <li>Si lazo continuar servicio.</li>
                  <li>Si no lazo evacuar y retirar.</li>
                </ul>
              </li>
            </ul>`
        },
        {
          id: '4-4',
          titulo: '4.4 Puerta desbloqueada',
          nivel: 2,
          html: `
            <div class="av2-alert critica"><strong>Aviso</strong>Sonará zumbador en cabina.</div>
            <ul class="av2-list">
              <li>Si está en marcha, detenerse.</li>
              <li>Rearmar mando.</li>
              <li>Comprobar cierre y lazo de tracción.</li>
            </ul>`
        },
        {
          id: '4-5',
          titulo: '4.5 Puerta desconectada',
          nivel: 2,
          html: `
            <div class="av2-case-grid">
              <div class="av2-case-box">
                <strong>Si no da lazo de tracción:</strong>
                <ul class="av2-list">
                  <li>Desbloquear y rearmar desbloqueo de puerta.
                    <ul class="av2-manual-sublist">
                      <li><strong>Si no cierra:</strong> condena lateral; cerrar a mano; condena bajo capota; pegatinas fuera de servicio.</li>
                    </ul>
                  </li>
                  <li>Comprobar lazo:
                    <ul class="av2-manual-sublist">
                      <li>Si lazo continuar servicio.</li>
                      <li>Si no lazo evacuar y retirar.</li>
                    </ul>
                  </li>
                </ul>
              </div>
              <div class="av2-case-box">
                <strong>Si da lazo de tracción:</strong>
                <ul class="av2-list">
                  <li>Condena lateral.</li>
                  <li>condena bajo capota.</li>
                  <li>pegatinas fuera de servicio.</li>
                </ul>
              </div>
            </div>`
        },
        {
          id: '4-6',
          titulo: '4.6 Desbloqueo de puertas',
          nivel: 2,
          html: `
            <div class="av2-case-grid">
              <div class="av2-case-box">
                <strong>Desde el interior de la UT</strong>
                <figure class="av2-manual-fig">
                  <button type="button" class="av2-fig-btn" data-act="ver-img:manual/figuras/ut500-46-desb-int.webp:Desbloqueo puerta, interior UT." aria-label="Ampliar: Desbloqueo puerta, interior UT.">
                    <img src="manual/figuras/ut500-46-desb-int.webp" alt="Desbloqueo puerta, interior UT." loading="lazy">
                  </button>
                  <figcaption>Desbloqueo puerta, interior UT.</figcaption>
                </figure>
              </div>
              <div class="av2-case-box">
                <strong>Desde el exterior de la UT</strong>
                <figure class="av2-manual-fig">
                  <button type="button" class="av2-fig-btn" data-act="ver-img:manual/figuras/ut500-46-desb-ext.webp:Desbloqueo puerta, exterior UT." aria-label="Ampliar: Desbloqueo puerta, exterior UT.">
                    <img src="manual/figuras/ut500-46-desb-ext.webp" alt="Desbloqueo puerta, exterior UT." loading="lazy">
                  </button>
                  <figcaption>Desbloqueo puerta, exterior UT.</figcaption>
                </figure>
                <div class="av2-alert pmc"><strong>Nota</strong>Si por error se ha condenado en vez de desbloqueado, no se puede volver a desbloquear desde aquí, debiendo ir al mando interior de la puerta para normalizarla previamente.</div>
              </div>
            </div>
            <div class="av2-case-box" style="margin-top:8px">
              <strong>Rearme de puerta de viajeros y viajeras desbloqueada.</strong>
              <div class="av2-alert pmc"><strong>Atención</strong>Esta opción solo se puede realizar desde el interior de la UT.</div>
              <figure class="av2-manual-fig av2-fig-single">
                <button type="button" class="av2-fig-btn" data-act="ver-img:manual/figuras/ut500-46-rearme-int.webp:Rearme desbloqueo puerta, interior UT." aria-label="Ampliar: Rearme desbloqueo puerta, interior UT.">
                  <img src="manual/figuras/ut500-46-rearme-int.webp" alt="Rearme desbloqueo puerta, interior UT." loading="lazy">
                </button>
                <figcaption>Rearme desbloqueo puerta, interior UT.</figcaption>
              </figure>
            </div>`
        },
        {
          id: '4-7',
          titulo: '4.7 Condena puertas',
          nivel: 2,
          html: `
            <ul class="av2-list">
              <li><strong>Condenar desde mando condena.</strong></li>
              <li><strong>Asegurar puerta cerrada</strong>
                <ul class="av2-manual-sublist">
                  <li>Si no cierra: quitar condena, desbloquear, cerrar manualmente y normalizar desbloqueo y condenar.</li>
                </ul>
                <p style="margin:6px 0 0"><button type="button" class="av2-anexo-btn" data-act="mjump:4-6">4.6 Desbloqueo de puertas</button></p>
              </li>
            </ul>
            <div class="av2-alert pmc"><strong>Nota</strong>Comprobar que la puerta una vez condenada no se abre.</div>
            <figure class="av2-manual-fig av2-fig-single">
              <button type="button" class="av2-fig-btn" data-act="ver-img:manual/figuras/ut500-47-condena-int.webp:Condena de puerta, interior UT." aria-label="Ampliar: Condena de puerta, interior UT.">
                <img src="manual/figuras/ut500-47-condena-int.webp" alt="Condena de puerta, interior UT." loading="lazy">
              </button>
              <figcaption>Condena de puerta, interior UT.</figcaption>
            </figure>
            <ul class="av2-list" style="margin-top:10px">
              <li><strong>Condena mecánica en capota puerta.</strong> (Pisa el micro y da lazo de tracción).</li>
            </ul>
            <figure class="av2-manual-fig av2-fig-wide">
              <button type="button" class="av2-fig-btn" data-act="ver-img:manual/figuras/ut500-47-condena-capota.webp:Sentido de giro, accionamiento sistema de condena mecánico de hojas de puerta." aria-label="Ampliar: Sentido de giro, accionamiento sistema de condena mecánico de hojas de puerta.">
                <img src="manual/figuras/ut500-47-condena-capota.webp" alt="Sentido de giro, accionamiento sistema de condena mecánico de hojas de puerta." loading="lazy">
              </button>
              <figcaption>Sentido de giro, accionamiento sistema de condena mecánico de hojas de puerta.</figcaption>
            </figure>
            <ul class="av2-list" style="margin-top:8px">
              <li><strong>Colocar pegatina.</strong></li>
            </ul>`
        }
      ]
    },
    '600': {
      titulo: 'UT 600',
      indice: [
        { t: '1. UT no arranca (arranque exterior)', nivel: 0, pendiente: true },
        { t: '2. UT parada o no tracciona', nivel: 0, pendiente: true },
        { t: '2.1 Con lazo de tracción', nivel: 1, pendiente: true },
        { t: '2.1.1 Avería de pantógrafo, disyuntor, convertidor', nivel: 2, pendiente: true },
        { t: '2.1.1.1 Sin tensión (avería pantógrafo)', nivel: 3, pendiente: true },
        { t: '2.1.1.2 Con tensión y disyuntores caídos', nivel: 3, pendiente: true },
        { t: '2.1.1.3 Con tensión y convertidores caídos', nivel: 3, pendiente: true },
        { t: '2.1.2 Sin averías en cosmos', nivel: 2, pendiente: true },
        { t: '2.2 Lazo tracción abierto', nivel: 1, pendiente: true },
        { t: '2.2.1 Freno estacionamiento', nivel: 2, pendiente: true },
        { t: '2.2.1.1 Con piloto de freno de mano y puertas apagados', nivel: 3, pendiente: true },
        { t: '2.2.2 Puertas', nivel: 2, pendiente: true },
        { t: '2.2.2.1 Con piloto de puertas apagado y freno de mano encendido', nivel: 3, pendiente: true },
        { t: '2.3 Lazo urgencia abierto', nivel: 1, pendiente: true },
        { t: '2.3.1 Seta emergencia pulsada', nivel: 2, pendiente: true },
        { t: '2.3.2 Hombre muerto', nivel: 2, pendiente: true },
        { t: '2.3.3 Presión baja TDP', nivel: 2, pendiente: true },
        { t: '2.3.4 Avería Manipulador', nivel: 2, pendiente: true },
        { t: '2.3.5 Tirador alarma', nivel: 2, pendiente: true },
        { t: '2.3.6 ATP/ATO', nivel: 2, pendiente: true },
        { t: '3. Freno', nivel: 0, pendiente: true },
        { t: '3.1 Freno neumático', nivel: 1, pendiente: true },
        { t: '3.1.1 Presión boggies', nivel: 2, pendiente: true },
        { t: '3.1.2 Estacionamiento', nivel: 2, pendiente: true },
        { t: '3.2 Freno eléctrico', nivel: 1, pendiente: true },
        { id: '4', t: '4. Puertas', nivel: 0 },
        { id: '4-1', t: '4.1 No abre ninguna puerta', nivel: 1 },
        { id: '4-2', t: '4.2 Puerta no abre', nivel: 1 },
        { id: '4-3', t: '4.3 No cierra', nivel: 1 },
        { id: '4-4', t: '4.4 Puerta desbloqueada', nivel: 1 },
        { id: '4-5', t: '4.5 Puerta desconectada', nivel: 1 },
        { id: '4-6', t: '4.6 Desbloqueo de puertas', nivel: 1 },
        { id: '4-7', t: '4.7 Condena puertas', nivel: 1 },
        { t: '5. TDP (Baja presión)', nivel: 0, pendiente: true },
        { t: '6. ATP (Error leve, pérdida de códigos, error fatal)', nivel: 0, pendiente: true },
        { t: '7. ATO', nivel: 0, pendiente: true },
        { t: '8. Cosmos', nivel: 0, pendiente: true },
        { t: '9. Ikusi', nivel: 0, pendiente: true },
        { t: '10. TCU', nivel: 0, pendiente: true },
        { t: '11. Fugas', nivel: 0, pendiente: true },
        { t: '11.1 Fuga coche M', nivel: 1, pendiente: true },
        { t: '11.2 Fuga coche N', nivel: 1, pendiente: true },
        { t: '11.3 Fuga coche R', nivel: 1, pendiente: true },
        { t: '11.4 Fuga en los dos coches N', nivel: 1, pendiente: true },
        { t: '11.5 Fuga en coches M y N de distinta semiunidad (acoplando por M sin fuga)', nivel: 1, pendiente: true },
        { t: '11.6 Fuga en coches N y R', nivel: 1, pendiente: true },
        { t: '11.7 Fuga en zapata limpieza', nivel: 1, pendiente: true },
        { t: '12. Remolcado', nivel: 0, pendiente: true },
        { t: '12.1 Remolcado sin cable', nivel: 1, pendiente: true },
        { t: '12.2 Remolcado con cable', nivel: 1, pendiente: true },
        { t: '12.3 Remolcado con dos UT', nivel: 1, pendiente: true }
      ],
      secciones: [
        {
          id: '4-1',
          titulo: '4.1 No abre ninguna puerta',
          nivel: 2,
          html: `
            <div class="av2-case-grid">
              <div class="av2-case-box">
                <strong>No abre ninguna puerta de un lado de la UT.</strong>
                <ul class="av2-list">
                  <li>Poner inversor en 0, pasar a manual.</li>
                  <li>Comprobar antibloqueos en cosmos.</li>
                  <li>Si térmicos de coche M y N, de semiunidad habilitada, están caídos. Rearmar.</li>
                  <li>Pasar ATP a modo especial (autorización PMC).</li>
                  <li>Reset de térmicos ATO/ATP, antena BTP y CTIU.</li>
                  <li>Reset UT.</li>
                  <li>Evacuar pasaje y retirar UT.</li>
                </ul>
              </div>
              <div class="av2-case-box">
                <strong>No abre ninguna puerta de un coche.</strong>
                <ul class="av2-list">
                  <li>Comprobar los térmicos de puertas.</li>
                </ul>
              </div>
            </div>`
        },
        {
          id: '4-2',
          titulo: '4.2 Puerta no abre',
          nivel: 2,
          html: `
            <div class="av2-case-grid">
              <div class="av2-case-box">
                <strong>Si marca ?:</strong>
                <ul class="av2-list">
                  <li>Si indica “Tras 3 segundos de espera, puerta no abre”, no actuar si no cambia la avería a no comunica.</li>
                  <li>Si indica “no comunica”, reset de térmico o tarjeta.</li>
                </ul>
              </div>
              <div class="av2-case-box">
                <strong>Si marca X:</strong>
                <ul class="av2-list">
                  <li>Reset de térmico o tarjeta de puerta.</li>
                </ul>
              </div>
            </div>
            <p style="margin-top:8px">Si no se quita la avería: condenar puerta. <button type="button" class="av2-anexo-btn" data-act="mjump:4-7">4.7 Condena puertas</button></p>`
        },
        {
          id: '4-3',
          titulo: '4.3 Puerta no cierra',
          nivel: 2,
          html: `
            <ul class="av2-list">
              <li>Dejar puertas habilitadas lado andén.</li>
              <li>Coger manipulador y teléfono móvil y acudir a la puerta afectada.</li>
              <li>Reset de térmico o tarjeta de puerta.</li>
              <li>Desbloquear y rearmar desbloqueo de puerta.</li>
              <li><strong>Si no cierra:</strong>
                <ul class="av2-manual-sublist">
                  <li>Desconectar puerta mediante interruptor.</li>
                  <li>Desbloquear puerta.</li>
                  <li>Cerrar a mano.</li>
                  <li>Normalizar desbloqueo.</li>
                  <li>Condenar puerta.</li>
                  <li>Pegatinas fuera de servicio.</li>
                </ul>
              </li>
              <li><strong>Comprobar lazo:</strong>
                <ul class="av2-manual-sublist">
                  <li>Si lazo, continuar servicio.</li>
                  <li>Si no lazo evacuar y retirar.</li>
                </ul>
              </li>
              <li>Si cierra, comprobar lazo: si no lazo condenar.</li>
              <li>Si no cierra, condenar. <button type="button" class="av2-anexo-btn" data-act="mjump:4-7">4.7 Condena puertas</button></li>
            </ul>`
        },
        {
          id: '4-4',
          titulo: '4.4 Puerta desbloqueada',
          nivel: 2,
          html: `
            <div class="av2-alert critica"><strong>Aviso</strong>Sonará zumbador en cabina.</div>
            <ul class="av2-list">
              <li>Si está en marcha, detenerse.</li>
              <li>Rearmar mando.</li>
              <li>Comprobar cierre y lazo de tracción.</li>
            </ul>`
        },
        {
          id: '4-5',
          titulo: '4.5 Puerta desconectada',
          nivel: 2,
          html: `
            <div class="av2-case-grid">
              <div class="av2-case-box">
                <strong>Si no da lazo de tracción:</strong>
                <ul class="av2-list">
                  <li>Desbloquear y rearmar desbloqueo de puerta.
                    <ul class="av2-manual-sublist">
                      <li><strong>Si no cierra:</strong> Desconectar puerta mediante interruptor; Desbloquear puerta; Cerrar a mano; Normalizar desbloqueo; Condenar puerta; Pegatinas fuera de servicio.</li>
                    </ul>
                  </li>
                  <li>Comprobar lazo:
                    <ul class="av2-manual-sublist">
                      <li>Si lazo continuar servicio.</li>
                      <li>Si no lazo evacuar y retirar.</li>
                    </ul>
                  </li>
                </ul>
              </div>
              <div class="av2-case-box">
                <strong>Si da lazo de tracción:</strong>
                <ul class="av2-list">
                  <li>Condena de puerta.</li>
                  <li>Pegatinas fuera de servicio.</li>
                </ul>
              </div>
            </div>`
        },
        {
          id: '4-6',
          titulo: '4.6 Desbloqueo de puertas',
          nivel: 2,
          html: `
            <div class="av2-case-grid">
              <div class="av2-case-box">
                <strong>Desde el interior de la UT</strong>
                <figure class="av2-manual-fig">
                  <button type="button" class="av2-fig-btn" data-act="ver-img:manual/figuras/ut600-46-desb-int.webp:Desbloqueo puerta, interior UT 600." aria-label="Ampliar: Desbloqueo puerta, interior UT 600.">
                    <img src="manual/figuras/ut600-46-desb-int.webp" alt="Desbloqueo puerta, interior UT 600." loading="lazy">
                  </button>
                  <figcaption>Desbloqueo puerta, interior UT 600.</figcaption>
                </figure>
              </div>
              <div class="av2-case-box">
                <strong>Desde el exterior de la UT</strong>
                <figure class="av2-manual-fig">
                  <button type="button" class="av2-fig-btn" data-act="ver-img:manual/figuras/ut600-46-desb-ext.webp:Desbloqueo puerta, exterior UT." aria-label="Ampliar: Desbloqueo puerta, exterior UT.">
                    <img src="manual/figuras/ut600-46-desb-ext.webp" alt="Desbloqueo puerta, exterior UT." loading="lazy">
                  </button>
                  <figcaption>Desbloqueo puerta, exterior UT.</figcaption>
                </figure>
                <div class="av2-alert pmc"><strong>Nota</strong>Solo se puede normalizar el desbloqueo desde donde se ha actuado.</div>
              </div>
            </div>
            <div class="av2-case-box" style="margin-top:8px">
              <strong>Rearme de puerta de viajeros y viajeras desbloqueada</strong>
              <div class="av2-fig-grid-2">
                <figure class="av2-manual-fig">
                  <button type="button" class="av2-fig-btn" data-act="ver-img:manual/figuras/ut600-46-rearme-ext.webp:Rearme desbloqueo puerta exterior." aria-label="Ampliar: Rearme desbloqueo puerta exterior.">
                    <img src="manual/figuras/ut600-46-rearme-ext.webp" alt="Rearme desbloqueo puerta exterior." loading="lazy">
                  </button>
                  <figcaption>Rearme desbloqueo puerta exterior.</figcaption>
                </figure>
                <figure class="av2-manual-fig">
                  <button type="button" class="av2-fig-btn" data-act="ver-img:manual/figuras/ut600-46-rearme-int.webp:Rearme desbloqueo puerta interior." aria-label="Ampliar: Rearme desbloqueo puerta interior.">
                    <img src="manual/figuras/ut600-46-rearme-int.webp" alt="Rearme desbloqueo puerta interior." loading="lazy">
                  </button>
                  <figcaption>Rearme desbloqueo puerta interior.</figcaption>
                </figure>
              </div>
            </div>`
        },
        {
          id: '4-7',
          titulo: '4.7 Condena puertas',
          nivel: 2,
          html: `
            <ul class="av2-list">
              <li><strong>Asegurar puerta cerrada</strong> (si no cierra: desbloquear, cerrar manualmente y normalizar desbloqueo). <button type="button" class="av2-anexo-btn" data-act="mjump:4-6">4.6 Desbloqueo de puertas</button></li>
              <li><strong>Condenar.</strong></li>
            </ul>
            <div class="av2-fig-grid-3">
              <figure class="av2-manual-fig">
                <button type="button" class="av2-fig-btn" data-act="ver-img:manual/figuras/ut600-47-condena-1.webp:Abrir tapas puerta situadas abajo a la derecha." aria-label="Ampliar: Abrir tapas puerta situadas abajo a la derecha.">
                  <img src="manual/figuras/ut600-47-condena-1.webp" alt="Abrir tapas puerta situadas abajo a la derecha." loading="lazy">
                </button>
                <figcaption>1. Abrir tapas puerta situadas abajo a la derecha</figcaption>
              </figure>
              <figure class="av2-manual-fig">
                <button type="button" class="av2-fig-btn" data-act="ver-img:manual/figuras/ut600-47-condena-2.webp:Introducir llave y girar." aria-label="Ampliar: Introducir llave y girar.">
                  <img src="manual/figuras/ut600-47-condena-2.webp" alt="Introducir llave y girar." loading="lazy">
                </button>
                <figcaption>2. Introducir llave y girar</figcaption>
              </figure>
              <figure class="av2-manual-fig">
                <button type="button" class="av2-fig-btn" data-act="ver-img:manual/figuras/ut600-47-condena-3.webp:Se enciende el pulsador en color rojo." aria-label="Ampliar: Se enciende el pulsador en color rojo.">
                  <img src="manual/figuras/ut600-47-condena-3.webp" alt="Se enciende el pulsador en color rojo." loading="lazy">
                </button>
                <figcaption>3. Se enciende el pulsador en color rojo</figcaption>
              </figure>
            </div>
            <div class="av2-alert pmc"><strong>Nota</strong>Comprobar que la puerta una vez condenada no se abre y colocar pegatina.</div>`
        }
      ]
    }
  };

  // Los pendientes y revisiones se gestionan de forma unificada en datos/revisiones.mjs.
  window.AV2_DATOS = {
    TIM_500,
    TIM_550,
    COSMOS_600,
    ANEXOS_500,
    ANEXOS_600,
    guiada,
    DOCUMENTOS,
    MANUAL_AVERIAS
  };
})();
