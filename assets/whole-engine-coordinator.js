const colors = ['#98d5ff', '#ddbd84', '#9de9c7', '#ceaefa', '#f2a395', '#93caed'];
const safe = value => String(value ?? '').replace(/[&<>"']/g, character =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[character]));

export function mountWholeEngineCoordinator(host, api, navigation) {
  host.innerHTML = `<style>
  .whole-engine{max-width:74rem;margin:auto}.whole-engine svg{width:100%;display:block;background:#111d2d;border-radius:1rem}
  .whole-engine .controls{display:flex;align-items:center;gap:.8rem;flex-wrap:wrap;margin:1rem 0}
  .whole-engine .key{display:flex;flex-wrap:wrap;gap:.4rem 1rem;margin:.8rem 0}.whole-engine .key span{border-left:4px solid;padding-left:.45rem}
  .whole-engine .table-scroll{overflow:auto;max-height:27rem}.whole-engine table{width:100%;text-align:left;border-collapse:collapse}
  .whole-engine td,.whole-engine th{padding:.45rem;border-bottom:1px solid #687481}
  .whole-engine pre{white-space:pre-wrap;overflow-wrap:anywhere}.whole-engine summary{cursor:pointer}
  .whole-engine .pulse{animation:whole-signal 1.2s ease-in-out infinite alternate}
  @keyframes whole-signal{to{opacity:.46}}
  @media(prefers-reduced-motion:reduce){.whole-engine .pulse{animation:none}}
  </style><section class="whole-engine">
  <p>The coordinator pairs guided teachings with relevant public references and runs local Python and Java study calculations. It records results and sends attributed study packets to the local engine bus.</p>
  <div class="controls"><button type="button" data-toggle>Start continuous study</button><span data-status role="status"></span></div>
  <svg viewBox="0 0 900 460" role="img" aria-labelledby="whole-engine-map-title">
    <title id="whole-engine-map-title">Engine activity from teaching and public references to local decisions and receipts</title>
    <g data-map></g>
  </svg>
  <div class="key" data-key></div>
  <p data-feeds></p>
  <details><summary>Public feed status</summary><ul data-feed-list></ul><p><a href="#languagelearning">Manage scheduled learning sources</a></p></details>
  <h2>Latest study receipt</h2><div data-receipt></div>
  <h2>Engine coverage</h2>
  <p>Scheduled adapters run study calculations. Observed sections report activity from their normal runtime. Some sections require their own inputs or controls.</p>
  <label>Filter engines <input type="search" data-filter></label>
  <div class="table-scroll"><table><thead><tr><th>Engine</th><th>Family</th><th>Participation</th><th>Latest activity</th></tr></thead><tbody data-engines></tbody></table></div>
  </section>`;
  const find = selector => host.querySelector(selector);
  const toggle = find('[data-toggle]');
  const status = find('[data-status]');
  const filter = find('[data-filter]');
  let disposed = false;
  let busy = false;
  const tools = navigation.flatMap(([group, entries]) => entries
    .filter(([id]) => id !== 'wholeenginecoordinator')
    .map(([id, name]) => ({id, name, kind: group, mode: 'Section controls'})));
  let state = {engines: tools, recent: [], sources: {}};
  let displayedReceipt;

  function drawMap() {
    const kinds = [...new Set(state.engines.map(row => row.kind))];
    const nodes = state.engines.map((row, index) => {
      const angle = index * 2.399963;
      const radius = Math.sqrt((index + 12) / (state.engines.length + 12));
      const x = 450 + Math.cos(angle) * radius * 303;
      const y = 244 + Math.sin(angle) * radius * 158;
      const active = row.activity?.time && Date.now() / 1000 - row.activity.time < 20;
      const fill = colors[kinds.indexOf(row.kind) % colors.length];
      return `<g><title>${safe(row.name)} · ${safe(row.mode)}</title>${active ? `<path d="M450 244L${x} ${y}" stroke="${fill}" opacity=".25"/>` : ''}
        <circle cx="${x}" cy="${y}" r="${active ? 5 : 2.8}" fill="${fill}" opacity="${active ? 1 : .53}" class="${active && state.enabled ? 'pulse' : ''}"/></g>`;
    }).join('');
    find('[data-map]').innerHTML = `<defs><radialGradient id="whole-engine-glow"><stop stop-color="#315979"/><stop offset="1" stop-color="#111d2d"/></radialGradient></defs>
      <ellipse cx="450" cy="244" rx="320" ry="171" fill="url(#whole-engine-glow)" stroke="#466879"/>
      <g fill="none" stroke="#86a5be" opacity=".7"><path d="M174 52Q305 58 411 200M726 52Q600 57 489 200M450 286V420" stroke-dasharray="5 6"/></g>
      ${nodes}
      <circle cx="450" cy="244" r="46" fill="#192c43" stroke="#c6ecff" stroke-width="2"/>
      <g fill="#edf7ff" font-family="system-ui,sans-serif" text-anchor="middle" font-size="16">
        <text x="174" y="46">Guided teachings</text><text x="726" y="46">Public references</text>
        <text x="450" y="241">Study</text><text x="450" y="261">cycle</text>
        <text x="450" y="440">Local receipts and engine bus</text>
      </g>`;
    find('[data-key]').innerHTML = kinds.map((kind, index) =>
      `<span style="border-color:${colors[index % colors.length]}">${safe(kind)}</span>`).join('');
  }

  function drawTable() {
    const query = filter.value.trim().toLowerCase();
    find('[data-engines]').innerHTML = state.engines.filter(row =>
      [row.id, row.name, row.kind, row.mode].some(value => value.toLowerCase().includes(query))).map(row =>
      `<tr><td>${safe(row.name)}</td><td>${safe(row.kind)}</td><td>${safe(row.mode)}</td><td>${safe(row.activity?.status ?? row.activity?.kind ?? 'Awaiting activity')}</td></tr>`).join('');
  }

  function draw() {
    toggle.textContent = state.enabled ? 'Pause continuous study' : 'Start continuous study';
    status.textContent = `${state.enabled ? 'Running' : 'Paused'} · ${state.sequence} completed · ${state.engines.length} mapped${state.error ? ' · ' + state.error : ''}`;
    const sources = state.sources;
    find('[data-feeds]').textContent = sources.teaching_count
      ? `${sources.teaching_count} teaching entries · ${sources.public_reference_count} public HTTPS references · Feed refresh ${sources.feeds_enabled ? 'every ' + sources.feed_interval_seconds / 60 + ' minutes' : 'paused in source settings'}`
      : 'Start study to load the curriculum and source inventory.';
    find('[data-feed-list]').innerHTML = (sources.feed_status ?? []).map(row =>
      `<li>${safe(row.name)} · ${safe(row.status)}${row.items === undefined ? '' : ' · ' + safe(row.items) + ' items'}</li>`).join('')
      || '<li>Awaiting a public feed receipt.</li>';
    drawMap();
    drawTable();
    const receipt = state.recent[0];
    if (displayedReceipt === receipt?.time && displayedReceipt !== undefined) return;
    displayedReceipt = receipt?.time;
    find('[data-receipt]').innerHTML = receipt
      ? `<p><strong>${safe(receipt.engine)}</strong> · ${safe(receipt.runtime)} · ${safe(receipt.lesson)} · ${safe(receipt.scope)}</p>
         <p>${safe(receipt.lesson_sample)}</p><p><strong>Study decision</strong> · ${safe(receipt.decision)}</p><details><summary>Calculation and reference provenance</summary>
         <pre>${safe(receipt.result)}</pre><ul>${receipt.references.map(row => `<li><a href="${safe(row.url)}" target="_blank" rel="noopener">${safe(row.title)}</a> · ${safe(row.source)}</li>`).join('')}</ul></details>`
      : '<p>Awaiting the first calculation.</p>';
  }

  async function update(command) {
    if (busy || disposed) return;
    busy = true;
    toggle.disabled = true;
    try {
      const next = await api('whole-engine-coordinator', command);
      if (!disposed) {
        const engines = new Map(next.engines.map(row => [row.id, row]));
        for (const row of tools) if (!engines.has(row.id)) engines.set(row.id, row);
        state = {...next, engines: [...engines.values()]};
        draw();
      }
    } catch (error) {
      if (!disposed) status.textContent = error.message;
    } finally {
      busy = false;
      toggle.disabled = false;
    }
  }
  filter.addEventListener('input', drawTable);
  toggle.addEventListener('click', () => update({enabled: !state.enabled}));
  update();
  const timer = setInterval(() => update(), 4000);
  return () => {
    disposed = true;
    clearInterval(timer);
  };
}
