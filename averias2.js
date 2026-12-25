/* Averías 2 · Controlador de Puertas (Guiada y Clásica fiel al PDF), Documentos y Criterios de retirada */
(() => {
  'use strict';

  const D = window.AV2_DATOS;
  const main = document.querySelector('#av2-main');
  const dialog = document.querySelector('#av2-dialog');
  const dialogBody = document.querySelector('#av2-dialog-body');
  const tabPuertas = document.querySelector('#av2-tab-puertas');
  const tabDocs = document.querySelector('#av2-tab-docs');

  try {
    document.documentElement.dataset.theme = localStorage.getItem('metroedu.theme') || 'light';
  } catch {}

  const norm = v => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const esc = v => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
  const match = (text, q) => {
    const clean = norm(q).trim();
    if (!clean) return true;
    const target = norm(text);
    return clean.split(/\s+/).every(tok => {
      if (['ri', 'rft', 'rfj'].includes(tok)) return target.split(/[^a-z0-9]+/).includes(tok);
      return target.includes(tok);
    });
  };

  const SERIES = ['500', '550', '600'];
  const CONFIGS = ['5XX (4 c.)', '500 (5 c.)', '600 (5 c.)'];

  const initialState = (serie = '500') => ({
    tab: 'puertas',       // 'puertas' | 'documentos' | 'retirada'
    modo: 'guiada',       // 'guiada' | 'clasica'
    serie,                // '500' | '550' | '600'
    step: 'inicio',
    trail: [],            // [{step, label}]
    anchor: '',
    qClasica: '',
    qCodigos: '',
    tipoCodigos: '',
    qDocs: '',
    ret: { q: '', chip: '', sys: '' }
  });

  let state = initialState('500');
  const params = new URLSearchParams(location.search);
  if (SERIES.includes(params.get('serie'))) state.serie = params.get('serie');
  if (['guiada', 'clasica'].includes(params.get('modo'))) state.modo = params.get('modo');
  if (['puertas', 'documentos', 'retirada'].includes(params.get('vista'))) state.tab = params.get('vista');
  if (params.get('filtro') === 'puertas') state.ret.chip = 'puertas';
  if (history.state?.av2) state = history.state.av2;

  history.scrollRestoration = 'manual';
  const save = () => history.replaceState({ av2: state, y: scrollY, depth: history.state?.depth || 0 }, '');
  const push = () => { save(); history.pushState({ depth: (history.state?.depth || 0) + 1 }, '', ''); };

  const docMeta = serie => serie === '600'
    ? { code: '13-MM-PR-121', ver: 'Versión 5', fecha: '19/10/2023', pp: '35 pp.', label: 'UT 600', anexos: D.ANEXOS_600, anexosGuiada: D.ANEXOS_600_GUIADA, flow: D.FLOW_600, sys: 'COSMOS' }
    : { code: '98-MM-PR-083', ver: 'Versión 12', fecha: '19/10/2023', pp: '31 pp.', label: 'UT ' + serie, anexos: D.ANEXOS_500, anexosGuiada: D.ANEXOS_500_GUIADA, flow: D.FLOW_500, sys: 'TIM' };

  const anexosActivos = (serie = state.serie) => state.modo === 'guiada'
    ? docMeta(serie).anexosGuiada
    : docMeta(serie).anexos;

  const codigosDe = serie => serie === '600' ? D.COSMOS_600 : serie === '550' ? D.TIM_550 : D.TIM_500;

  function setHeaderTabs() {
    const isDocs = state.tab === 'documentos' || state.tab === 'retirada';
    tabPuertas.setAttribute('aria-pressed', String(!isDocs));
    tabDocs.setAttribute('aria-pressed', String(isDocs));
  }

  function seriesBar() {
    return `<div class="av2-seg av2-series-seg" role="group" aria-label="Serie de tren">` +
      SERIES.map(s => `<button type="button" data-act="serie:${s}" aria-pressed="${state.serie === s}">UT ${s}</button>`).join('') +
      `</div>`;
  }

  function modeToolbar() {
    return `<div class="av2-toolbar">
      <div class="av2-seg" role="group" aria-label="Modo de consulta">
        <button type="button" data-act="modo:guiada" aria-pressed="${state.modo === 'guiada'}">Guiada</button>
        <button type="button" data-act="modo:clasica" aria-pressed="${state.modo === 'clasica'}">Clásica</button>
      </div>
    </div>`;
  }

  /* ================= PORTADA DE PUERTAS (GUIADA) ================= */
  function renderSintomas() {
    const seis = state.serie === '600';
    const meta = docMeta(state.serie);
    const items = [
      { to: 'averia_lazo', icon: '!', cls: 'crit', t: 'Avería o puerta no cierra', s: seis ? 'Piloto PUERTAS, aspa (X) o rectángulo verde' : 'Comprobar si hay lazo de tracción' },
      { to: 'no_abre', icon: '⊘', cls: 'pmc', t: 'Puerta cerrada que no abre', s: 'Con lazo establecido' },
      { to: 'desbloqueada', icon: '🔓', cls: 'crit', t: 'Puerta desbloqueada', s: 'Zumbador de intrusión · parada o en marcha' },
      { to: 'desconectada', icon: '?', cls: 'info', t: seis ? 'Puerta no comunica' : 'Puerta desconectada', s: seis ? 'Interrogación (?) en COSMOS' : 'Sin comunicación en TIM' },
      { to: 'desencajada', icon: '⚠', cls: 'crit', t: 'Puerta desencajada', s: 'Detener, sujetar con bridas y evacuar' },
      { to: 'rearme_inicio', icon: '↺', cls: '', t: 'Rearmar una puerta', s: 'Condena previa o mando de desbloqueo' }
    ];
    return `
      <div class="av2-hero">
        <span class="av2-kicker">Puertas de viajeros · ${meta.label}</span>
        <h1>¿Qué ocurre en la puerta?</h1>
        <p class="av2-muted">Elige un síntoma para seguir paso a paso.</p>
      </div>
      <div class="av2-symptom-grid">
        ${items.map(it => `
          <button type="button" class="av2-symptom" data-act="go:${it.to}:${encodeURIComponent(it.t)}">
            <span class="av2-symptom-icon ${it.cls}" aria-hidden="true">${it.icon}</span>
            <span class="av2-symptom-body">
              <span class="av2-symptom-title">${it.t}</span>
              <span class="av2-symptom-sub">${it.s}</span>
            </span>
            <span class="av2-chevron" aria-hidden="true">›</span>
          </button>`).join('')}
      </div>
      <div class="av2-quick-row">
        <button type="button" class="av2-quick-btn" data-act="ir-codigos"><span aria-hidden="true">▤</span><span>Códigos ${meta.sys}</span></button>
        <button type="button" class="av2-quick-btn" data-act="retirada:puertas"><span aria-hidden="true">⇄</span><span>Retirada (Puertas)</span></button>
        <button type="button" class="av2-quick-btn" data-act="tren"><span aria-hidden="true">⌖</span><span>Localizar 3D</span></button>
      </div>
      <div class="av2-card" style="margin-top:12px">
        <div class="av2-doc-meta" style="margin-bottom:8px">
          <span><strong>Normas generales:</strong></span>
          <span>Aviso al PMC en todos los casos</span>
        </div>
        <ul class="av2-list">
          <li><strong>Puerta previamente condenada:</strong> no rearmar sin autorización del PMC.</li>
          <li><strong>Sin acceso entre estaciones:</strong> megafonía y velocidad reducida hasta la siguiente estación (acceso por andén).</li>
          <li><strong>Cierre no asegurable:</strong> evacuar UT; entrar a estación a <strong>máx. 10 km/h</strong> mirando espejos.</li>
        </ul>
      </div>`;
  }

  /* ================= PASO GUIADO ================= */
  function renderPasoGuiado() {
    const pasos = D.guiada(state.serie);
    const nodo = pasos[state.step] || pasos.inicio;
    if (nodo.sintomas) return renderSintomas();

    const trailHtml = state.trail.length
      ? `<div class="av2-trail" aria-label="Pasos anteriores">` +
        `<button type="button" class="av2-trail-step" data-act="go-inicio">‹ Síntomas</button>` +
        state.trail.map((item, i) => `<button type="button" class="av2-trail-step" data-act="undo:${i}">${i + 1}. ${esc(item.label)}</button>`).join('') +
        `</div>`
      : `<div class="av2-trail"><button type="button" class="av2-trail-step" data-act="go-inicio">‹ Síntomas</button></div>`;

    const alertaHtml = nodo.alerta
      ? `<div class="av2-alert ${nodo.alerta.tipo}"><strong>${nodo.alerta.titulo}</strong>${nodo.alerta.texto}</div>`
      : '';

    const pasosHtml = nodo.pasos?.length
      ? `<ol class="av2-steps">${nodo.pasos.map((p, i) => `<li><span class="av2-step-num">${i + 1}</span><span>${p}</span></li>`).join('')}</ol>`
      : '';

    const anexosHtml = nodo.anexos?.length
      ? `<div class="av2-chip-row">${nodo.anexos.map(id => {
          const ax = docMeta(state.serie).anexosGuiada[id];
          return ax ? `<button type="button" class="av2-anexo-btn" data-act="anexo:${id}">${ax.titulo.split(' · ')[0]} · ${ax.titulo.split(' · ')[1]}</button>` : '';
        }).join('')}</div>`
      : '';

    const opcionesHtml = nodo.opciones?.length
      ? `<div class="av2-options">${nodo.opciones.map(op => `
          <button type="button" class="av2-option ${op.cls || ''}" data-act="go:${op.to}:${encodeURIComponent(op.t)}">
            <span>${op.t}${op.sub ? `<small>${op.sub}</small>` : ''}</span>
            <span class="av2-chevron" aria-hidden="true">›</span>
          </button>`).join('')}</div>`
      : '';

    let extraHtml = '';
    if (nodo.extra === 'retirada_puertas') {
      extraHtml = `<div class="av2-chip-row"><button type="button" class="av2-btn av2-btn-sm" data-act="retirada:puertas">Ver criterios de retirada de puertas</button></div>`;
    } else if (nodo.extra === 'codigos') {
      extraHtml = `<div class="av2-chip-row"><button type="button" class="av2-btn av2-btn-sm" data-act="ir-codigos">Consultar códigos ${docMeta(state.serie).sys}</button></div>`;
    }

    const headCls = nodo.tipo === 'critica' ? 'av2-alert critica' : nodo.tipo === 'ok' ? 'av2-alert ok' : '';

    return `${trailHtml}
      <article class="av2-card">
        <span class="av2-kicker">${nodo.kicker}</span>
        <h1>${nodo.titulo}</h1>
        ${nodo.texto ? `<p>${nodo.texto}</p>` : ''}
        ${headCls && !nodo.alerta ? `<div class="${headCls}">${nodo.tipo === 'ok' ? '<strong>Resultado</strong> Sigue los pasos de comprobación antes de reanudar.' : ''}</div>` : ''}
        ${alertaHtml}
        ${pasosHtml}
        ${anexosHtml}
        ${opcionesHtml}
        ${extraHtml}
        <div class="av2-step-footer">
          <button type="button" class="av2-btn av2-btn-ghost" data-act="ver-clasica:${nodo.sec || 's3'}">Ver en Clásica ›</button>
          <button type="button" class="av2-btn av2-btn-sm" data-act="go-inicio">Nueva consulta</button>
        </div>
      </article>`;
  }

  /* ================= TABLA TIM / COSMOS ================= */
  function renderCodigosLista() {
    const seis = state.serie === '600';
    const lista = codigosDe(state.serie).filter(item => {
      if (state.tipoCodigos && item.tipo !== state.tipoCodigos) return false;
      return match([item.tipo, item.codigo, item.desc, item.rec || '', item.provoca || '', item.desaparece || ''].join(' '), state.qCodigos);
    });
    if (!lista.length) return `<p class="av2-muted">No hay códigos que coincidan con el filtro.</p>`;
    return `<div class="av2-codes-wrap">` + lista.map(item => `
      <div class="av2-code-card">
        <div class="av2-code-top">
          <span class="av2-type-badge ${item.tipo}">Tipo ${item.tipo}</span>
          <span class="av2-code-badge">${esc(item.codigo)}</span>
        </div>
        <div class="av2-code-title">${esc(item.desc)}</div>
        ${seis
          ? `<div class="av2-code-meta"><strong>Recomendación:</strong> ${esc(item.rec)}${item.condenar ? ` <span class="av2-code-rec-condenar">Condenar la puerta</span>` : ''}</div>`
          : `<div class="av2-code-meta"><strong>Cómo se provoca:</strong> ${esc(item.provoca)}<br><strong>Cómo desaparece:</strong> ${esc(item.desaparece)}</div>`
        }
      </div>`).join('') + `</div>`;
  }

  /* ================= VISTA CLÁSICA (FIEL AL PDF) ================= */
  function renderClasica() {
    const seis = state.serie === '600';
    const meta = docMeta(state.serie);
    const numAnexoCodigos = seis ? 7 : 5;
    const tocItems = seis ? [
      ['s1', '1. Objeto', false],
      ['s2', '2. Listado de averías COSMOS', false],
      ['s3', '3. Normas generales previas', false],
      ['s31', '3.1. No cierra o indica avería', true],
      ['s311', '3.1.1. Hay Lazo de Tracción', true],
      ['s3111', '3.1.1.1. Cerrada que no abre', true],
      ['s312', '3.1.2. Sin Lazo de Tracción (diagrama)', true],
      ['s32', '3.2. Puerta desbloqueada', true],
      ['s321', '3.2.1. UT parada', true],
      ['s322', '3.2.2. UT en marcha', true],
      ['s33', '3.3. Puerta no comunica', true],
      ['s34', '3.4. Puerta desencajada', true],
      ['s35', '3.5. Retirada según estado de puertas', true],
      ['anexo1', 'Anexo 1 · Desbloqueo', false],
      ['anexo2', 'Anexo 2 · Rearme de desbloqueo', false],
      ['anexo3', 'Anexo 3 · Condena de puerta', false],
      ['anexo4', 'Anexo 4 · Rearme de puerta condenada', false],
      ['anexo5', 'Anexo 5 · Desconexión eléctrica', false],
      ['anexo6', 'Anexo 6 · Sujeción puerta desencajada', false],
      ['anexo7', 'Anexo 7 · Códigos COSMOS (20)', false]
    ] : [
      ['s1', '1. Objeto', false],
      ['s2', '2. Listado de averías TIM', false],
      ['s3', '3. Normas generales previas', false],
      ['s31', '3.1. No cierra o indica avería', true],
      ['s311', '3.1.1. Hay Lazo de Tracción', true],
      ['s3111', '3.1.1.1. Cerrada que no abre', true],
      ['s312', '3.1.2. Sin Lazo de Tracción (diagrama)', true],
      ['s32', '3.2. Puerta desbloqueada', true],
      ['s321', '3.2.1. UT parada', true],
      ['s322', '3.2.2. UT en marcha', true],
      ['s33', '3.3. Puerta desconectada', true],
      ['s34', '3.4. Puerta desencajada', true],
      ['s35', '3.5. Retirada según estado de puertas', true],
      ['anexo1', 'Anexo 1 · Desbloqueo', false],
      ['anexo2', 'Anexo 2 · Rearme de desbloqueo', false],
      ['anexo3', 'Anexo 3 · Condena eléctrica y mecánica', false],
      ['anexo4', 'Anexo 4 · Sujeción puerta desencajada', false],
      ['anexo5', 'Anexo 5 · Mensajes TIM UT ' + state.serie + ' (12)', false]
    ];

    const cosmosLegend = seis ? `
      <div class="av2-cosmos-legend">
        <span class="av2-cosmos-pill"><span class="av2-swatch x">X</span> Avería</span>
        <span class="av2-cosmos-pill"><span class="av2-swatch green"></span> Abierta / No cierra</span>
        <span class="av2-cosmos-pill"><span class="av2-swatch yellow"></span> Desbloqueada</span>
        <span class="av2-cosmos-pill"><span class="av2-swatch q">?</span> No comunica</span>
        <span class="av2-cosmos-pill"><span class="av2-swatch blue"></span> Condenada</span>
      </div>` : '';

    return `
      <div class="av2-doc-meta">
        <span><strong>Anomalías en puertas de viajeros · ${meta.label}</strong></span>
        <span>${meta.sys}</span>
      </div>

      <div class="av2-controls-row">
        <input type="search" class="av2-search" id="av2-q-clasica" placeholder="Buscar en el procedimiento (p. ej. bridas, 10 km/h, x913, capota)…" value="${esc(state.qClasica)}" aria-label="Buscar en el procedimiento clásico">
      </div>

      <details class="av2-toc">
        <summary>Índice del procedimiento</summary>
        <div class="av2-toc-list">
          ${tocItems.map(([id, t, sub]) => `<button type="button" class="${sub ? 'sub' : ''}" data-act="jump:${id}">${t}</button>`).join('')}
        </div>
      </details>

      <div id="av2-clasica-body">
        <section id="sec-s1" class="av2-sec">
          <div class="av2-sec-head"><h2>1. Objeto</h2></div>
          <p>Definir las normas de actuación ante anomalías en el funcionamiento de las puertas de acceso de viajeros de las <strong>${seis ? 'UT 600' : 'UT 500-550'}</strong>.</p>
          <p>Describir la operativa para realizar las maniobras de desbloqueo, rearme de puerta desbloqueada y condena de puertas${seis ? ' (y su rearme)' : ''}.</p>
        </section>

        <section id="sec-s2" class="av2-sec">
          <div class="av2-sec-head"><h2>2. Listado de averías (${meta.sys})</h2></div>
          <p>${seis
            ? 'En el Anexo 7 se recogen los 20 códigos de averías de puertas que se muestran en la pantalla de Incidencias del IHM del COSMOS.'
            : 'En el Anexo 5 se recogen las 12 averías de puertas que se muestran en el terminal TIM de cabina para UT ' + state.serie + '.'}</p>
          <button type="button" class="av2-anexo-btn" data-act="jump:anexo${numAnexoCodigos}">Ir al Anexo ${numAnexoCodigos} · Tabla ${meta.sys}</button>
          ${cosmosLegend}
        </section>

        <section id="sec-s3" class="av2-sec">
          <div class="av2-sec-head"><h2>3. Actuaciones según tipo de anomalía</h2></div>
          <p><strong>Normas generales aplicables a todos los casos:</strong></p>
          <ol class="av2-steps">
            <li><span class="av2-step-num">1</span><span>Como primera actuación, en todos los casos, <strong>informa al PMC</strong> de la incidencia producida.</span></li>
            <li><span class="av2-step-num">2</span><span>Si te encuentras una puerta <strong>previamente condenada</strong> durante el servicio, <strong>no la rearmes sin autorización del PMC</strong>.</span></li>
            <li><span class="av2-step-num">3</span><span>Si entre dos estaciones no es posible acceder a la puerta: <strong>avisa por megafonía</strong> a la clientela y circula a velocidad reducida hasta la siguiente estación para acceder por el andén.</span></li>
            <li><span class="av2-step-num">4</span><span>Si <strong>no se puede asegurar el cierre</strong> de una puerta: <strong>evacua la UT</strong>. Como la puerta puede golpear en los andenes, entra a la estación a <strong>máx. 10 km/h</strong> y prestando atención por los espejos.</span></li>
          </ol>

          <div id="sec-s31" class="av2-subsec">
            <h3><span>3.1. Puerta No cierra o indica Avería</span></h3>
            <p>Se diferencian dos escenarios: <strong>con Lazo de Tracción</strong> (§3.1.1) y <strong>sin Lazo de Tracción</strong> (§3.1.2).</p>
          </div>

          <div id="sec-s311" class="av2-subsec">
            <h3><span>3.1.1. Avería o No cierra, pero HAY Lazo de Tracción</span></h3>
            <p>Si hay Lazo de Tracción (<button type="button" class="av2-ref-inline" data-act="ver-pupitre:piloto-puertas">piloto «PUERTAS»</button> encendido), la puerta se encuentra realmente cerrada aunque muestre mensaje de avería.</p>
            ${seis ? `
              <p>En COSMOS aparece mensaje de avería (<button type="button" class="av2-anexo-btn" data-act="jump:anexo7">Anexo 7</button>) y rectángulo con <strong>aspa (X)</strong>.</p>
              <ul class="av2-list">
                <li><strong>No condenes la puerta.</strong></li>
                <li>Informa al PMC, que indicará en qué momento puedes hacer un <strong>reset</strong>.</li>
                <li>Cuando lo indique el PMC, resetea mediante el magnetotérmico correspondiente del Armario BT (<em>puertas 1 y 2</em>, <em>3 y 4</em> o <em>5 y 6</em>) o mediante desconexión/conexión del interruptor bajo capota (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo5">Anexo 5</button>).</li>
                <li>Si tras el reset sigue el mensaje: informa al PMC para Parte de Avería y continúa en servicio.</li>
              </ul>` : `
              <ul class="av2-list">
                <li><strong>No realices ninguna actuación sobre la puerta</strong> (no condenar).</li>
                <li>Informa al PMC para que genere el Parte de Avería.</li>
                <li>Continúa circulando en servicio con clientela.</li>
              </ul>
              <p class="av2-muted">Causas habituales: obstáculo detectado durante el cierre (superado el tiempo máximo de los finales de carrera) o apertura momentánea del final de carrera tras el cierre.</p>`}
          </div>

          <div id="sec-s3111" class="av2-subsec">
            <h3><span>3.1.1.1. Caso particular: puerta Cerrada que No abre</span></h3>
            <p>Suele deberse al fallo de algún elemento eléctrico de apertura (p. ej., un pulsador).</p>
            <ul class="av2-list">
              <li>Con la puerta <strong>cerrada y Lazo de Tracción establecido</strong>, condena la puerta (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo3">Anexo 3</button>) sin desbloquearla ni moverla a mano.</li>
              <li>Coloca pegatinas de <strong>«Fuera de servicio»</strong> por ambas caras (interior y exterior), junto al pulsador.</li>
              ${seis ? `<li>Para rearmar una puerta condenada (p. ej. si se condenó por error), sigue el <button type="button" class="av2-anexo-btn" data-act="anexo:anexo4">Anexo 4</button>.</li>` : ''}
            </ul>
          </div>

          <div id="sec-s312" class="av2-subsec">
            <h3><span>3.1.2. Avería o No cierra y NO hay Lazo de Tracción</span></h3>
            <p>Ocurre cuando el final de carrera del Lazo de Tracción permanece abierto.</p>
            ${seis ? `
              <ul class="av2-list">
                <li><strong>En cabina:</strong> <button type="button" class="av2-ref-inline" data-act="ver-pupitre:piloto-puertas">piloto «PUERTAS»</button> apagado, mensaje «S: Lazo de tracción abierto» y rectángulo <strong>verde</strong> en COSMOS.</li>
                <li><strong>En la puerta:</strong> zumbador de alarma y piloto de aviso sobre capota sonando/luciendo de forma <strong>intermitente</strong>.</li>
              </ul>` : `<p class="av2-muted">Se prioriza el cierre eléctrico sobre el manual porque ofrece mayores garantías de restablecer el Lazo de Tracción.</p>`}
            ${meta.flow}
            <div class="av2-alert critica"><strong>Si tras condenar sigue sin dar lazo</strong>Evacua la UT antes de retirarla usando el By-Pass de Tracción, informando previamente al PMC.</div>
          </div>

          <div id="sec-s32" class="av2-subsec">
            <h3><span>3.2. Puerta Desbloqueada</span></h3>
            <p>Abre el Lazo de Tracción. Señalización:</p>
            <ul class="av2-list">
              ${seis
                ? '<li><strong>En cabina:</strong> <button type="button" class="av2-ref-inline" data-act="ver-pupitre:piloto-puertas">piloto «PUERTAS»</button> apagado, mensajes «S: Puerta desbloqueada» y «S: Lazo de tracción abierto», rectángulo <strong>amarillo</strong> en COSMOS y zumbador de intrusión intermitente.</li><li><strong>En la puerta:</strong> zumbador de alarma y piloto de aviso sobre capota de forma <strong>continua</strong>.</li>'
                : '<li>En el TIM: <code>B: PUERTAS PUERTA X DESBLOQUEADA &lt;COCHE Y&gt;</code>.</li><li>Suena de forma intermitente el zumbador de intrusión.</li>'}
            </ul>
          </div>

          <div id="sec-s321" class="av2-subsec">
            <h3><span>3.2.1. Puerta Desbloqueada y UT parada</span></h3>
            <ol class="av2-steps">
              <li><span class="av2-step-num">a</span><span>Rearma el mando de desbloqueo (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo2">Anexo 2</button>).</span></li>
              <li><span class="av2-step-num">b</span><span>Comprueba que el Lazo de Tracción está cerrado: <button type="button" class="av2-ref-inline" data-act="ver-pupitre:piloto-puertas">piloto «PUERTAS»</button> encendido y sin aviso de lazo abierto en ${meta.sys}.</span></li>
            </ol>
            <div class="av2-alert critica"><strong>Prohibición</strong>No uses el By-Pass de Tracción para salir de una estación indicando puerta desbloqueada sin haber acudido hasta ella a rearmarla. Si no puede normalizarse, evacua la UT antes de retirarla con By-Pass, informando al PMC.</div>
          </div>

          <div id="sec-s322" class="av2-subsec">
            <h3><span>3.2.2. Puerta Desbloqueada y UT en marcha</span></h3>
            <p><strong>Detén de inmediato la UT</strong> y actúa como en el apartado 3.2.1.</p>
            <p>Solo si fuese absolutamente imposible rearmarla (aglomeración, etc.):</p>
            <ul class="av2-list">
              <li>Comunica al PMC la imposibilidad de rearmar la puerta.</li>
              <li>Con autorización del PMC para llegar a la siguiente estación con By-Pass de Tracción, avisa por megafonía.</li>
              <li>Circula a <strong>máximo 10 km/h</strong> con el <strong>espejo retrovisor del lado afectado abierto</strong> permanentemente.</li>
              <li>Al estacionar en la siguiente estación, aplica el apartado 3.2.1.</li>
            </ul>
          </div>

          <div id="sec-s33" class="av2-subsec">
            <h3><span>3.3. ${seis ? 'Puerta No Comunica' : 'Puerta Desconectada'}</span></h3>
            <p>${seis
              ? 'En COSMOS aparece rectángulo con <strong>signo de interrogación (?)</strong>. Puede ser que la tarjeta de control esté fuera de servicio, o que esté operativa (órdenes por cableado directo) sin comunicar con COSMOS. Por uniformidad con UT 500/550, <strong>se condena siempre</strong>.'
              : 'En el TIM aparece <code>A: PUERTAS PUERTA X DESCONECTADA &lt;COCHE Y&gt;</code>. La tarjeta puede estar desconectada o no comunicar con auxiliares. Como no hay información desde cabina, <strong>se condena siempre</strong>.'}</p>
            <p>Antes de actuar, comprueba si la puerta está cerrada y si hay Lazo de Tracción:</p>
            <div class="av2-case-grid">
              <div class="av2-case-box">
                <strong>A) Cerrada y con Lazo de Tracción</strong>
                <p>Realiza la condena según <button type="button" class="av2-anexo-btn" data-act="anexo:anexo3">Anexo 3</button>.</p>
              </div>
              <div class="av2-case-box">
                <strong>B) Abierta y/o sin Lazo de Tracción</strong>
                <p>Cierra la puerta manualmente y realiza la condena según <button type="button" class="av2-anexo-btn" data-act="anexo:anexo3">Anexo 3</button>.</p>
              </div>
            </div>
            <p>En ambos casos, coloca pegatinas de <strong>«Fuera de servicio»</strong> por ambas caras, junto al pulsador. Si tras condenar continúa sin dar lazo: evacua la UT y retira con By-Pass de Tracción informando al PMC.</p>
          </div>

          <div id="sec-s34" class="av2-subsec">
            <h3><span>3.4. Puerta Desencajada</span></h3>
            <p>La puerta estará abierta y/o sin Lazo de Tracción. <strong>Si la UT está en marcha, deténla de inmediato.</strong></p>
            <ol class="av2-steps">
              <li><span class="av2-step-num">1</span><span>Cierra lo máximo posible la puerta manualmente.</span></li>
              <li><span class="av2-step-num">2</span><span>Sujeta la puerta según <button type="button" class="av2-anexo-btn" data-act="anexo:anexo${seis ? '6' : '4'}">Anexo ${seis ? '6' : '4'}</button>.</span></li>
              ${seis ? `<li><span class="av2-step-num">3</span><span>Desconecta eléctricamente la puerta (<button type="button" class="av2-anexo-btn" data-act="anexo:anexo5">Anexo 5</button>) para que actúe el trinquete que bloquea el eje.</span></li>` : ''}
              <li><span class="av2-step-num">${seis ? '4' : '3'}</span><span>Coloca pegatinas de <strong>«Fuera de servicio»</strong>.</span></li>
              <li><span class="av2-step-num">${seis ? '5' : '4'}</span><span>Comunica al PMC la imposibilidad de cierre correcto. Con su autorización para By-Pass de Tracción hasta la siguiente estación, avisa por megafonía.</span></li>
              <li><span class="av2-step-num">${seis ? '6' : '5'}</span><span>Circula a <strong>máximo 10 km/h</strong> con el espejo retrovisor del lado afectado abierto permanentemente.</span></li>
              <li><span class="av2-step-num">${seis ? '7' : '6'}</span><span>Al llegar a la siguiente estación, <strong>evacua la UT para retirarla</strong>.</span></li>
            </ol>
          </div>

          <div id="sec-s35" class="av2-subsec">
            <h3><span>3.5. Retirada de UT según estado de puertas</span></h3>
            <p>Informa al PMC de todos los detalles (cantidad de puertas condenadas, coche, lado, PMR, afluencia, eventos y ubicación) para valorar la retirada según los criterios vigentes.</p>
            <button type="button" class="av2-btn av2-btn-sm" data-act="retirada:puertas">Abrir criterios de retirada filtrados por Puertas ›</button>
          </div>
        </section>

        ${Object.entries(meta.anexos).map(([id, ax]) => `
          <section id="sec-${id}" class="av2-sec">
            <div class="av2-sec-head"><h2>${ax.titulo}</h2></div>
            ${ax.html}
          </section>`).join('')}

        <section id="sec-anexo${numAnexoCodigos}" class="av2-sec">
          <div class="av2-sec-head"><h2>Anexo ${numAnexoCodigos} · Listado de averías (${meta.sys})</h2></div>
          <input type="search" class="av2-search" id="av2-q-codigos" placeholder="Filtrar código, texto o recomendación…" value="${esc(state.qCodigos)}" aria-label="Filtrar códigos ${meta.sys}">
          <div class="av2-filter-chips" role="group" aria-label="Filtrar por tipo de aviso">
            ${[['', 'Todos'], ['B', 'Tipo B'], ['A', 'Tipo A'], ...(seis ? [] : [['S', 'Tipo S']])].map(([v, t]) =>
              `<button type="button" class="av2-chip" data-act="tipocod:${v}" aria-pressed="${state.tipoCodigos === v}">${t}</button>`
            ).join('')}
          </div>
          <div id="av2-codigos-lista">${renderCodigosLista()}</div>
        </section>
      </div>
      <p id="av2-clasica-empty" class="av2-muted" hidden>No hay apartados que coincidan con tu búsqueda.</p>`;
  }

  /* ================= DOCUMENTOS ================= */
  function renderDocumentoCards(q) {
    const lista = D.DOCUMENTOS.filter(d => match([d.etiqueta, d.titulo, d.meta, d.desc].join(' '), q));
    return lista.map(d => `
          <article class="av2-doc-card">
            <div class="av2-doc-card-head">
              <span class="av2-doc-code">${esc(d.etiqueta)}</span>
              <span class="av2-status-pill ${d.pendiente ? 'pending' : ''}">${esc(d.estado)}</span>
            </div>
            <h2>${esc(d.titulo)}</h2>
            <p class="av2-muted" style="margin-bottom:6px">${esc(d.meta)}</p>
            <p>${esc(d.desc)}</p>
            ${d.pendiente ? '' : `<div class="av2-chip-row">
              <button type="button" class="av2-btn av2-btn-primary av2-btn-sm" data-act="${d.accion}">${esc(d.btn)}</button>
              ${d.extraBtn ? `<button type="button" class="av2-btn av2-btn-sm" data-act="${d.extraBtn.act}">${esc(d.extraBtn.t)}</button>` : ''}
            </div>`}
          </article>`).join('') || `<p class="av2-muted">Sin documentos que coincidan.</p>`;
  }

  function renderDocumentos() {
    return `
      <div class="av2-hero">
        <span class="av2-kicker">Consulta directa</span>
        <h1>Documentos</h1>
        <p class="av2-muted">Accede a procedimientos completos y tablas sin pasar por el asistente.</p>
      </div>
      <div class="av2-controls-row">
        <input type="search" class="av2-search" id="av2-q-docs" placeholder="Buscar documento o contenido…" value="${esc(state.qDocs)}" aria-label="Buscar documentos">
      </div>
      <div id="av2-docs-lista">${renderDocumentoCards(state.qDocs)}</div>`;
  }

  /* ================= CRITERIOS DE RETIRADA ================= */
  function filterRetirada() {
    return criteriosRetirada.filter(r => {
      if (state.ret.sys && r.sistema !== state.ret.sys) return false;
      if (state.ret.chip === 'puertas' && r.sistema !== 'PUERTAS') return false;
      if (state.ret.chip === 'fosa' && !r.fosa) return false;
      if (['RI', 'RFT', 'RFJ'].includes(state.ret.chip) && !r.valores.includes(state.ret.chip)) return false;
      const texto = [
        r.sistema, r.averia, r.detalle,
        r.nota ? 'nota ' + r.nota + ' ' + notasRetirada[r.nota] : '',
        r.fosa ? 'fosa' : '',
        ...r.valores.map(v => v + ' ' + (tiposRetirada[v] || ''))
      ].join(' ');
      return match(texto, state.ret.q);
    });
  }

  function renderRetiradaFilas() {
    const lista = filterRetirada();
    const head = `<div class="av2-controls-row" style="justify-content:space-between;margin-top:8px">
      <strong role="status">${lista.length} de ${criteriosRetirada.length} supuestos</strong>
      <button type="button" class="av2-btn av2-btn-sm" data-act="notas-ret">Notas 1–4</button>
    </div>`;
    if (!lista.length) return head + `<p class="av2-muted">Sin coincidencias. Prueba a limpiar algún filtro.</p>`;
    return head + lista.map(r => `
      <article class="av2-ret-card">
        <div>
          <span class="av2-ret-sys">${esc(r.sistema)}${r.fosa ? ' · FOSA' : ''}</span>
          <div class="av2-ret-title">${esc(r.averia)}</div>
          ${r.detalle ? `<p class="av2-muted" style="margin:0">${esc(r.detalle)}</p>` : ''}
          ${r.nota ? `<details class="av2-nota-det"><summary>Nota ${r.nota} · Ver condiciones</summary>${esc(notasRetirada[r.nota])}</details>` : ''}
        </div>
        <div class="av2-ret-codes">
          ${[0, 1, 2].map(i => `
            <div class="av2-ret-col">
              <small>${CONFIGS[i]}</small>
              <span class="av2-ret-badge ${r.valores[i]}">${r.valores[i] === '?' ? 'Valorar' : esc(r.valores[i])}</span>
            </div>`).join('')}
        </div>
      </article>`).join('');
  }

  function renderRetirada() {
    const sistemas = [...new Set(criteriosRetirada.map(r => r.sistema))].sort();
    const chips = [
      ['', 'Todos'],
      ['puertas', 'Puertas'],
      ['RI', 'RI · Inmediata'],
      ['RFT', 'RFT · Fin trayecto'],
      ['RFJ', 'RFJ · Fin jornada'],
      ['fosa', 'Fosa']
    ];
    return `
      <div class="av2-toolbar">
        <button type="button" class="av2-btn av2-btn-ghost" data-act="back">‹ Volver</button>
      </div>
      <div class="av2-hero">
        <span class="av2-kicker">Consulta orientativa</span>
        <h1>Criterios de retirada a talleres</h1>
        <p class="av2-muted"><strong>RI</strong> inmediata · <strong>RFT</strong> fin de trayecto · <strong>RFJ</strong> fin de jornada. Consulta orientativa: no determina automáticamente la retirada.</p>
      </div>
      <div class="av2-card">
        <input type="search" class="av2-search" id="av2-q-ret" placeholder="Buscar avería, sistema, tipo o nota…" value="${esc(state.ret.q)}" aria-label="Buscar criterios de retirada">
        <div class="av2-filter-chips" role="group" aria-label="Filtros rápidos">
          ${chips.map(([v, t]) => `<button type="button" class="av2-chip" data-act="retchip:${v}" aria-pressed="${state.ret.chip === v}">${t}</button>`).join('')}
        </div>
        <select id="av2-sys-ret" class="av2-select" aria-label="Filtrar por sistema">
          <option value="">Todos los sistemas</option>
          ${sistemas.map(sys => `<option value="${esc(sys)}"${state.ret.sys === sys ? ' selected' : ''}>${esc(sys)}</option>`).join('')}
        </select>
      </div>
      <div id="av2-ret-filas">${renderRetiradaFilas()}</div>`;
  }

  /* ================= RENDER PRINCIPAL ================= */
  function render(y) {
    setHeaderTabs();
    let html = '';
    if (state.tab === 'documentos') {
      html = renderDocumentos();
    } else if (state.tab === 'retirada') {
      html = renderRetirada();
    } else {
      html = seriesBar() + modeToolbar() + (state.modo === 'clasica' ? renderClasica() : renderPasoGuiado());
    }
    main.innerHTML = html;
    applyClasicaFilter();
    main.focus({ preventScroll: true });
    if (typeof y === 'number') {
      scrollTo(0, y);
    } else if (state.tab === 'puertas' && state.modo === 'clasica' && state.anchor) {
      jumpToSection(state.anchor);
    } else {
      scrollTo(0, 0);
    }
    save();
  }

  function applyClasicaFilter() {
    const body = document.querySelector('#av2-clasica-body');
    const empty = document.querySelector('#av2-clasica-empty');
    if (!body || !empty) return;
    const q = state.qClasica.trim();
    let visible = 0;
    body.querySelectorAll('.av2-sec').forEach(sec => {
      const show = !q || match(sec.textContent, q);
      sec.hidden = !show;
      if (show) visible++;
    });
    empty.hidden = visible > 0;
  }

  function jumpToSection(id) {
    document.querySelectorAll('.av2-sec.highlight, .av2-subsec.highlight').forEach(el => el.classList.remove('highlight'));
    const target = document.getElementById('sec-' + id);
    if (!target) return;
    const parentSec = target.closest('.av2-sec');
    if (parentSec) parentSec.hidden = false;
    target.hidden = false;
    target.classList.add('highlight');
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    state.anchor = id;
    save();
  }

  /* ================= MODALES ================= */
  let motor3dPromesa = null;
  let visor3d = null;
  let turno3d = 0;
  let modalDepth = 0; // 0 = guía, 1 = modal (esquema/anexo/notas), 2 = visor 3D
  let modalOrigen = null; // 'ubic' | { tipo: 'anexo', id }
  let closingFromPop = false;
  let ignorePops = 0;

  function showDialogModal() {
    if (!dialog.open) {
      if (modalDepth === 0) {
        save();
        history.pushState({ av2: state, y: scrollY, depth: (history.state?.depth || 0) + 1, modal: 1 }, '', '');
        modalDepth = 1;
      }
      dialog.showModal();
    }
  }

  function mostrarEsquemaUbic() {
    modalOrigen = 'ubic';
    cerrarVisor3D();
    dialogBody.innerHTML = `<div class="av2-modal-head"><h2 id="av2-dialog-title">Localizar puerta · UT ${state.serie}</h2><button type="button" class="av2-btn av2-btn-sm" data-act="close">Cerrar ×</button></div><div class="av2-modal-body"><div id="av2-ubic"></div></div>`;
    showDialogModal();
    renderUbic();
  }

  function restaurarModalNivel1() {
    if (modalOrigen?.tipo === 'anexo') {
      const ax = anexosActivos(state.serie)[modalOrigen.id];
      if (ax) {
        openModal(ax.titulo, ax.html);
        return;
      }
    }
    mostrarEsquemaUbic();
  }

  function precargarMotor3D() {
    if (!motor3dPromesa) {
      motor3dPromesa = Promise.all([
        import('./datos/contenidos.mjs'),
        import('./planos/catalogo.mjs'),
        import('./planos/escena.mjs')
      ]).then(async ([{ leerContenido }, { crearCatalogo }, { abrirEscena }]) => {
        const [datos, fichas] = await Promise.all([leerContenido('trenes'), leerContenido('biblioteca')]);
        return { datos, catalogo: crearCatalogo(datos, fichas), abrirEscena };
      }).catch(err => {
        motor3dPromesa = null;
        throw err;
      });
    }
    return motor3dPromesa;
  }

  function cerrarVisor3D() {
    turno3d++;
    if (visor3d) {
      clearTimeout(visor3d.timer);
      try { visor3d.escena?.cerrar(); } catch {}
      visor3d = null;
    }
    dialog.classList.remove('av2-dialog-3d', 'av2-dialog-quick');
  }

  function openModal(title, html) {
    cerrarVisor3D();
    dialogBody.innerHTML = `<div class="av2-modal-head"><h2 id="av2-dialog-title">${title}</h2><button type="button" class="av2-btn av2-btn-sm" data-act="close">Cerrar ×</button></div><div class="av2-modal-body">${html}</div>`;
    showDialogModal();
  }

  let ubic = null;
  const PUERTAS_TIRADOR_M = new Set(['P2', 'P3', 'P6']);
  const PUERTAS_TIRADOR_NR = new Set(['P1', 'P4', 'P5']);

  function esquemaCoche(car, size) {
    const esM = car.startsWith('M');
    const semi2 = car === 'N4' || car === 'M3';
    const top = semi2 ? ['P5', 'P3', 'P1'] : ['P2', 'P4', 'P6'];
    const bottom = semi2 ? ['P6', 'P4', 'P2'] : ['P1', 'P3', 'P5'];
    const tiradores = esM ? PUERTAS_TIRADOR_M : PUERTAS_TIRADOR_NR;
    const pmrCol = car === 'M1' ? 0 : car === 'M3' ? 2 : -1;
    const vecinos = {
      M1: ['Cabina', 'N2 →'],
      N2: ['← M1', size === 5 ? 'R5 →' : 'N4 →'],
      R5: ['← N2', 'N4 →'],
      N4: [size === 5 ? '← R5' : '← N2', 'M3 →'],
      M3: ['← N4', 'Cabina']
    };
    const [leftLabel, rightLabel] = vecinos[car] || ['', ''];
    return { esM, top, bottom, tiradores, pmrCol, leftLabel, rightLabel };
  }

  function openTrenModal() {
    modalOrigen = 'ubic';
    ubic = { size: state.serie === '500' ? 0 : state.serie === '550' ? 4 : 5, car: '', door: '' };
    precargarMotor3D().catch(() => {});
    openModal('Localizar puerta · UT ' + state.serie, `<div id="av2-ubic"></div>`);
    renderUbic();
  }

  let pupitre3dPromesa = null;
  function precargarPupitre3D() {
    if (!pupitre3dPromesa) {
      pupitre3dPromesa = import('./averias2-pupitre3d.mjs').catch(err => {
        pupitre3dPromesa = null;
        throw err;
      });
    }
    return pupitre3dPromesa;
  }

  function openPupitreRapido(elementoId = 'piloto-puertas') {
    if (!dialog.open) {
      save();
      history.pushState({ av2: state, y: scrollY, depth: (history.state?.depth || 0) + 1, modal: 1 }, '', '');
      modalDepth = 1;
    } else if (modalDepth < 2) {
      history.pushState({ av2: state, y: scrollY, depth: (history.state?.depth || 0) + 1, modal: 2 }, '', '');
      modalDepth = 2;
    }
    cerrarVisor3D();
    dialog.classList.add('av2-dialog-quick');
    const notaSerie = state.serie !== '500' ? ' <span class="av2-muted" style="font-weight:500">· ref. UT 500</span>' : '';
    dialogBody.innerHTML = `
      <div class="av2-modal-head">
        <h2 id="av2-dialog-title">Piloto PUERTAS${notaSerie}</h2>
        <button type="button" class="av2-btn av2-btn-sm" data-act="v3d-cerrar" aria-label="Cerrar">Cerrar ×</button>
      </div>
      <div class="av2-modal-body av2-modal-body-3d">
        <div class="av2-3d-stage">
          <div id="av2-quick-lienzo" class="av2-quick-lienzo">Cargando pupitre…</div>
        </div>
      </div>`;
    if (!dialog.open) dialog.showModal();
    const actual = ++turno3d;
    const marco = document.querySelector('#av2-quick-lienzo');
    precargarPupitre3D().then(({ abrirPupitreRapido }) =>
      abrirPupitreRapido({ marco, elementoId, sigueVigente: () => actual === turno3d && dialog.open })
    ).then(escena => {
      if (!escena) return;
      if (actual !== turno3d || !dialog.open) { escena.cerrar(); return; }
      visor3d = { escena, timer: null, turno: actual, aislado: true };
    }).catch(err => {
      if (actual !== turno3d) return;
      console.error(err);
      if (marco) marco.textContent = 'Vista 3D no disponible. Comprueba WebGL.';
    });
  }

  let cuadro3dPromesa = null;
  function precargarCuadro3D() {
    if (!cuadro3dPromesa) {
      cuadro3dPromesa = import('./averias2-cuadro3d.mjs').catch(err => {
        cuadro3dPromesa = null;
        throw err;
      });
    }
    return cuadro3dPromesa;
  }

  function openCuadro3D(modeloId, accion = 'desbloqueo') {
    const serieCuadro = modeloId === 'desbloqueo-puertas-600' ? '600' : state.serie;
    const nombres = {
      desbloqueo: 'Desbloqueo',
      rearme: 'Rearme',
      condena: 'Condena eléctrica'
    };
    const titulo = `${nombres[accion] || 'Cuadro de desbloqueo'} · UT ${serieCuadro}`;
    if (!dialog.open) {
      save();
      history.pushState({ av2: state, y: scrollY, depth: (history.state?.depth || 0) + 1, modal: 1 }, '', '');
      modalDepth = 1;
    } else if (modalDepth < 2) {
      history.pushState({ av2: state, y: scrollY, depth: (history.state?.depth || 0) + 1, modal: 2 }, '', '');
      modalDepth = 2;
    }
    cerrarVisor3D();
    dialog.classList.add('av2-dialog-3d');
    dialogBody.innerHTML = `
      <div class="av2-modal-head">
        <h2 id="av2-dialog-title">${esc(titulo)}</h2>
      </div>
      <div class="av2-modal-body av2-modal-body-3d">
        <div class="av2-3d-stage">
          <div id="av2-3d-paso" class="av2-3d-paso" aria-live="polite"></div>
          <div id="av2-3d-lienzo" class="av2-3d-lienzo">Cargando vista 3D…</div>
          <div class="av2-3d-controls">
            <div class="av2-3d-actions">
              <button type="button" class="av2-btn av2-btn-sm" data-act="v3d-cuadro-repetir">Volver a empezar</button>
            </div>
            <button type="button" class="av2-3d-close" data-act="v3d-cerrar">Cerrar</button>
          </div>
        </div>
      </div>`;
    if (!dialog.open) dialog.showModal();
    const actual = ++turno3d;
    const marco = document.querySelector('#av2-3d-lienzo');
    const pasoEl = document.querySelector('#av2-3d-paso');
    precargarCuadro3D().then(({ abrirCuadro3D }) => {
      if (actual !== turno3d || !dialog.open || !marco) return;
      marco.textContent = '';
      const escena = abrirCuadro3D({
        marco,
        serie: serieCuadro,
        accion,
        onPaso: txt => { if (actual === turno3d && pasoEl) pasoEl.textContent = txt; }
      });
      visor3d = { escena, timer: null, turno: actual, aislado: true };
    }).catch(err => {
      if (actual !== turno3d) return;
      console.error(err);
      if (marco) marco.textContent = 'Vista 3D no disponible. Comprueba WebGL y vuelve a intentarlo.';
    });
  }

  function openPuerta3D(repetir = false) {
    if (!ubic?.size || !ubic?.car || !ubic?.door) return;
    const { size, car, door } = ubic;
    if (!repetir) {
      if (modalDepth === 0) {
        save();
        history.pushState({ av2: state, y: scrollY, depth: (history.state?.depth || 0) + 1, modal: 1 }, '', '');
        modalDepth = 1;
      }
      if (modalDepth < 2) {
        history.pushState({ av2: state, y: scrollY, depth: (history.state?.depth || 0) + 1, modal: 2 }, '', '');
        modalDepth = 2;
      }
    }
    cerrarVisor3D();
    dialog.classList.add('av2-dialog-3d');
    dialogBody.innerHTML = `
      <div class="av2-modal-head">
        <h2 id="av2-dialog-title">UT ${state.serie} · ${car} · ${door}</h2>
      </div>
      <div class="av2-modal-body av2-modal-body-3d">
        <div class="av2-3d-stage">
          <div id="av2-3d-lienzo" class="av2-3d-lienzo">Cargando vista 3D…</div>
          <div id="av2-3d-etiquetas" class="av2-3d-etiquetas" aria-hidden="true"></div>
          <div class="av2-3d-controls">
            <div class="av2-3d-actions">
              <button type="button" class="av2-btn av2-btn-sm" data-act="v3d-voltear" id="av2-3d-voltear" hidden>Voltear coche</button>
              <button type="button" class="av2-btn av2-btn-sm" data-act="v3d-repetir">Repetir</button>
            </div>
            <button type="button" class="av2-3d-close" data-act="volver-esquema">Cerrar</button>
          </div>
        </div>
      </div>`;
    showDialogModal();
    lanzarEscenaPuerta3D(size, car, door);
  }

  async function lanzarEscenaPuerta3D(size, car, door) {
    const actual = ++turno3d;
    const marco = document.querySelector('#av2-3d-lienzo');
    const etiquetasContenedor = document.querySelector('#av2-3d-etiquetas');
    try {
      const { datos, catalogo, abrirEscena } = await precargarMotor3D();
      if (actual !== turno3d || !dialog.open || !marco) return;
      const unidad = catalogo.unidades.get('ut' + state.serie + '-' + size);
      const cocheId = 'ut' + state.serie + '-' + car.toLowerCase();
      const elementoId = cocheId + '-' + door.toLowerCase();
      if (!unidad || !catalogo.montajes.has(elementoId)) {
        marco.textContent = 'No se encontró esta puerta en el modelo 3D.';
        return;
      }
      marco.textContent = '';
      const escena = abrirEscena({ datos, catalogo, unidad, aislado: null, marco, etiquetasContenedor });
      escena.destacar(elementoId);
      visor3d = { escena, timer: null, turno: actual, aislado: false };
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (actual !== turno3d || visor3d?.escena !== escena || !dialog.open) return;
        visor3d.timer = setTimeout(() => {
          if (actual !== turno3d || visor3d?.escena !== escena || !dialog.open) return;
          visor3d.timer = null;
          escena.cambiarComposicion(unidad, cocheId, elementoId);
          escena.encuadrarCambio();
          escena.destacar(elementoId);
          visor3d.aislado = true;
          const btnVoltear = document.querySelector('#av2-3d-voltear');
          if (btnVoltear) btnVoltear.hidden = false;
        }, 850);
      }));
    } catch (err) {
      if (actual !== turno3d) return;
      console.error(err);
      if (marco) marco.textContent = 'Vista 3D no disponible. Comprueba WebGL y vuelve a intentarlo.';
    }
  }

  function renderUbic() {
    const box = document.querySelector('#av2-ubic');
    if (!box) return;
    const { size, car, door } = ubic;
    const coches = size === 5 ? ['M1', 'N2', 'R5', 'N4', 'M3'] : ['M1', 'N2', 'N4', 'M3'];
    const unidad = 'ut' + state.serie + '-' + size;
    const elemento = 'ut' + state.serie + '-' + car.toLowerCase() + '-' + door.toLowerCase();

    let schemeHtml = '';
    if (car) {
      const cfg = esquemaCoche(car, size);
      const cabClass = car === 'M1' ? ' av2-car-cab-left' : car === 'M3' ? ' av2-car-cab-right' : '';
      const doorBtn = p => {
        const hasTirador = cfg.tiradores.has(p);
        const label = `Puerta ${p}${hasTirador ? ' · con tirador de emergencia' : ''}`;
        return `<button type="button" class="av2-door-btn" data-act="udoor:${p}" aria-pressed="${p === door}" aria-label="${label}">
          <span>${p}</span>
          ${hasTirador ? `<span class="av2-emerg-dot" aria-hidden="true"></span>` : ''}
        </button>`;
      };
      const aisleCells = [0, 1, 2].map(col =>
        col === cfg.pmrCol
          ? `<div class="av2-car-aisle-cell"><span class="av2-pmr-zone">PMR</span></div>`
          : `<div class="av2-car-aisle-cell" aria-hidden="true"></div>`
      ).join('');
      schemeHtml = `
        <p><strong>Puerta · ${car}</strong></p>
        <div class="av2-car-scheme${cabClass}" role="group" aria-label="Esquema del coche ${car}">
          <div class="av2-car-ends">
            <span class="av2-car-end">${cfg.leftLabel}</span>
            <span class="av2-car-badge">${car}</span>
            <span class="av2-car-end">${cfg.rightLabel}</span>
          </div>
          <div class="av2-car-body">
            ${cfg.top.map(doorBtn).join('')}
            ${aisleCells}
            ${cfg.bottom.map(doorBtn).join('')}
          </div>
        </div>
        <div class="av2-scheme-legend">
          <span class="av2-legend-item"><span class="av2-emerg-dot" aria-hidden="true"></span>Tirador de emergencia</span>
          ${cfg.esM ? `<span class="av2-legend-item"><span class="av2-pmr-swatch" aria-hidden="true"></span>Zona PMR (P1–P2)</span>` : ''}
        </div>`;
    }

    box.innerHTML =
      (state.serie === '500'
        ? `<p><strong>Composición</strong></p><div class="av2-train-row">` +
          `<button type="button" data-act="usize:4" aria-pressed="${size === 4}">4 coches</button>` +
          `<button type="button" data-act="usize:5" aria-pressed="${size === 5}">5 coches</button></div>`
        : '') +
      (size
        ? `<p><strong>Coche</strong></p><div class="av2-train-row">` +
          coches.map(c => `<button type="button" data-act="ucar:${c}" aria-pressed="${c === car}">${c}</button>`).join('') +
          `</div>`
        : '') +
      schemeHtml +
      (door
        ? `<p style="margin-top:14px"><button type="button" class="av2-btn av2-btn-primary av2-btn-full" data-act="ver3d-puerta">Ver ${car} · ${door} en 3D</button></p>`
        : `<p class="av2-muted">${!size ? 'Selecciona la composición' : !car ? 'Selecciona un coche' : 'Pulsa una puerta en el esquema'} para verla en 3D.</p>`);
  }

  /* ================= EVENTOS ================= */
  main.addEventListener('input', e => {
    const { id, value } = e.target;
    if (id === 'av2-q-clasica') {
      state.qClasica = value;
      applyClasicaFilter();
      save();
    } else if (id === 'av2-q-codigos') {
      state.qCodigos = value;
      const box = document.querySelector('#av2-codigos-lista');
      if (box) box.innerHTML = renderCodigosLista();
      save();
    } else if (id === 'av2-q-docs') {
      state.qDocs = value;
      const box = document.querySelector('#av2-docs-lista');
      if (box) box.innerHTML = renderDocumentoCards(value);
      save();
    } else if (id === 'av2-q-ret') {
      state.ret.q = value;
      const box = document.querySelector('#av2-ret-filas');
      if (box) box.innerHTML = renderRetiradaFilas();
      save();
    }
  });

  main.addEventListener('change', e => {
    if (e.target.id === 'av2-sys-ret') {
      state.ret.sys = e.target.value;
      const box = document.querySelector('#av2-ret-filas');
      if (box) box.innerHTML = renderRetiradaFilas();
      save();
    }
  });

  document.querySelector('#av2').addEventListener('click', e => {
    if (e.target.closest('a[href]')) save();
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const [act, arg1, arg2] = btn.dataset.act.split(':');

    if (act === 'tema') {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem('metroedu.theme', next); } catch {}
      return;
    }
    if (act === 'close') { dialog.close(); return; }
    if (act === 'tren') { openTrenModal(); return; }
    if (act === 'ver3d-puerta') { openPuerta3D(); return; }
    if (act === 'volver-esquema') {
      if (modalDepth === 2) {
        history.back();
      } else {
        restaurarModalNivel1();
      }
      return;
    }
    if (act === 'v3d-cerrar') {
      if (modalDepth === 2) history.back();
      else dialog.close();
      return;
    }
    if (act === 'ver-pupitre') { openPupitreRapido(arg1 || 'piloto-puertas'); return; }
    if (act === 'v3d-cuadro-repetir') { visor3d?.escena?.repetir?.(); return; }
    if (act === 'v3d-encuadrar') { visor3d?.escena?.orientar('libre'); return; }
    if (act === 'v3d-voltear') { if (visor3d?.aislado) visor3d.escena.voltearCoche(); return; }
    if (act === 'v3d-repetir') { openPuerta3D(true); return; }
    if (act === 'usize') { ubic = { size: Number(arg1), car: '', door: '' }; renderUbic(); return; }
    if (act === 'ucar') { ubic = { ...ubic, car: arg1, door: '' }; renderUbic(); return; }
    if (act === 'udoor') { ubic = { ...ubic, door: arg1 }; renderUbic(); return; }
    if (act === 'modelo3d') {
      openCuadro3D(arg1, arg2 || 'desbloqueo');
      return;
    }
    if (act === 'anexo') {
      const ax = anexosActivos(state.serie)[arg1];
      if (ax) {
        modalOrigen = { tipo: 'anexo', id: arg1 };
        precargarCuadro3D().catch(() => {});
        openModal(ax.titulo, ax.html);
      }
      return;
    }
    if (act === 'notas-ret') {
      const html = notasRetirada.slice(1).map((n, i) => `<h3>Nota ${i + 1}</h3><p>${esc(n)}</p>`).join('');
      openModal('Notas de retirada', html);
      return;
    }
    if (act === 'jump') {
      if (dialog.open) dialog.close();
      jumpToSection(arg1);
      return;
    }
    if (act === 'tipocod') {
      state.tipoCodigos = arg1;
      document.querySelectorAll('[data-act^="tipocod:"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.act === 'tipocod:' + arg1)));
      const box = document.querySelector('#av2-codigos-lista');
      if (box) box.innerHTML = renderCodigosLista();
      save();
      return;
    }
    if (act === 'retchip') {
      state.ret.chip = arg1;
      document.querySelectorAll('[data-act^="retchip:"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.act === 'retchip:' + arg1)));
      const box = document.querySelector('#av2-ret-filas');
      if (box) box.innerHTML = renderRetiradaFilas();
      save();
      return;
    }

    if (dialog.open) {
      closingFromPop = true;
      modalDepth = 0;
      dialog.close();
      closingFromPop = false;
    }
    if (act === 'back') {
      if (history.state?.depth) { history.back(); return; }
      state.tab = 'documentos';
      render();
      return;
    }

    if (act === 'serie' && arg1 === state.serie) return;
    if (act === 'modo' && arg1 === state.modo) return;
    push();
    switch (act) {
      case 'inicio':
        state = initialState(state.serie);
        render(0);
        break;
      case 'tab':
        state.tab = arg1;
        state.anchor = '';
        render(0);
        break;
      case 'serie':
        state.serie = arg1;
        state.step = 'inicio';
        state.trail = [];
        state.qCodigos = '';
        state.tipoCodigos = '';
        state.anchor = '';
        render(0);
        break;
      case 'modo':
        state.modo = arg1;
        state.anchor = arg1 === 'clasica' ? (D.guiada(state.serie)[state.step]?.sec || '') : '';
        render(arg1 === 'clasica' && state.anchor ? undefined : 0);
        break;
      case 'go-inicio':
        state.tab = 'puertas';
        state.modo = 'guiada';
        state.step = 'inicio';
        state.trail = [];
        render(0);
        break;
      case 'go': {
        const label = decodeURIComponent(arg2 || arg1);
        state.trail.push({ step: state.step, label });
        state.step = arg1;
        render(0);
        break;
      }
      case 'undo': {
        const idx = Number(arg1);
        state.step = state.trail[idx]?.step || 'inicio';
        state.trail = state.trail.slice(0, idx);
        render(0);
        break;
      }
      case 'ver-clasica':
        state.tab = 'puertas';
        state.modo = 'clasica';
        state.anchor = arg1 || 's3';
        render();
        break;
      case 'clasica':
        state.tab = 'puertas';
        state.modo = 'clasica';
        state.serie = arg1 || state.serie;
        state.anchor = '';
        state.qClasica = '';
        state.qCodigos = '';
        state.tipoCodigos = '';
        render(0);
        break;
      case 'ir-codigos':
        state.tab = 'puertas';
        state.modo = 'clasica';
        state.anchor = state.serie === '600' ? 'anexo7' : 'anexo5';
        render();
        break;
      case 'retirada':
        state.tab = 'retirada';
        state.ret = { q: '', chip: arg1 === 'puertas' ? 'puertas' : '', sys: '' };
        render(0);
        break;
    }
  });

  dialog.addEventListener('cancel', e => {
    if (modalDepth === 2) {
      e.preventDefault();
      history.back();
    }
  });

  dialog.addEventListener('click', e => {
    if (e.target === dialog) {
      if (modalDepth === 2) history.back();
      else dialog.close();
    }
  });

  dialog.addEventListener('close', () => {
    cerrarVisor3D();
    if (!closingFromPop && modalDepth > 0) {
      const steps = modalDepth;
      modalDepth = 0;
      ignorePops++;
      history.go(-steps);
    }
  });

  window.addEventListener('pagehide', save);

  window.addEventListener('popstate', e => {
    if (ignorePops > 0) {
      ignorePops--;
      return;
    }
    if (modalDepth === 2 && dialog.open) {
      modalDepth = 1;
      restaurarModalNivel1();
      return;
    }
    if (modalDepth === 1 && dialog.open) {
      modalDepth = 0;
      closingFromPop = true;
      dialog.close();
      closingFromPop = false;
      return;
    }
    if (dialog.open) {
      modalDepth = 0;
      closingFromPop = true;
      dialog.close();
      closingFromPop = false;
    }
    state = e.state?.av2 || initialState('500');
    render(e.state?.y ?? 0);
  });

  render(history.state?.y);
})();
