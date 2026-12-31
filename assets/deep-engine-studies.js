const endpoint = 'deep-engine-studies';
const escape = value => String(value ?? '').replace(/[&<>"']/g, character =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[character]);
const format = value => Number(value).toLocaleString(undefined, {maximumFractionDigits: 2});
const when = value => new Date(value * 1000).toLocaleTimeString();
const pretty = name => name.replaceAll('_', ' ').replaceAll('-', ' ');

function bars(rows, maximum) {
  return '<div class="ds-bars">' + rows.map(([label, first, second]) => {
    const track = (value, comparison) => '<div class="ds-track"><span class="' +
      (comparison ? 'comparison' : '') + '" style="width:' + (100 * value / maximum) +
      '%"></span><strong>' + format(value) + '</strong></div>';
    return '<div class="ds-bar"><span>' + escape(pretty(label)) + '</span><div>' +
      track(first, false) + (second === undefined ? '' : track(second, true)) + '</div></div>';
  }).join('') + '</div>';
}

function graph(record, station) {
  const result = record.output;
  if (!result) return '<p>No calculation output for this run.</p>';
  if (station === 'postscarcity') {
    const rows = Object.entries(result.predicted).map(([key, value]) => [key, value, result.rule_reference[key]]);
    const error = rows.reduce((sum, [, first, second]) => sum + Math.abs(first - second), 0) / rows.length;
    return '<p>Forecast <b class="ds-teal">●</b> · Rule reference <b class="ds-gold">●</b> · ' +
      result.horizon_ticks + ' ticks · Mean gap ' + format(error) + ' points</p>' + bars(rows, 100);
  }
  if (station === 'inference-lab') {
    const points = result.points;
    const edges = points.flatMap(([x, y], index) => [1, 2, 4].filter(bit => !(index & bit)).map(bit =>
      '<line x1="' + x + '" y1="' + y + '" x2="' + points[index + bit][0] + '" y2="' +
      points[index + bit][1] + '"/>'));
    return '<svg class="ds-plot" viewBox="0 0 360 250" role="img" aria-label="Original Java cube projection">' +
      '<path class="axis" d="M180 12V238 M12 125H348"/><g>' + edges.join('') + '</g>' +
      points.map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="4"><title>' +
        x + ', ' + y + '</title></circle>').join('') + '</svg>';
  }
  if (station === 'core-logic') {
    const line = field => result.samples.map((row, index) =>
      (20 + index * 320 / (result.samples.length - 1)) + ',' + (100 - Math.max(-1, Math.min(1, row[field])) * 73)
    ).join(' ');
    return '<p>Input <b class="ds-gold">●</b> · Feedback output <b class="ds-teal">●</b></p>' +
      '<svg class="ds-plot" viewBox="0 0 360 200" role="img" aria-label="Signal and response by cycle, from minus one to one">' +
      '<path class="axis" d="M20 27H340 M20 100H340 M20 173H340"/><polyline class="comparison" points="' +
      line('input') + '"/><polyline points="' + line('output') + '"/></svg>';
  }
  if (station === 'knowledge-backbone') {
    const rows = Object.entries(result.themes).map(([theme, info]) => [theme, info.passage_count]);
    return '<p>' + result.passage_count + ' attributed passages · Theme frequency</p>' +
      (rows.length ? bars(rows, result.passage_count) : '<p>No themes matched these passages.</p>');
  }
  if (station === 'flux-bus') {
    return '<div class="ds-registers">' + ['ice', 'fire'].map(rail => {
      const bits = values => Array.from(values, (value, index) => '<span class="' +
        (index === 10 ? 'flipped' : '') + '" title="Index ' + index + '">' + value + '</span>').join('');
      return '<h4>' + rail.toUpperCase() + ' register</h4><div>Before <div>' + bits(record.inputs[rail]) +
        '</div></div><div>After <div>' + bits(result.updated_registers[rail]) + '</div></div>';
    }).join('') + '</div><p>The outline marks index 10 in the zero-based register.</p>';
  }
  const blocked = result.decision === 'QUARANTINED';
  return '<div class="ds-verdict ' + (blocked ? 'held' : '') + '"><strong>' +
    (blocked ? 'Quarantined by the original intent screen' : 'Passed the original intent screen') +
    '</strong><p>' + escape(result.reason || 'The local calculation returned an allocation profile.') +
    '</p></div>' + bars(['exploitation_index', 'human_uplift_index', 'resource_efficiency']
      .map(key => [key, record.inputs[key]]), 1);
}

export async function mountDeepEngineStudy(container, api, station) {
  let finished = false;
  let busy = false;
  let active = false;
  let lastVersion = '';
  container.innerHTML = '<section class="deep-studies"><header class="ds-hero"><div><p>Original engine studies</p>' +
    '<h2>Loading study…</h2><p class="ds-description"></p></div>' +
    '<button type="button" disabled>Run a study now</button></header>' +
    '<div class="ds-status" role="status"></div><div class="ds-body"></div></section>';
  const root = container.querySelector('.deep-studies');
  const status = root.querySelector('.ds-status');
  const button = root.querySelector('button');
  const body = root.querySelector('.ds-body');
  const refresh = async (manual = false) => {
    if (busy || finished) return;
    busy = true;
    if (manual) button.disabled = true;
    try {
      const report = manual ? await api(endpoint + '/run', {station}) : await api(endpoint);
      if (finished) return;
      const row = report.stations.find(item => item.id === station);
      const latest = row.recent?.[0];
      const evidence = Object.values(row.evidence ?? {});
      root.querySelector('h2').textContent = row.title;
      root.querySelector('.ds-description').textContent = row.description;
      active = report.enabled && !report.running;
      status.textContent = [
        !report.enabled ? 'Paused' : report.running === station ? 'Processing now' : 'Recurring local studies active',
        'One station every ' + report.interval + ' seconds', report.model_calls + ' runtime model calls',
        report.scheduler_error,
      ].filter(Boolean).join(' · ');
      const version = JSON.stringify([row.attempts, latest?.at]);
      if (version === lastVersion) return;
      lastVersion = version;
      body.innerHTML = '<div class="ds-metrics">' +
        [[row.attempts ?? 0, 'Runs'], [row.verified ?? 0, 'Verified'], [evidence.length, 'Study examples retained']]
          .map(([num, label]) => '<div><strong>' + num + '</strong><span>' + label + '</span></div>').join('') +
        '</div><div class="ds-grid"><article><h3>Latest calculation</h3>' +
        (latest ? '<p>' + escape(latest.scenario) + ' · ' + when(latest.at) + ' · ' +
          escape(pretty(latest.status)) + '</p>' + graph(latest, station) +
          '<details><summary>Inputs, results and checks</summary><pre>' +
          escape(JSON.stringify({inputs: latest.inputs, output: latest.output, checks: latest.checks,
            error: latest.error}, null, 2)) + '</pre></details>' : '<p>Waiting for the first scheduled calculation.</p>') +
        '</article><article><h3>Study receipts</h3><p>New verified examples go to the Learning Core and shared engine bus.</p>' +
        (row.recent?.length ? '<ul>' + row.recent.map(receipt => '<li><strong>' + escape(receipt.scenario) +
          '</strong><span>' + when(receipt.at) + ' · ' + (receipt.learned ? 'Example shared' :
            receipt.verified ? 'Verified again' : escape(pretty(receipt.status))) + '</span></li>').join('') +
          '</ul>' : '<p>No receipts yet.</p>') + '</article></div>';
    } catch (error) {
      if (!finished) status.textContent = error.message;
    } finally {
      busy = false;
      button.disabled = !active;
    }
  };
  button.addEventListener('click', () => refresh(true));
  const timer = setInterval(refresh, 3000);
  void refresh();
  return () => { finished = true; clearInterval(timer); };
}
