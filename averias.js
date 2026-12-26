/* Averías · Controlador de Puertas (Guiada y Clásica fiel al PDF), Documentos, Pendientes y Criterios de retirada */
(() => {
  'use strict';

  const D = window.AV2_DATOS;
  const avVersion = (() => {
    try { return new URL(document.currentScript?.src || '', location.href).search; }
    catch { return ''; }
  })();
  const main = document.querySelector('#av2-main');
  const dialog = document.querySelector('#av2-dialog');
  const dialogBody = document.querySelector('#av2-dialog-body');
  const tabPuertas = document.querySelector('#av2-tab-puertas');
  const tabDocs = document.querySelector('#av2-tab-docs');
  const esDemo = () => Boolean(window.MetroEduDemo || window.__METROEDU_DEMO__);
  const tabPend = esDemo() ? null : document.querySelector('#av2-tab-pendientes');
  if (esDemo()) document.querySelector('#av2-tab-pendientes')?.remove();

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
  const DESTACADOS_KEY = 'metroedu.pendientes.destacados';

  function leerDestacados() {
    try {
      const raw = localStorage.getItem(DESTACADOS_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(arr) ? arr.filter(x => typeof x === 'string') : []);
    } catch {
      return new Set();
    }
  }

  function guardarDestacados(set) {
    try {
      localStorage.setItem(DESTACADOS_KEY, JSON.stringify([...set]));
    } catch {}
  }

  function alternarDestacado(id) {
    const set = leerDestacados();
    if (set.has(id)) set.delete(id);
    else set.add(id);
    guardarDestacados(set);
  }

  const initialState = (serie = '500') => ({
    tab: 'puertas',       // 'puertas' | 'documentos' | 'retirada' | 'manual' | 'codigos' | 'pendientes'
    modo: 'guiada',       // 'guiada' | 'clasica'
    serie,                // '500' | '550' | '600'
    manualSerie: '500',   // '500' | '600'
    qManual: '',
    codigosTema: '',      // '' | 'puertas'
    step: 'inicio',
    trail: [],            // [{step, label}]
    anchor: '',
    qClasica: '',
    qCodigos: '',
    tipoCodigos: '',
    qDocs: '',
    qPend: '',
    catPend: '',
    ambPend: 'averias',   // 'all' | 'aula' | 'averias'
    ret: { q: '', chip: '', sys: '' }
  });

  let state = initialState('500');
  const params = new URLSearchParams(location.search);
  if (SERIES.includes(params.get('serie'))) state.serie = params.get('serie');
  if (['guiada', 'clasica'].includes(params.get('modo'))) state.modo = params.get('modo');
  const vistasPermitidas = esDemo()
    ? ['puertas', 'documentos', 'retirada', 'manual', 'codigos']
    : ['puertas', 'documentos', 'retirada', 'manual', 'codigos', 'pendientes'];
  if (vistasPermitidas.includes(params.get('vista'))) state.tab = params.get('vista');
  if (esDemo() && state.tab === 'pendientes') state.tab = 'puertas';
  if (params.get('filtro') === 'puertas') state.ret.chip = 'puertas';
  if (history.state?.av2) state = history.state.av2;

  history.scrollRestoration = 'manual';
  const save = () => history.replaceState({ av2: state, y: scrollY, depth: history.state?.depth || 0 }, '');
  const push = () => { save(); history.pushState({ depth: (history.state?.depth || 0) + 1 }, '', ''); };

  const docMeta = serie => serie === '600'
    ? { code: '13-MM-PR-121', ver: 'Versión 5', fecha: '19/10/2023', pp: '35 pp.', label: 'UT 600', anexos: D.ANEXOS_600, sys: 'COSMOS' }
    : { code: '98-MM-PR-083', ver: 'Versión 12', fecha: '19/10/2023', pp: '31 pp.', label: 'UT ' + serie, anexos: D.ANEXOS_500, sys: 'TIM' };

  const anexosActivos = (serie = state.serie) => docMeta(serie).anexos;

  const codigosDe = serie => serie === '600' ? D.COSMOS_600 : serie === '550' ? D.TIM_550 : D.TIM_500;

  function setHeaderTabs() {
    const isDocs = state.tab === 'documentos' || state.tab === 'retirada' || state.tab === 'manual' || state.tab === 'codigos';
    const isPend = state.tab === 'pendientes';
    tabPuertas.setAttribute('aria-pressed', String(!isDocs && !isPend));
    tabDocs.setAttribute('aria-pressed', String(isDocs));
    tabPend?.setAttribute('aria-pressed', String(isPend));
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
      { to: 'ninguna_abre', icon: '⊞', cls: 'crit', t: 'No abre ninguna puerta', s: 'Todo un lado de la UT o un coche completo' },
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
          const ax = docMeta(state.serie).anexos[id];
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
          ${nodo.sec ? `<button type="button" class="av2-btn av2-btn-ghost" data-act="ver-clasica:${nodo.sec}">Ver en Clásica ›</button>` : '<span></span>'}
          <button type="button" class="av2-btn av2-btn-sm" data-act="go-inicio">Nueva consulta</button>
        </div>
      </article>`;
  }

  /* ================= BUSCADOR DE CÓDIGOS (TIM / COSMOS) ================= */
  function filtrarCodigos() {
    const base = codigosDe(state.serie).map(item => ({ ...item, tema: 'puertas' }));
    return base.filter(item => {
      if (state.codigosTema && item.tema !== state.codigosTema) return false;
      if (state.tipoCodigos && item.tipo !== state.tipoCodigos) return false;
      return match([item.tema, item.tipo, item.codigo, item.desc, item.rec || '', item.provoca || '', item.desaparece || ''].join(' '), state.qCodigos);
    });
  }

  function renderCodigosLista() {
    const seis = state.serie === '600';
    const total = codigosDe(state.serie).length;
    const lista = filtrarCodigos();
    const head = `<div class="av2-controls-row" style="justify-content:space-between;margin-top:8px">
      <strong role="status">${lista.length} de ${total} códigos</strong>
    </div>`;
    if (!lista.length) return head + `<p class="av2-muted">No hay códigos que coincidan con el filtro.</p>`;
    return head + `<div class="av2-codes-wrap">` + lista.map(item => `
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

  function renderCodigos() {
    const seis = state.serie === '600';
    const sys = seis ? 'COSMOS' : 'TIM';
    const cosmosLegend = seis ? `
      <div class="av2-cosmos-legend" style="margin-bottom:10px">
        <span class="av2-cosmos-pill"><span class="av2-swatch x">X</span> Avería</span>
        <span class="av2-cosmos-pill"><span class="av2-swatch green"></span> Abierta / No cierra</span>
        <span class="av2-cosmos-pill"><span class="av2-swatch yellow"></span> Desbloqueada</span>
        <span class="av2-cosmos-pill"><span class="av2-swatch q">?</span> No comunica</span>
        <span class="av2-cosmos-pill"><span class="av2-swatch blue"></span> Condenada</span>
      </div>` : '';
    return `
      <div class="av2-toolbar" style="justify-content:space-between;flex-wrap:wrap;gap:8px">
        <button type="button" class="av2-btn av2-btn-ghost" data-act="back">‹ Volver</button>
        <div class="av2-seg" role="group" aria-label="Serie de tren">
          ${SERIES.map(s => `<button type="button" data-act="cserie:${s}" aria-pressed="${state.serie === s}">UT ${s}</button>`).join('')}
        </div>
      </div>
      <div class="av2-hero">
        <span class="av2-kicker">Códigos de cabina · UT ${state.serie} (${sys})</span>
        <h1>Códigos de averías (${sys})</h1>
        <p class="av2-muted">Buscador filtrable por serie, temática y tipo de aviso. Actualmente disponible la temática <strong>Puertas</strong>; se irán añadiendo el resto de sistemas.</p>
      </div>
      ${cosmosLegend}
      <div class="av2-card">
        <input type="search" class="av2-search" id="av2-q-codigos" placeholder="Filtrar código, texto o recomendación…" value="${esc(state.qCodigos)}" aria-label="Filtrar códigos ${sys}">
        <div class="av2-filter-chips" role="group" aria-label="Filtrar por temática" style="margin-bottom:6px">
          <button type="button" class="av2-chip" data-act="codtema:" aria-pressed="${!state.codigosTema}">Todas las temáticas</button>
          <button type="button" class="av2-chip" data-act="codtema:puertas" aria-pressed="${state.codigosTema === 'puertas'}">Puertas</button>
        </div>
        <div class="av2-filter-chips" role="group" aria-label="Filtrar por tipo de aviso">
          ${[['', 'Todos'], ['B', 'Tipo B'], ['A', 'Tipo A'], ...(seis ? [] : [['S', 'Tipo S']])].map(([v, t]) =>
            `<button type="button" class="av2-chip" data-act="tipocod:${v}" aria-pressed="${state.tipoCodigos === v}">${t}</button>`
          ).join('')}
        </div>
      </div>
      <div id="av2-codigos-lista">${renderCodigosLista()}</div>`;
  }

  /* ================= VISTA CLÁSICA (MANUAL OFICIAL · 4. PUERTAS) ================= */
  function renderClasica() {
    const key = state.serie === '600' ? '600' : '500';
    const bloque = D.MANUAL_AVERIAS?.[key];
    if (!bloque) return `<p class="av2-muted">Manual no disponible.</p>`;
    const indicePuertas = bloque.indice.filter(it => it.id && it.id.startsWith('4-'));
    const tocHtml = indicePuertas.map(it => {
      const pad = it.nivel > 1 ? ` style="padding-left:${8 + (it.nivel - 1) * 16}px"` : '';
      return `<button type="button"${pad} data-act="jump:${it.id}">${esc(it.t)}</button>`;
    }).join('');
    const seccionesHtml = bloque.secciones.map(s => `
      <section id="csec-${s.id}" class="av2-sec">
        <div class="av2-sec-head"><h${s.nivel}>${esc(s.titulo)}</h${s.nivel}></div>
        ${s.html.replaceAll('data-act="mjump:', 'data-act="jump:')}
      </section>`).join('');
    return `
      <div class="av2-doc-meta">
        <span><strong>Manual oficial · ${esc(bloque.titulo)}</strong></span>
        <span>4. Puertas</span>
      </div>

      <div class="av2-controls-row">
        <input type="search" class="av2-search" id="av2-q-clasica" placeholder="Buscar en 4. Puertas (p. ej. 1Q109, desbloqueo, capota)…" value="${esc(state.qClasica)}" aria-label="Buscar en 4. Puertas">
      </div>

      <details class="av2-toc">
        <summary>Índice de 4. Puertas · ${esc(bloque.titulo)}</summary>
        <div class="av2-toc-list">${tocHtml}</div>
      </details>

      <div id="av2-clasica-body">${seccionesHtml}</div>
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

  /* ================= MANUAL DE ACTUACIÓN ANTE AVERÍAS (DOCUMENTOS) ================= */
  function renderManual() {
    const key = state.manualSerie === '600' ? '600' : '500';
    const bloque = D.MANUAL_AVERIAS?.[key];
    if (!bloque) return `<p class="av2-muted">Manual no disponible.</p>`;
    const indiceHtml = bloque.indice.map(it => {
      const pad = it.nivel ? ` style="padding-left:${8 + it.nivel * 16}px"` : '';
      if (it.pendiente) {
        return `<div class="av2-toc-item-pend"${pad}><span>${esc(it.t)}</span><span class="av2-toc-pend-tag">Pendiente</span></div>`;
      }
      return `<button type="button"${pad} data-act="mjump:${it.id}">${esc(it.t)}</button>`;
    }).join('');
    const seccionesHtml = bloque.secciones.map(s => `
      <section id="msec-${s.id}" class="av2-sec">
        <div class="av2-sec-head"><h${s.nivel}>${esc(s.titulo)}</h${s.nivel}></div>
        ${s.html}
      </section>`).join('');
    return `
      <div class="av2-toolbar" style="justify-content:space-between;flex-wrap:wrap;gap:8px">
        <button type="button" class="av2-btn av2-btn-ghost" data-act="back">‹ Volver</button>
        <div class="av2-seg" role="group" aria-label="Serie del manual">
          <button type="button" data-act="mserie:500" aria-pressed="${key === '500'}">UT 500-550</button>
          <button type="button" data-act="mserie:600" aria-pressed="${key === '600'}">UT 600</button>
        </div>
      </div>
      <div class="av2-hero">
        <span class="av2-kicker">Manual de actuación ante averías · ${esc(bloque.titulo)}</span>
        <h1>4. Puertas</h1>
        <p class="av2-muted">Índice completo del manual por series. Por ahora está disponible la sección 4 (Puertas); el resto de capítulos se incorporará progresivamente.</p>
      </div>
      <div class="av2-controls-row">
        <input type="search" class="av2-search" id="av2-q-manual" placeholder="Buscar en 4. Puertas (p. ej. 1Q109, desbloqueo, capota)…" value="${esc(state.qManual)}" aria-label="Buscar en el manual">
      </div>
      <details class="av2-toc" open>
        <summary>Índice del manual · ${esc(bloque.titulo)}</summary>
        <div class="av2-toc-list">${indiceHtml}</div>
      </details>
      <div id="av2-manual-body">${seccionesHtml}</div>
      <p id="av2-manual-empty" class="av2-muted" hidden>No hay apartados de 4. Puertas que coincidan con tu búsqueda.</p>`;
  }

  function applyManualFilter() {
    const body = document.querySelector('#av2-manual-body');
    const empty = document.querySelector('#av2-manual-empty');
    if (!body || !empty) return;
    const q = (state.qManual || '').trim();
    let visible = 0;
    body.querySelectorAll('.av2-sec').forEach(sec => {
      const show = !q || match(sec.textContent, q);
      sec.hidden = !show;
      if (show) visible++;
    });
    empty.hidden = visible > 0;
  }

  function jumpToManualSection(id) {
    document.querySelectorAll('#av2-manual-body .av2-sec.highlight').forEach(el => el.classList.remove('highlight'));
    const targetId = id === '4' ? 'msec-4-1' : 'msec-' + id;
    const target = document.getElementById(targetId);
    if (!target) return;
    target.hidden = false;
    target.classList.add('highlight');
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ================= PENDIENTES (UNIFICADO CON REVISIONES DEL AULA) ================= */
  let pendientesData = null;
  let pendientesPromesa = null;
  function cargarPendientes() {
    if (esDemo()) return Promise.resolve([]);
    if (!pendientesPromesa) {
      pendientesPromesa = import('./datos/revisiones.mjs' + avVersion).then(({ revisiones }) => {
        pendientesData = revisiones || [];
        if (state.tab === 'pendientes') {
          render(scrollY);
        }
        return pendientesData;
      }).catch(err => {
        console.error(err);
        pendientesPromesa = null;
        return [];
      });
    }
    return pendientesPromesa;
  }

  function filtrarPendientes() {
    const todos = pendientesData || [];
    return todos.filter(item => {
      if (state.ambPend !== 'all' && item.ambito !== 'comun' && item.ambito !== state.ambPend) return false;
      if (state.catPend && item.categoria !== state.catPend) return false;
      return match([item.codigo || '', item.categoria, item.series, item.titulo, item.meta || '', item.detalle || '', item.estado].join(' '), state.qPend);
    });
  }

  function renderPendientesLista() {
    if (!pendientesData) return `<p class="av2-muted">Cargando lista unificada de pendientes…</p>`;
    const total = pendientesData.length;
    const destacados = leerDestacados();
    const filtrados = filtrarPendientes();
    const lista = [
      ...filtrados.filter(item => destacados.has(item.id)),
      ...filtrados.filter(item => !destacados.has(item.id))
    ];
    const ambLabel = a => a === 'aula' ? 'Aula y 3D' : a === 'averias' ? 'Averías' : 'Común';
    const head = `<div class="av2-controls-row" style="justify-content:space-between;margin-top:8px">
      <strong role="status">${lista.length} de ${total} elementos</strong>
    </div>`;
    if (!lista.length) return head + `<p class="av2-muted">No hay pendientes que coincidan con el filtro.</p>`;
    return head + lista.map(item => {
      const esDest = destacados.has(item.id);
      return `
      <article class="av2-doc-card${esDest ? ' av2-pend-destacado' : ''}" id="pend-${esc(item.id)}">
        <div class="av2-doc-card-head">
          <span class="av2-doc-code">${item.codigo ? esc(item.codigo) + ' · ' : ''}${esc(item.categoria)} · ${ambLabel(item.ambito)}</span>
          <div class="av2-pend-head-actions">
            <span class="av2-status-pill pending">${esc(item.estado)}</span>
            <button type="button" class="av2-star-btn" data-act="pendstar:${esc(item.id)}" aria-pressed="${esDest}" aria-label="${esDest ? 'Quitar de destacados' : 'Destacar pendiente'}" title="${esDest ? 'Quitar de destacados' : 'Destacar'}">${esDest ? '★' : '☆'}</button>
          </div>
        </div>
        <h2>${esc(item.titulo)}</h2>
        <p class="av2-muted" style="margin-bottom:6px">${esc([item.series, item.meta].filter(Boolean).join(' · '))}</p>
        <p>${esc(item.detalle)}</p>
        ${item.enlaces?.length ? `<div class="av2-chip-row">${item.enlaces.map(([t, href]) => `<a class="av2-anexo-btn" href="${esc(href)}">${esc(t)} ›</a>`).join('')}</div>` : ''}
      </article>`;
    }).join('');
  }

  function renderPendientes() {
    cargarPendientes();
    const todos = pendientesData || [];
    const categorias = [...new Set(todos.map(item => item.categoria))];
    const ambitos = [['all', 'Todos'], ['aula', 'Aula y 3D'], ['averias', 'Averías']];
    return `
      <div class="av2-hero">
        <span class="av2-kicker">Lista unificada · Aula y Averías</span>
        <h1>Revisiones y pendientes</h1>
        <p class="av2-muted">Fuente compartida con el apartado Revisiones del Aula. Desde Averías se muestra filtrado en <strong>Averías + Común</strong> por defecto. La marca <strong>★</strong> se guarda solo en este dispositivo y sube el elemento al principio.</p>
      </div>
      <div class="av2-card">
        <div class="av2-filter-chips" role="group" aria-label="Filtrar por ámbito" style="margin-bottom:8px">
          ${ambitos.map(([v, t]) => `<button type="button" class="av2-chip" data-act="pendamb:${v}" aria-pressed="${state.ambPend === v}">${t}</button>`).join('')}
        </div>
        <input type="search" class="av2-search" id="av2-q-pend" placeholder="Buscar pendiente (p. ej. REV-01, IRIS, pegatina, capota, 06Q03)…" value="${esc(state.qPend)}" aria-label="Buscar pendientes">
        <div class="av2-filter-chips" role="group" aria-label="Filtrar por categoría">
          <button type="button" class="av2-chip" data-act="pendcat:" aria-pressed="${!state.catPend}">Todas</button>
          ${categorias.map(cat => `<button type="button" class="av2-chip" data-act="pendcat:${esc(cat)}" aria-pressed="${state.catPend === cat}">${esc(cat)}</button>`).join('')}
        </div>
      </div>
      <div id="av2-pend-lista">${renderPendientesLista()}</div>`;
  }

  /* ================= RENDER PRINCIPAL ================= */
  function render(y) {
    setHeaderTabs();
    let html = '';
    if (state.tab === 'documentos') {
      html = renderDocumentos();
    } else if (state.tab === 'retirada') {
      html = renderRetirada();
    } else if (state.tab === 'manual') {
      html = renderManual();
    } else if (state.tab === 'codigos') {
      html = renderCodigos();
    } else if (state.tab === 'pendientes') {
      html = renderPendientes();
    } else {
      html = seriesBar() + modeToolbar() + (state.modo === 'clasica' ? renderClasica() : renderPasoGuiado());
    }
    main.innerHTML = html;
    applyClasicaFilter();
    applyManualFilter();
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
    document.querySelectorAll('#av2-clasica-body .av2-sec.highlight').forEach(el => el.classList.remove('highlight'));
    const target = document.getElementById('csec-' + id) || document.getElementById('sec-' + id);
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
        import('./datos/contenidos.mjs' + avVersion),
        import('./planos/catalogo.mjs' + avVersion),
        import('./planos/escena.mjs' + avVersion)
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
      pupitre3dPromesa = import('./averias-pupitre3d.mjs' + avVersion).catch(err => {
        pupitre3dPromesa = null;
        throw err;
      });
    }
    return pupitre3dPromesa;
  }

  function abrirCapaRapida() {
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
  }

  function openPupitreRapido(elementoId = 'piloto-puertas') {
    abrirCapaRapida();
    const titulos = {
      'piloto-puertas': 'Piloto PUERTAS',
      'bypass-traccion': 'By-Pass de Tracción'
    };
    const notaSerie = state.serie !== '500' ? ' <span class="av2-muted" style="font-weight:500">· ref. UT 500</span>' : '';
    dialogBody.innerHTML = `
      <div class="av2-modal-head">
        <h2 id="av2-dialog-title">${esc(titulos[elementoId] || 'Pupitre')}${notaSerie}</h2>
      </div>
      <div class="av2-modal-body av2-modal-body-3d">
        <div class="av2-3d-stage">
          <div id="av2-quick-lienzo" class="av2-quick-lienzo">Cargando pupitre…</div>
          <div class="av2-3d-controls">
            <div class="av2-3d-actions"></div>
            <button type="button" class="av2-3d-close" data-act="v3d-cerrar">Cerrar</button>
          </div>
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

  const PIEZAS_RAPIDAS = {
    'selector-emergencia': {
      titulo: 'Selector EM',
      nota: esDemo() ? 'Vista interactiva del selector de cabina.' : 'Pieza de catálogo · ubicación en panel de cabina pendiente.',
      modeloUrl: './models/selector-configurable.js',
      opciones: { giroFrontal: 0, panelSelector: { tipo: 'emergencia' }, posicionesGiro: [{ rotulo: 'NORM', grados: 0 }, { rotulo: 'EM', grados: -90 }] }
    }
  };

  function openPiezaRapida(piezaId) {
    const cfg = PIEZAS_RAPIDAS[piezaId];
    if (!cfg) return;
    abrirCapaRapida();
    dialogBody.innerHTML = `
      <div class="av2-modal-head">
        <div class="av2-modal-title-wrap">
          <h2 id="av2-dialog-title">${esc(cfg.titulo)}</h2>
          <p id="av2-3d-paso" class="av2-modal-sub">${esc(cfg.nota)}</p>
        </div>
      </div>
      <div class="av2-modal-body av2-modal-body-3d">
        <div class="av2-3d-stage">
          <div id="av2-quick-lienzo" class="av2-quick-lienzo">Cargando pieza…</div>
          <div class="av2-3d-controls">
            <div class="av2-3d-actions"></div>
            <button type="button" class="av2-3d-close" data-act="v3d-cerrar">Cerrar</button>
          </div>
        </div>
      </div>`;
    if (!dialog.open) dialog.showModal();
    const actual = ++turno3d;
    const marco = document.querySelector('#av2-quick-lienzo');
    precargarPupitre3D().then(({ abrirPiezaRapida }) =>
      abrirPiezaRapida({ marco, modeloUrl: cfg.modeloUrl, opciones: cfg.opciones, titulo: cfg.titulo, sigueVigente: () => actual === turno3d && dialog.open })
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

  let bt3dPromesa = null;
  let btEstado = null; // { codigos: string[], coches: string[], coche: string }
  function precargarBT3D() {
    if (!bt3dPromesa) {
      bt3dPromesa = Promise.all([
        precargarMotor3D(),
        import('./averias-bt3d.mjs' + avVersion)
      ]).then(([motor, modBT]) => ({ ...motor, ...modBT })).catch(err => {
        bt3dPromesa = null;
        throw err;
      });
    }
    return bt3dPromesa;
  }

  function lanzarArmarioBT() {
    if (!btEstado) return;
    const { coches, coche, codigos } = btEstado;
    const tabsEl = document.querySelector('#av2-bt-tabs');
    if (tabsEl) {
      tabsEl.innerHTML = coches.length > 1
        ? coches.map(c => `<button type="button" data-act="bt-coche:${c}" aria-pressed="${c === coche}">Coche ${c}</button>`).join('')
        : '';
      tabsEl.hidden = coches.length <= 1;
    }
    cerrarVisor3D();
    dialog.classList.add('av2-dialog-3d');
    const actual = ++turno3d;
    const marco = document.querySelector('#av2-3d-lienzo');
    const pasoEl = document.querySelector('#av2-3d-paso');
    const btnAjustar = document.querySelector('#av2-bt-ajustar');
    if (!marco) return;
    marco.textContent = 'Cargando armario BT…';
    precargarBT3D().then(({ datos, catalogo, abrirArmarioBTRapido }) => {
      if (actual !== turno3d || !dialog.open || !marco) return;
      const escena = abrirArmarioBTRapido({
        datos,
        catalogo,
        serie: state.serie,
        cocheTipo: coche,
        codigos,
        marco,
        btnAjustar,
        onEstado: txt => { if (actual === turno3d && pasoEl) pasoEl.textContent = txt; },
        sigueVigente: () => actual === turno3d && dialog.open
      });
      visor3d = { escena, timer: null, turno: actual, aislado: true };
    }).catch(err => {
      if (actual !== turno3d) return;
      console.error(err);
      if (marco) marco.textContent = 'Vista 3D no disponible. Comprueba WebGL y vuelve a intentarlo.';
    });
  }

  function openBTRapido(codigosStr, cocheIni, modo) {
    abrirCapaRapida();
    dialog.classList.remove('av2-dialog-quick');
    dialog.classList.add('av2-dialog-3d');
    const codigos = String(codigosStr || '').split(',').map(s => s.trim()).filter(Boolean);
    dialogBody.innerHTML = `
      <div class="av2-modal-head av2-bt-head">
        <div class="av2-modal-title-wrap">
          <h2 id="av2-dialog-title">Armario BT · UT ${esc(state.serie)}</h2>
          <p id="av2-3d-paso" class="av2-modal-sub" aria-live="polite">Cargando armario BT…</p>
        </div>
        <div id="av2-bt-tabs" class="av2-seg av2-bt-tabs" role="group" aria-label="Elegir coche" hidden></div>
      </div>
      <div class="av2-modal-body av2-modal-body-3d">
        <div class="av2-3d-stage">
          <div id="av2-3d-lienzo" class="av2-3d-lienzo"></div>
          <div class="av2-3d-controls">
            <div class="av2-3d-actions">
              <button type="button" class="av2-btn av2-btn-sm" data-act="bt-repetir">Repetir</button>
              <button type="button" class="av2-btn av2-btn-sm" id="av2-bt-ajustar" hidden>Ajustar</button>
            </div>
            <button type="button" class="av2-3d-close" data-act="v3d-cerrar">Cerrar</button>
          </div>
        </div>
      </div>`;
    if (!dialog.open) dialog.showModal();
    const actual = ++turno3d;
    precargarBT3D().then(({ catalogo, cochesConTermicos }) => {
      if (actual !== turno3d || !dialog.open) return;
      const encontrados = cochesConTermicos(catalogo, state.serie, codigos);
      if (!encontrados.length) {
        const marco = document.querySelector('#av2-3d-lienzo');
        if (marco) marco.textContent = 'No se encontraron los térmicos solicitados en UT ' + state.serie + '.';
        return;
      }
      const coches = modo === 'solo' && encontrados.includes(cocheIni) ? [cocheIni] : encontrados;
      const coche = coches.includes(cocheIni) ? cocheIni : coches[0];
      btEstado = { codigos, coches, coche };
      lanzarArmarioBT();
    }).catch(err => {
      if (actual !== turno3d) return;
      console.error(err);
      const marco = document.querySelector('#av2-3d-lienzo');
      if (marco) marco.textContent = 'No se pudo cargar el armario BT.';
    });
  }

  let cuadro3dPromesa = null;
  function precargarCuadro3D() {
    if (!cuadro3dPromesa) {
      cuadro3dPromesa = import('./averias-cuadro3d.mjs' + avVersion).catch(err => {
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
        <div class="av2-modal-title-wrap">
          <h2 id="av2-dialog-title">${esc(titulo)}</h2>
          <p id="av2-3d-paso" class="av2-modal-sub" aria-live="polite"></p>
        </div>
      </div>
      <div class="av2-modal-body av2-modal-body-3d">
        <div class="av2-3d-stage">
          <div id="av2-3d-lienzo" class="av2-3d-lienzo">Cargando vista 3D…</div>
          <div id="av2-3d-controls" class="av2-3d-controls">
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
    } else if (id === 'av2-q-pend') {
      state.qPend = value;
      const box = document.querySelector('#av2-pend-lista');
      if (box) box.innerHTML = renderPendientesLista();
      save();
    } else if (id === 'av2-q-manual') {
      state.qManual = value;
      applyManualFilter();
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
    const [act, arg1, arg2, arg3] = btn.dataset.act.split(':');

    if (act === 'tema') {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.content = next === 'dark' ? '#101620' : '#f3f6fa';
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
    if (act === 'ver-img') {
      const parts = btn.dataset.act.split(':');
      const src = parts[1] || '';
      const alt = parts.slice(2).join(':') || 'Ilustración del manual';
      if (src) {
        if (dialog.open && modalDepth === 1) {
          history.pushState({ av2: state, y: scrollY, depth: (history.state?.depth || 0) + 1, modal: 2 }, '', '');
          modalDepth = 2;
        }
        cerrarVisor3D();
        const closeAct = modalDepth === 2 ? 'v3d-cerrar' : 'close';
        dialogBody.innerHTML = `<div class="av2-modal-head"><h2 id="av2-dialog-title">Ilustración</h2><button type="button" class="av2-btn av2-btn-sm" data-act="${closeAct}">Cerrar ×</button></div><div class="av2-modal-body"><figure class="av2-zoom-fig"><img class="av2-zoom-img" src="${esc(src)}" alt="${esc(alt)}"><figcaption>${esc(alt)}</figcaption></figure></div>`;
        showDialogModal();
      }
      return;
    }
    if (act === 'ver-pupitre') { openPupitreRapido(arg1 || 'piloto-puertas'); return; }
    if (act === 'ver-pieza') { openPiezaRapida(arg1); return; }
    if (act === 'ver-bt') { openBTRapido(arg1, arg2, arg3); return; }
    if (act === 'bt-coche') {
      if (btEstado && btEstado.coches.includes(arg1)) {
        btEstado.coche = arg1;
        lanzarArmarioBT();
      }
      return;
    }
    if (act === 'bt-repetir') {
      if (btEstado) lanzarArmarioBT();
      return;
    }
    if (act === 'v3d-cuadro-repetir') { visor3d?.escena?.repetir?.(); return; }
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
    if (act === 'mjump') {
      if (dialog.open) dialog.close();
      jumpToManualSection(arg1);
      return;
    }
    if (act === 'codtema') {
      state.codigosTema = arg1 || '';
      document.querySelectorAll('[data-act^="codtema:"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.act === 'codtema:' + state.codigosTema)));
      const box = document.querySelector('#av2-codigos-lista');
      if (box) box.innerHTML = renderCodigosLista();
      save();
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
    if (act === 'pendamb') {
      state.ambPend = arg1 || 'all';
      document.querySelectorAll('[data-act^="pendamb:"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.act === 'pendamb:' + state.ambPend)));
      const box = document.querySelector('#av2-pend-lista');
      if (box) box.innerHTML = renderPendientesLista();
      save();
      return;
    }
    if (act === 'pendcat') {
      state.catPend = arg1 || '';
      document.querySelectorAll('[data-act^="pendcat:"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.act === 'pendcat:' + state.catPend)));
      const box = document.querySelector('#av2-pend-lista');
      if (box) box.innerHTML = renderPendientesLista();
      save();
      return;
    }
    if (act === 'pendstar') {
      alternarDestacado(arg1);
      const box = document.querySelector('#av2-pend-lista');
      if (box) box.innerHTML = renderPendientesLista();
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
        state.anchor = arg1 || '4-1';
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
        state.tab = 'codigos';
        state.codigosTema = 'puertas';
        state.qCodigos = '';
        state.tipoCodigos = '';
        render(0);
        break;
      case 'codigos':
        state.tab = 'codigos';
        state.codigosTema = arg1 || '';
        state.qCodigos = '';
        state.tipoCodigos = '';
        render(0);
        break;
      case 'cserie':
        state.serie = arg1;
        state.qCodigos = '';
        state.tipoCodigos = '';
        render(0);
        break;
      case 'retirada':
        state.tab = 'retirada';
        state.ret = { q: '', chip: arg1 === 'puertas' ? 'puertas' : '', sys: '' };
        render(0);
        break;
      case 'manual':
        state.tab = 'manual';
        state.manualSerie = arg1 === '600' ? '600' : '500';
        state.qManual = '';
        render(0);
        break;
      case 'mserie':
        state.manualSerie = arg1 === '600' ? '600' : '500';
        state.qManual = '';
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
