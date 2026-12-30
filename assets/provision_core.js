import {assessProvision, provisionActivity, reviewCases} from './provision_review.js';

export function mountProvisionCore(host, api, navigate) {
  host.innerHTML = `<section class="panel pad provision-core">
    <style>
    .provision-core .grid {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:12px;margin:16px 0}
    .provision-core article {border:1px solid #70869c;border-radius:12px;padding:14px}
    .provision-core article h3,.provision-core article h4 {margin:0 0 8px}
    .provision-core .flow {border-left:4px solid #5286a2;padding-left:16px}
    .provision-core .result {font-weight:700}
    .provision-core [data-routes] {max-height:28rem;overflow:auto}
    </style>
    <h2>Provision Processing Core</h2>
    <p class="flow">Offer and evidence → Truth, Care, Consent and Delivery → Preserve, confirm or repair → Handoff and receipt</p>
    <button data-provision>Open Daily Provision</button>
    <h3>Practice cases</h3>
    <label class="field">Case<select data-case></select></label>
    <p data-result class="result" role="status"></p>
    <div data-findings class="grid"></div>
    <h3>Daily Provision activity</h3>
    <p>This session’s recorded reviews show decisions and check statuses. Case details stay in the handoff log.</p>
    <ol data-activity></ol>
    <h3>App engine activity</h3>
    <p data-engine-status role="status">Reading coordinator activity…</p>
    <div class="grid" data-engines></div>
    <details><summary>Python and Java engine routes</summary><div class="grid" data-routes></div></details><button data-coordinator>Open Tesseract Processing Core</button> <button data-learning>Open Four-Way Learning and Refinement</button>
    <details><summary>How the older logic connects</summary>
      <dl>
        <dt>Python · Daily Provision</dt><dd>The existing planner sends Choice, Action and Consequence to the app’s study circuit. The food handoff review uses the structured evidence entered by the coordinator.</dd>
        <dt>Python · Action Review</dt><dd>The native command “assess proposed action:” reviews attributed claims and includes the consequences of inaction. It runs through the existing native workspace.</dd>
        <dt>Python and Java · VirtueBackbone</dt><dd>The preserved Python backbone and Java client provide message transport. The coordinator counts below come from the app’s current engine inventory and recorded runs. Pantry decisions come from the four evidence checks above.</dd>
      </dl>
    </details>
  </section>`;
  const get = key => host.querySelector('[data-' + key + ']');
  const add = (parent, tag, content) => {
    const element = document.createElement(tag);
    element.textContent = content;
    parent.append(element);
    return element;
  };
  const names = {'hold-good': 'Preserve the plan', confirm: 'Confirm what is missing', repair: 'Repair the harmful part'};
  reviewCases.forEach((item, index) => {
    add(get('case'), 'option', item.name).value = index;
  });
  function showCase() {
    const item = reviewCases[Number(get('case').value)];
    const result = assessProvision(item.facts);
    get('result').textContent = names[result.decision] + ' · ' +
      (result.decision === item.expected ? 'Matches expected decision' : 'Decision differs from expectation');
    get('findings').replaceChildren();
    for (const finding of result.findings) {
      const card = add(get('findings'), 'article', '');
      add(card, 'h4', finding.label + ' · ' + finding.status);
      add(card, 'p', finding.evidence || 'Evidence needed.');
      add(card, 'p', finding.consequence);
    }
  }
  showCase();
  get('case').onchange = showCase;
  const recent = provisionActivity();
  for (const entry of recent) {
    add(get('activity'), 'li', new Date(entry.at).toLocaleTimeString() + ' · ' + names[entry.decision] +
      ' · ' + entry.findings.map(({key, status}) => key + ' ' + status).join(', '));
  }
  if (!recent.length) add(get('activity'), 'li', 'No handoff reviews recorded in this session.');
  get('provision').onclick = () => navigate('dailyprovision');
  get('coordinator').onclick = () => navigate('wholeenginecoordinator');
  get('learning').onclick = () => navigate('ethicallearning');

  let closed = false;
  let timer;
  async function refresh() {
    try {
      const view = await api('whole-engine-coordinator');
      const groups = new Map();
      const routes = (view.engines || []).filter(row => /python|java|virtue/i.test(row.kind + ' ' + row.id));
      for (const row of view.engines || []) {
        const counts = groups.get(row.kind) || {mapped: 0, scheduled: 0, completed: 0};
        counts.mapped++;
        counts.scheduled += Number(row.mode === 'scheduled adapter');
        counts.completed += Number(row.activity?.status === 'completed study calculation');
        groups.set(row.kind, counts);
      }
      if (closed) return;
      get('engine-status').textContent = (view.enabled ? 'Coordinator running' : 'Coordinator paused') +
        ' · ' + view.sequence + ' recorded cycles';
      get('engines').replaceChildren();
      for (const [kind, counts] of groups) {
        const card = add(get('engines'), 'article', '');
        add(card, 'h4', kind);
        add(card, 'p', counts.mapped + ' mapped · ' + counts.scheduled + ' scheduled');
        const bar = add(card, 'progress', '');
        bar.max = Math.max(1, counts.mapped);
        bar.value = counts.completed;
        bar.setAttribute('aria-label', kind + ' engines with a completed calculation');
        add(card, 'p', counts.completed + ' with a completed calculation');
      }
      get('routes').replaceChildren();
      for (const row of routes) {
        const card = add(get('routes'), 'article', '');
        add(card, 'h4', row.title || row.name || row.id);
        add(card, 'p', row.id + ' · ' + row.kind);
        add(card, 'p', row.mode + ' · ' + (row.activity?.status || 'No recorded activity'));
      }
      if (!routes.length) add(get('routes'), 'p', 'No Python or Java routes reported by the coordinator.');
    } catch (error) {
      if (!closed) get('engine-status').textContent = error.message;
    } finally {
      if (!closed) timer = setTimeout(refresh, 5000);
    }
  }
  refresh();
  return () => {closed = true; clearTimeout(timer);};
}
