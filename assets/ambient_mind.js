const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const number = value => new Intl.NumberFormat(undefined, {maximumFractionDigits: 3}).format(value);
const statusLabels = {checked: 'Checked', context: 'Page context', stale: 'Stale', waiting: 'Waiting'};
const methods = {persistence: 'Last value', trend: 'Recent trend'};
const at = value => new Date(value * 1000).toLocaleString();

function trace(values) {
  if (values.length < 2) return '<span class="am-placeholder">Collecting repeated readings</span>';
  const lower = Math.min(...values), upper = Math.max(...values);
  const points = values.map((value, index) => {
    const x = 6 + index * 168 / (values.length - 1);
    const y = upper === lower ? 26 : 44 - (value - lower) * 36 / (upper - lower);
    return x + ',' + y;
  }).join(' ');
  return '<svg viewBox="0 0 180 50" role="img" aria-label="Recent values in this metric’s own units">' +
    '<path d="M6 44H174 M6 26H174 M6 8H174"/><polyline points="' + points + '"/></svg>';
}

function metricCard(metric) {
  const forecast = metric.forecast;
  const previous = forecast?.previous_test;
  const score = forecast?.rolling_MAE;
  const rows = [
    ['Input', metric.source],
    ['Source time', at(metric.observed_at)],
    ['Freshness', metric.fresh ? 'Within source window' : 'Outside source window'],
  ];
  if (forecast) {
    rows.push(['Next estimate', number(forecast.next_prediction) + ' ' + metric.unit],
      ['Method', methods[forecast.method]], ['Scored comparisons', forecast.tested]);
  }
  if (previous) {
    rows.push(['Previous estimate', number(previous.predicted) + ' ' + metric.unit],
      ['Absolute error', number(previous.absolute_error) + ' ' + metric.unit],
      ['Last-value / trend mean error', number(score.persistence) + ' / ' + number(score.trend) + ' ' + metric.unit]);
  }
  return '<article class="am-metric"><h4>' + escape(metric.label) + '</h4><strong>' +
    number(metric.value) + ' <small>' + escape(metric.unit) + '</small></strong>' +
    trace(metric.history) + '<dl>' + rows.map(([label,value]) =>
      '<div><dt>' + escape(label) + '</dt><dd>' + escape(value) + '</dd></div>').join('') + '</dl></article>';
}

export function mountAmbientMind(host, api, {field = false} = {}) {
  let stopped = false, fetching = false, selected = field ? 'particleflux' : 'systemfractal';
  let report = null, lastSequence = null, selectedStream = '', failed = false;
  const root = document.createElement('section');
  root.className = 'ambient-mind';
  root.innerHTML = '<header class="am-hero"><div><p>Intelligence Engine</p><h2>' +
    (field ? 'Ambient Field · Stream Intelligence' : 'Ambient Thinking Mind') + '</h2>' +
    '<p>Follow each ambient source from its latest observation to the next native check.</p></div>' +
    '<a href="#thinkingmindspace">Open Thinking Mind</a></header>' +
    '<p class="am-status" role="status">Waiting for the first ambient receipt.</p>' +
    '<p class="am-hypotheses"></p><div class="am-board"><div class="am-sources" aria-label="Ambient inputs"></div>' +
    '<div class="am-cycle"><h3>Thinking cycle</h3><ol>' +
    '<li><span>Receive</span><small>Identify the source and its timestamp.</small></li>' +
    '<li><span>Check</span><small>Keep the units and evidence type attached.</small></li>' +
    '<li><span>Compare</span><small>Score the previous estimate on a new reading.</small></li>' +
    '<li><span>Adapt</span><small>Choose last value or trend using recent errors.</small></li>' +
    '</ol><div class="am-attention"></div></div></div><section class="am-detail" aria-label="Selected lane evidence">' +
    '<div class="am-lane-heading"></div><label class="am-stream-picker" hidden>Named stream <select></select></label>' +
    '<div class="am-lane-metrics"></div></section>' +
    '<details class="am-review"><summary>Four Way Review</summary><div></div></details>';
  host.append(root);
  const sourcePanel = root.querySelector('.am-sources');
  const detail = root.querySelector('.am-detail');
  const picker = detail.querySelector('.am-stream-picker');
  const streamSelect = picker.querySelector('select');
  streamSelect.addEventListener('change', () => { selectedStream = streamSelect.value; render(); });
  function render() {
    if (!report) return;
    root.querySelector('.am-status').textContent = report.fresh_lanes + ' of ' + report.lanes.length +
      ' lanes with fresh inputs · ' + report.rolling_forecast_checks +
      ' recent forecast checks · ' + report.model_calls + ' runtime model calls';
    const switches = Object.values(report.extended_field?.hypothesis_switches || {});
    root.querySelector('.am-hypotheses').textContent = switches.length ?
      switches.filter(row => row.enable_bit === 1).length + ' hypotheses in passive replication · ' +
      switches.filter(row => row.evidence === null).length + ' unresolved' : '';
    if (!sourcePanel.children.length) {
      for (const lane of report.lanes) {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.lane = lane.id;
        button.innerHTML = '<span><strong>' + escape(lane.title) + '</strong><small>' +
          escape(lane.basis) + '</small></span><span class="am-badge"></span>';
        button.addEventListener('click', () => {selected = lane.id; render();});
        sourcePanel.append(button);
      }
    }
    for (const lane of report.lanes) {
      const button = sourcePanel.querySelector('[data-lane="' + lane.id + '"]');
      button.dataset.status = lane.status;
      button.setAttribute('aria-pressed', String(selected === lane.id));
      button.querySelector('.am-badge').textContent = statusLabels[lane.status];
    }
    const attention = root.querySelector('.am-attention');
    attention.innerHTML = '<h4>Next checks</h4>' + (report.attention?.length ?
      report.attention.map(item => '<button type="button" data-attention="' + escape(item.lane) +
        '"><strong>' + escape(item.title) + '</strong><small>' + escape(item.detail) +
        '</small></button>').join('') : '<p>Waiting for the next source reading.</p>');
    for (const button of attention.querySelectorAll('button')) {
      button.addEventListener('click', () => {
        selected = button.dataset.attention;
        sourcePanel.querySelector('[data-lane="' + selected + '"]').focus();
        render();
      });
    }
    const lane = report.lanes.find(item => item.id === selected);
    const sources = [...new Set(lane.metrics.map(metric => metric.source))].sort();
    const isField = lane.id === 'particleflux';
    if (isField && !sources.includes(selectedStream)) selectedStream = sources[0] ?? '';
    picker.hidden = !isField || !sources.length;
    if (isField && JSON.stringify(sources) !== streamSelect.dataset.sources) {
      streamSelect.replaceChildren(...sources.map(source => new Option(source, source)));
      streamSelect.dataset.sources = JSON.stringify(sources);
    }
    if (isField) streamSelect.value = selectedStream;
    detail.querySelector('.am-lane-heading').innerHTML = '<header><div><h3>' + escape(lane.title) + '</h3><p>' + escape(lane.question) +
      '</p></div><a href="#' + lane.id + '">Open source page</a></header>' +
      (lane.id === 'animalcams' ? '<p class="am-info">Camera provider descriptions only. Video and audio are not analysed here.</p>' :
       lane.id === 'ambientflowsummary' ? '<p class="am-info">Counts recent arrivals on the local bus. Visit the source page for the wider chain.</p>' :
       isField ? '<p class="am-info">' + sources.length + ' named streams retained. Forecasts concern the composition of later software captures. Keep Ambient Field open to gather captures.</p>' : '');
    const metrics = isField ? lane.metrics.filter(metric => metric.source === selectedStream) : lane.metrics;
    detail.querySelector('.am-lane-metrics').innerHTML = metrics.length ?
      '<div class="am-metrics">' + metrics.map(metricCard).join('') + '</div>' :
      '<p class="am-info">Waiting for a usable observation from this source.</p>';
    const guard = report.four_way_review;
    if (!root.querySelector('.am-review div').children.length) {
      const labels = {true_good:'True good',false_good:'False good',false_evil:'False evil',true_evil:'True evil'};
      root.querySelector('.am-review div').innerHTML = '<dl>' + Object.entries(guard.four_way).map(([key,text]) =>
        '<div><dt>' + labels[key] + '</dt><dd>' + escape(text) + '</dd></div>').join('') +
        '</dl><p>Authority remains unknown. Forecasts are descriptive, and this view dispatches no actions.</p>';
    }
  }
  async function poll() {
    if (stopped || fetching || document.hidden) return;
    fetching = true;
    try {
      const next = await api('ambient-mind');
      const screenSequence=next.sequence+":"+next.extended_field?.sequence+":"+next.extended_field?.status;
      if (!stopped && (screenSequence !== lastSequence || failed)) {
        report = next;
        lastSequence = screenSequence;
        render();
        failed = false;
      }
    } catch (error) {
      if (!stopped && error.name !== 'AbortError') {
        failed = true;
        root.querySelector('.am-status').textContent = error.message;
      }
    } finally {
      fetching = false;
    }
  }
  void poll();
  const timer = setInterval(poll, 3000);
  document.addEventListener('visibilitychange', poll);
  return () => {
    stopped = true;
    clearInterval(timer);
    document.removeEventListener('visibilitychange', poll);
  };
}
