// ---------------------------------------------------------------------
// Painel de Monitoramento de Vasos de Pressão — front-end
// ---------------------------------------------------------------------

const state = {
  vasos: {},        // vaso_id -> ficha técnica
  ultimaLeitura: {}, // vaso_id -> leitura mais recente
  historicoLocal: {},// vaso_id -> array de {t, pressao} para o sparkline
  sparkCharts: {},
  modalChart: null,
};

const SPARK_MAX_PONTOS = 40;

// ------------------------------------------------------------- Utilidades

function corPorStatus(status) {
  if (status === 'CRITICO') return getCss('--crit');
  if (status === 'ATENCAO') return getCss('--warn');
  return getCss('--safe');
}

function getCss(varName) {
  return getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
}

function fmt(n, casas = 1) {
  return Number(n).toFixed(casas);
}

function horaCurta(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  } catch { return iso; }
}

// ---------------------------------------------------------- Relógio topo

function iniciarRelogio() {
  const el = document.getElementById('clock');
  const tick = () => { el.textContent = new Date().toLocaleTimeString('pt-BR'); };
  tick();
  setInterval(tick, 1000);
}

// --------------------------------------------------------------- Gauge SVG

/**
 * Desenha um manômetro analógico (arco 220°) com zonas verde/âmbar/vermelho
 * escaladas em função da PMTA do vaso, e um ponteiro apontando para o valor
 * atual de pressão.
 */
function svgGauge(vasoId, pressaoAtual, pmta, po) {
  const cx = 59, cy = 66, r = 46;
  const anguloIni = -220, anguloFim = 40; // graus, sentido horário a partir do topo-esquerda
  const max = pmta * 1.15;

  const anguloParaValor = (v) => {
    const frac = Math.max(0, Math.min(1, v / max));
    return anguloIni + frac * (anguloFim - anguloIni);
  };

  const ponto = (ang, raio) => {
    const rad = (ang - 90) * Math.PI / 180;
    return [cx + raio * Math.cos(rad), cy + raio * Math.sin(rad)];
  };

  const arco = (vIni, vFim, cor, largura = 7, raio = r) => {
    const a0 = anguloParaValor(vIni), a1 = anguloParaValor(vFim);
    const [x0, y0] = ponto(a0, raio);
    const [x1, y1] = ponto(a1, raio);
    const largArco = (a1 - a0) > 180 ? 1 : 0;
    return `<path d="M ${x0} ${y0} A ${raio} ${raio} 0 ${largArco} 1 ${x1} ${y1}"
      stroke="${cor}" stroke-width="${largura}" fill="none" stroke-linecap="round" />`;
  };

  const anguloAgulha = anguloParaValor(pressaoAtual);
  const [ax, ay] = ponto(anguloAgulha, r - 10);

  // Marcas de escala
  let marcas = '';
  const nMarcas = 8;
  for (let i = 0; i <= nMarcas; i++) {
    const val = (max / nMarcas) * i;
    const ang = anguloParaValor(val);
    const [x0, y0] = ponto(ang, r + 2);
    const [x1, y1] = ponto(ang, r - 4);
    marcas += `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="#5B6A7E" stroke-width="1.2"/>`;
  }

  return `
  <svg viewBox="0 0 118 118" width="118" height="118">
    <circle cx="${cx}" cy="${cy}" r="${r + 9}" fill="#0E141B" stroke="#263140" stroke-width="1"/>
    ${arco(0, po, '#2C3B4E', 8, r)}
    ${arco(po, pmta * 0.9, '#3A4A2E', 8, r)}
    ${arco(pmta * 0.9, pmta, '#7A5A1E', 8, r)}
    ${arco(pmta, max, '#7A2420', 8, r)}
    ${marcas}
    <circle cx="${cx}" cy="${cy}" r="4" fill="#C99A4E"/>
    <line x1="${cx}" y1="${cy}" x2="${ax}" y2="${ay}" stroke="#E8EDF3" stroke-width="2.4" stroke-linecap="round"
      id="agulha-${vasoId}"/>
  </svg>`;
}

function atualizarAgulha(vasoId, pressaoAtual, pmta, po) {
  const el = document.getElementById(`agulha-${vasoId}`);
  if (!el) return;
  const cx = 59, cy = 66, r = 46;
  const anguloIni = -220, anguloFim = 40;
  const max = pmta * 1.15;
  const frac = Math.max(0, Math.min(1, pressaoAtual / max));
  const ang = anguloIni + frac * (anguloFim - anguloIni);
  const rad = (ang - 90) * Math.PI / 180;
  const ax = cx + (r - 10) * Math.cos(rad);
  const ay = cy + (r - 10) * Math.sin(rad);
  el.setAttribute('x2', ax);
  el.setAttribute('y2', ay);
}

// ------------------------------------------------------------ Render cards

function criarCardVaso(vaso) {
  const div = document.createElement('div');
  div.className = 'vessel-card';
  div.id = `card-${vaso.id}`;
  div.dataset.status = 'NORMAL';
  div.innerHTML = `
    <div class="vessel-card__plate">
      <div>
        <div class="vessel-card__tag">${vaso.tag}</div>
        <div class="vessel-card__nome">${vaso.nome}</div>
      </div>
      <div class="vessel-card__unidade">${vaso.unidade}</div>
    </div>
    <div class="vessel-card__body">
      <div class="gauge-wrap" id="gauge-${vaso.id}">
        ${svgGauge(vaso.id, vaso.po_kgf_cm2, vaso.pmta_kgf_cm2, vaso.po_kgf_cm2)}
        <div class="gauge-readout">
          <div class="value" id="pressao-${vaso.id}">${fmt(vaso.po_kgf_cm2)}</div>
          <div class="unit">kgf/cm²</div>
        </div>
      </div>
      <div class="metrics-col">
        <div class="metric-row"><span class="label">Temp.</span><span class="value" id="temp-${vaso.id}">–</span></div>
        <div class="metric-row"><span class="label">Nível</span><span class="value" id="nivel-${vaso.id}">–</span></div>
        <div class="metric-row"><span class="label">Vibração</span><span class="value" id="vib-${vaso.id}">–</span></div>
        <div class="metric-row"><span class="label">PMTA</span><span class="value vessel-card__pmta">${fmt(vaso.pmta_kgf_cm2)} kgf/cm²</span></div>
      </div>
    </div>
    <div class="vessel-card__spark"><canvas id="spark-${vaso.id}"></canvas></div>
    <div class="vessel-card__footer">
      <span class="status-pill NORMAL" id="pill-${vaso.id}">Normal</span>
      <button class="vessel-card__details-btn" data-vaso="${vaso.id}">Ver histórico →</button>
    </div>
  `;
  return div;
}

function iniciarSparkline(vasoId) {
  const ctx = document.getElementById(`spark-${vasoId}`).getContext('2d');
  state.sparkCharts[vasoId] = new Chart(ctx, {
    type: 'line',
    data: {
      labels: [],
      datasets: [{
        data: [],
        borderColor: getCss('--brass'),
        borderWidth: 1.5,
        pointRadius: 0,
        fill: true,
        backgroundColor: 'rgba(201,154,78,0.08)',
        tension: 0.3,
      }],
    },
    options: {
      animation: false,
      responsive: true,
      maintainAspectRatio: false,
      scales: { x: { display: false }, y: { display: false } },
      plugins: { legend: { display: false }, tooltip: { enabled: false } },
    },
  });
}

function atualizarSparkline(vasoId, valor) {
  const chart = state.sparkCharts[vasoId];
  if (!chart) return;
  chart.data.labels.push('');
  chart.data.datasets[0].data.push(valor);
  if (chart.data.labels.length > SPARK_MAX_PONTOS) {
    chart.data.labels.shift();
    chart.data.datasets[0].data.shift();
  }
  chart.update('none');
}

// -------------------------------------------------------------- Aplicar leitura

function aplicarLeitura(leitura) {
  const vaso = state.vasos[leitura.vaso_id];
  if (!vaso) return;
  state.ultimaLeitura[leitura.vaso_id] = leitura;

  const pressaoEl = document.getElementById(`pressao-${leitura.vaso_id}`);
  if (pressaoEl) pressaoEl.textContent = fmt(leitura.pressao_kgf_cm2);

  const tempEl = document.getElementById(`temp-${leitura.vaso_id}`);
  if (tempEl) {
    tempEl.textContent = `${fmt(leitura.temperatura_c)} °C`;
    tempEl.className = 'value' + (leitura.temperatura_c >= vaso.temp_projeto_c ? ' hot' : '');
  }
  const nivelEl = document.getElementById(`nivel-${leitura.vaso_id}`);
  if (nivelEl) nivelEl.textContent = `${fmt(leitura.nivel_pct)} %`;

  const vibEl = document.getElementById(`vib-${leitura.vaso_id}`);
  if (vibEl) {
    vibEl.textContent = `${fmt(leitura.vibracao_mm_s, 2)} mm/s`;
    vibEl.className = 'value' + (leitura.vibracao_mm_s >= 7.5 ? ' crit' : '');
  }

  const pill = document.getElementById(`pill-${leitura.vaso_id}`);
  if (pill) {
    pill.className = `status-pill ${leitura.status}`;
    pill.textContent = { NORMAL: 'Normal', ATENCAO: 'Atenção', CRITICO: 'Crítico' }[leitura.status] || leitura.status;
  }

  const card = document.getElementById(`card-${leitura.vaso_id}`);
  if (card) card.dataset.status = leitura.status;

  atualizarAgulha(leitura.vaso_id, leitura.pressao_kgf_cm2, vaso.pmta_kgf_cm2, vaso.po_kgf_cm2);
  atualizarSparkline(leitura.vaso_id, leitura.pressao_kgf_cm2);
}

// ------------------------------------------------------------------ Alertas

function adicionarAlertaNaLista(alerta) {
  const lista = document.getElementById('alert-list');
  const vazio = lista.querySelector('.annunciator__empty');
  if (vazio) vazio.remove();

  const row = document.createElement('div');
  row.className = `alert-row ${alerta.severidade}`;
  row.innerHTML = `
    <div class="alert-row__lamp"></div>
    <div class="alert-row__body">
      <span class="alert-row__time">${horaCurta(alerta.timestamp)}</span>
      <div class="alert-row__tag">${alerta.vaso_tag}</div>
      <div class="alert-row__msg">${alerta.mensagem}</div>
    </div>
  `;
  lista.prepend(row);

  const linhas = lista.querySelectorAll('.alert-row');
  if (linhas.length > 60) linhas[linhas.length - 1].remove();
}

async function carregarAlertasIniciais() {
  const res = await fetch('/api/alertas?limite=25');
  const alertas = await res.json();
  const lista = document.getElementById('alert-list');
  if (alertas.length === 0) return;
  lista.innerHTML = '';
  alertas.forEach(a => adicionarAlertaNaLista({
    vaso_tag: a.vaso_tag, mensagem: a.mensagem, severidade: a.severidade, timestamp: a.timestamp,
  }));
}

// -------------------------------------------------------------------- Modal

async function abrirModalHistorico(vasoId) {
  const vaso = state.vasos[vasoId];
  const res = await fetch(`/api/vasos/${vasoId}/historico?limite=120`);
  const historico = await res.json();

  const root = document.getElementById('modal-root');
  root.innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal">
        <div class="modal__header">
          <div>
            <div class="vessel-card__tag" style="font-size:19px">${vaso.tag} — ${vaso.nome}</div>
            <div class="vessel-card__nome" style="margin-top:4px">${vaso.unidade} · Fluido: ${vaso.fluido}</div>
          </div>
          <button class="modal__close" id="modal-close">✕</button>
        </div>
        <div class="spec-grid">
          <div><div class="spec-label">Categoria NR-13</div><div class="spec-value">${vaso.categoria}</div></div>
          <div><div class="spec-label">PMTA</div><div class="spec-value">${fmt(vaso.pmta_kgf_cm2)} kgf/cm²</div></div>
          <div><div class="spec-label">Pressão de operação</div><div class="spec-value">${fmt(vaso.po_kgf_cm2)} kgf/cm²</div></div>
          <div><div class="spec-label">Temp. de projeto</div><div class="spec-value">${fmt(vaso.temp_projeto_c)} °C</div></div>
          <div><div class="spec-label">Volume</div><div class="spec-value">${fmt(vaso.volume_m3, 1)} m³</div></div>
          <div><div class="spec-label">Próxima inspeção NR-13</div><div class="spec-value">${vaso.data_proxima_inspecao} (${vaso.dias_para_inspecao} dias)</div></div>
        </div>
        <p class="section-label" style="margin-top:6px">Tendência de pressão — últimas leituras</p>
        <div class="chart-wrap"><canvas id="modal-chart"></canvas></div>
      </div>
    </div>
  `;

  document.getElementById('modal-close').onclick = fecharModal;
  document.getElementById('modal-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'modal-backdrop') fecharModal();
  });

  const ctx = document.getElementById('modal-chart').getContext('2d');
  if (state.modalChart) state.modalChart.destroy();
  state.modalChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: historico.map(h => horaCurta(h.timestamp)),
      datasets: [
        {
          label: 'Pressão (kgf/cm²)',
          data: historico.map(h => h.pressao_kgf_cm2),
          borderColor: getCss('--brass'),
          backgroundColor: 'rgba(201,154,78,0.08)',
          fill: true,
          tension: 0.25,
          pointRadius: 0,
        },
        {
          label: 'PMTA',
          data: historico.map(() => vaso.pmta_kgf_cm2),
          borderColor: getCss('--crit'),
          borderDash: [4, 4],
          pointRadius: 0,
          borderWidth: 1.3,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      scales: {
        x: { ticks: { color: getCss('--text-faint'), maxTicksLimit: 8 }, grid: { color: '#1c2530' } },
        y: { ticks: { color: getCss('--text-faint') }, grid: { color: '#1c2530' } },
      },
      plugins: { legend: { labels: { color: getCss('--text-dim'), font: { family: 'IBM Plex Mono', size: 10.5 } } } },
    },
  });
}

function fecharModal() {
  document.getElementById('modal-root').innerHTML = '';
}

// -------------------------------------------------------------- Bootstrap

async function carregarFrota() {
  const res = await fetch('/api/vasos');
  const vasos = await res.json();
  const grid = document.getElementById('vessel-grid');
  vasos.forEach(v => {
    state.vasos[v.id] = v;
    grid.appendChild(criarCardVaso(v));
    iniciarSparkline(v.id);
  });
  document.getElementById('vessel-count').textContent = vasos.length;

  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('.vessel-card__details-btn');
    if (btn) abrirModalHistorico(btn.dataset.vaso);
  });
}

function conectarWebSocket() {
  const protocolo = location.protocol === 'https:' ? 'wss' : 'ws';
  const ws = new WebSocket(`${protocolo}://${location.host}/ws/live`);
  const dot = document.getElementById('conn-dot');
  const txt = document.getElementById('conn-text');

  ws.onopen = () => { dot.className = 'status-dot online'; txt.textContent = 'ao vivo'; };
  ws.onclose = () => {
    dot.className = 'status-dot offline'; txt.textContent = 'desconectado — tentando reconectar…';
    setTimeout(conectarWebSocket, 2500);
  };
  ws.onerror = () => ws.close();

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.tipo !== 'atualizacao') return;
    msg.dados.forEach(({ leitura, alerta }) => {
      aplicarLeitura(leitura);
      if (alerta) adicionarAlertaNaLista(alerta);
    });
  };
}

(async function iniciar() {
  iniciarRelogio();
  await carregarFrota();
  await carregarAlertasIniciais();
  conectarWebSocket();
})();
