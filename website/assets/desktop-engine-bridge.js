import {renderEngineReceipt} from './desktop-engine-receipt.js?v=paired-charts';

const examples = {
  constraints: {domains: {morning: [1, 2, 3], evening: [1, 2, 3]},
    constraints: [{kind: 'all_different', variables: ['morning', 'evening']}],
    objective: {direction: 'maximise', terms: {morning: 2, evening: 1}}},
  deliberation: {examples: [{input: ' A ', output: 'a'}, {input: ' B ', output: 'b'}],
    holdout: [{input: ' C ', output: 'c'}, {input: ' D ', output: 'd'}],
    operations: ['upper', 'strip', 'lower']},
  deduction: {premises: ['rain', {implies: ['rain', 'wet']}], query: 'wet'},
  counterfactual: {values: {rain: true}, equations: {wet: 'rain'}, outcome: 'wet',
    interventions: [{name: 'Without rain', set: {rain: false}}]},
  'java-feedback': {bits: '101100'},
  'java-spectral': {amplitudes: [0, 0.05, 0.15, 0.4]},
  'java-ternary': {clarity: 0.82, floor: true},
  'java-qutrit': {bits: '0010 1101'},
};

export function mountDesktopBridge(lab) {
  lab.insertAdjacentHTML('beforebegin', `<section id="desktop-bridge" class="engine-bridge">
    <p class="bridge-kicker">Same computer · Desktop engine bridge</p><h2>Run this website with your desktop engines</h2>
    <p>Open the desktop app, connect below, then approve the connection in the local window. Results appear in both windows. Calculation inputs and results travel directly between them.</p>
    <div class="bridge-flow"><span>1 · Website input</span><span>2 · Desktop calculation</span><span>3 · Mirrored result</span></div>
    <div class="bridge-actions"><button type="button" data-connect>Connect desktop app</button><button type="button" data-disconnect disabled>Disconnect</button></div>
    <details><summary>Use a different desktop port</summary><label>Local port <input data-port type="number" value="8797" min="1024" max="65535"></label></details>
    <p data-status role="status">Browser engines are available below. Desktop connection is off.</p>
    <section><h3>Whole Engine Coordinator</h3>
    <p data-coordinator-status>Open the coordinator in Neural App and opt in to share its aggregate activity with this tab.</p>
    <div data-coordinator-map></div></section>
    <div class="columns"><form>
      <label>Desktop engine <select name="engine"><optgroup label="Python"><option value="constraints">Constraint solver</option><option value="deliberation">Task deliberation</option><option value="deduction">Logical deduction</option><option value="counterfactual">Counterfactual reasoning</option></optgroup><optgroup label="Java"><option value="java-feedback">Binary feedback inference</option><option value="java-spectral">Spectral response</option><option value="java-ternary">Ternary inference</option><option value="java-qutrit">Binary to qutrit phases</option></optgroup></select></label>
      <label>Desktop input (JSON)<textarea name="input" rows="9" maxlength="16000" required></textarea></label>
      <div class="bridge-actions"><button type="submit" disabled>Run on desktop</button><button type="button" data-example>Load example</button></div>
    </form><div data-receipt aria-live="polite"></div></div>
  </section>`);
  const bridge = document.querySelector('#desktop-bridge');
  const get = selector => bridge.querySelector(selector);
  const form = get('form');
  const engine = form.elements.engine;
  const input = form.elements.input;
  const status = get('[data-status]');
  const output = get('[data-receipt]');
  const run = get('button[type=submit]');
  const connect = get('[data-connect]');
  const disconnectButton = get('[data-disconnect]');
  const flow = get('.bridge-flow');
  let popup, origin, channel, timer, timeout, pending, ready = false;

  function tell(kind, extra = {}) {
    popup?.postMessage({type: `neural-desktop:${kind}`, channel, ...extra}, origin);
  }
  function disconnect(message, notify = true) {
    if (notify && popup && !popup.closed) tell('disconnect');
    clearInterval(timer);
    clearTimeout(timeout);
    pending = undefined;
    popup = undefined;
    ready = false;
    for (const option of engine.options) option.disabled = false;
    run.disabled = true;
    connect.disabled = false;
    disconnectButton.disabled = true;
    delete flow.dataset.connected;
    get('[data-coordinator-map]').replaceChildren();
    get('[data-coordinator-status]').textContent = 'Desktop activity sharing is disconnected.';
    status.textContent = message;
  }
  connect.onclick = () => {
    const port = get('[data-port]').valueAsNumber;
    if (!Number.isInteger(port) || port < 1024 || port > 65535) { status.textContent = 'Enter a valid desktop port.'; return; }
    origin = `http://127.0.0.1:${port}`;
    channel = crypto.randomUUID();
    popup = window.open(`${origin}/website-engines`, '_blank', 'popup,width=780,height=800');
    if (!popup) { status.textContent = 'Allow pop-ups for this site and retry.'; return; }
    connect.disabled = true;
    disconnectButton.disabled = false;
    status.textContent = 'Waiting for the desktop window. Approve the connection there.';
    const opened = Date.now();
    timer = setInterval(() => {
      if (popup.closed) { disconnect('Desktop window closed. Browser engines remain available.', false); return; }
      if (ready) { tell('coordinator'); return; }
      if (Date.now() - opened > 90000) { disconnect('Connection timed out. Check that the desktop app is running and retry.'); return; }
      tell('hello');
    }, 400);
  };
  disconnectButton.onclick = () => disconnect('Disconnected. Browser engines remain available.');
  window.addEventListener('message', event => {
    if (event.source !== popup || event.origin !== origin || event.data?.channel !== channel) return;
    const data = event.data;
    if (data.type === 'neural-desktop:waiting' && !ready) status.textContent = 'Desktop window found. Select Allow engine calculations there.';
    if (data.type === 'neural-desktop:closed') disconnect('Desktop connection ended.', false);
    if (data.type === 'neural-desktop:coordinator-status' && ready) {
      const summary = data.summary;
      const map = get('[data-coordinator-map]');
      map.replaceChildren();
      get('[data-coordinator-status]').textContent = summary
        ? `${summary.running ? 'Running' : 'Paused'} · ${summary.completed} study calculations · ${summary.feeds_received} public feeds received · ${summary.feed_items} feed items`
        : 'Select Share aggregate coordinator counts in the paired desktop connection window.';
      if (summary) {
        const list = document.createElement('ul');
        for (const [family, counts] of Object.entries(summary.groups)) {
          const item = document.createElement('li');
          const meter = document.createElement('meter');
          meter.max = Math.max(1, counts.mapped);
          meter.value = counts.completed;
          meter.setAttribute('aria-label', family + ' completed engines');
          item.append(`${family} · ${counts.completed} completed / ${counts.scheduled} scheduled / ${counts.mapped} mapped `, meter);
          list.append(item);
        }
        map.append(list);
      }
      return;
    }
    if (data.type === 'neural-desktop:ready') {
      ready = true;
      flow.dataset.connected = '';
      const supported = new Set(data.engines ?? []);
      for (const option of engine.options) option.disabled = !supported.has(option.value);
      if (!supported.has(engine.value)) { engine.value = engine.querySelector('option:enabled')?.value ?? ''; loadExample(); }
      run.disabled = false;
      status.textContent = `Desktop connected · ${supported.size} engines available. Choose an engine and run a calculation.`;
    }
    if (data.type !== 'neural-desktop:result' || data.id !== pending) return;
    clearTimeout(timeout);
    pending = undefined;
    run.disabled = !ready;
    if (data.error) { status.textContent = data.error; return; }
    renderEngineReceipt(output, data.receipt);
    status.textContent = 'Desktop result received and mirrored in the local window.';
  });
  function loadExample() { input.value = JSON.stringify(examples[engine.value], null, 2); }
  engine.onchange = loadExample;
  get('[data-example]').onclick = loadExample;
  form.onsubmit = event => {
    event.preventDefault();
    if (!ready || pending) return;
    try { JSON.parse(input.value); } catch { status.textContent = 'Enter a valid JSON object.'; return; }
    pending = crypto.randomUUID();
    run.disabled = true;
    output.replaceChildren();
    status.textContent = 'Desktop calculation running…';
    tell('run', {id: pending, engine: engine.value, input: input.value});
    timeout = setTimeout(() => {
      pending = undefined;
      run.disabled = !ready;
      status.textContent = 'No desktop result arrived. Check the connection window and retry.';
    }, 6500);
  };
  window.addEventListener('pagehide', () => { if (popup && !popup.closed) tell('disconnect'); });
  loadExample();
}
