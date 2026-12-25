import {deliberate, feedbackInference, spectralInference} from './task-deliberation.js?v=1';

const sample = {
  examples: [{input: '  HELLO  ', output: 'hello'}, {input: '  WORLD', output: 'world'}],
  holdout: [{input: '  BLUE SKY  ', output: 'blue sky'}, {input: '   NIGHT ', output: 'night'}],
  operations: ['upper', 'strip', 'lower', 'reverse'],
  max_depth: 3,
};

export function mountDeliberationPanels(host) {
  host.insertAdjacentHTML('afterbegin', `
    <section id="deliberation"><p class="eyebrow">Browser · Task deliberation</p><h2>Predict, check and revise</h2>
      <p>Give the engine example inputs and outputs. It tests short sequences of operations, checks promising branches on separate acceptance cases, and shows why branches were rejected.</p>
      <div class="columns"><form><label>Task contract (JSON)<textarea name="contract" rows="12" maxlength="16000" required></textarea></label>
        <details><summary>Available operations</summary><p>strip, lower, upper, reverse, to-lines, join-lines, sort, unique, words, length, increment, double, absolute, negate, sum, sort-numbers</p></details>
        <button>Run deliberation</button></form><div class="result" aria-live="polite"></div></div>
    </section>
    <section id="feedback"><p class="eyebrow">Browser · Binary feedback simulation</p><h2>Binary feedback inference</h2>
      <p>Watch how individual feedback bits change the confidence score for each simulated node.</p>
      <div class="columns"><form><label>Feedback bits (1–6)<input name="signal" value="101100" maxlength="6" required></label>
        <label>Simulation clock (ms)<input name="clock" type="number" min="0" max="10000000" value="250" required></label>
        <label>Noise sample (0–1)<input name="noise" type="number" min="0" max="1" step="any" value="0.25" required></label>
        <button>Trace feedback</button></form><div class="result" aria-live="polite"></div></div>
    </section>
    <section id="spectral"><p class="eyebrow">Browser · Spectral simulation</p><h2>Spectral response</h2>
      <p>Compare simulated node responses to six amplitudes or fewer. Keep the clock and noise fixed to replay a result.</p>
      <div class="columns"><form><label>Amplitudes (0–1, separated by commas)<input name="signal" value="0, 0.05, 0.15, 0.4" maxlength="120" required></label>
        <label>Simulation clock (ms)<input name="clock" type="number" min="0" max="10000000" value="250" required></label>
        <label>Noise sample (0–1)<input name="noise" type="number" min="0" max="1" step="any" value="0.25" required></label>
        <button>Trace amplitudes</button></form><div class="result" aria-live="polite"></div></div>
    </section>`);

  function connect(id, calculate) {
    const section = host.querySelector(`#${id}`);
    const form = section.querySelector('form');
    const result = section.querySelector('.result');
    const run = () => {
      try { calculate(form.elements, result); }
      catch (error) { result.textContent = error.message; }
    };
    form.addEventListener('submit', event => { event.preventDefault(); run(); });
    return {form, run};
  }
  const task = connect('deliberation', (fields, result) => {
    const report = deliberate(JSON.parse(fields.contract.value));
    result.innerHTML = `<ol class="engine-steps"><li>Predict<br><strong>${report.tested} branches</strong></li><li>Check<br><strong>${report.acceptanceReveals} acceptance rounds</strong></li><li>Revise<br><strong>${report.rejected} rejected</strong></li></ol>
      <p><strong>${report.status}</strong></p><p data-program></p><ol class="branch-trace"></ol><details><summary>Inspect last counterexample and branch checks</summary><pre></pre></details>`;
    result.querySelector('[data-program]').textContent = report.program ? (report.program.join(' → ') || 'Identity') :
      report.status === 'budget-exhausted' ? 'Search stopped at the browser budget.' : 'No passing branch in the explored operation set.';
    for (const branch of report.branches) {
      const item = document.createElement('li');
      const checks = [...branch.examples, ...branch.acceptance];
      item.textContent = `${branch.program.join(' → ') || 'Identity'} · ${checks.filter(check => check.passed).length}/${checks.length} checks passed`;
      result.querySelector('.branch-trace').append(item);
    }
    result.querySelector('pre').textContent = JSON.stringify({lastCounterexample: report.lastCounterexample, branches: report.branches}, null, 2);
  });
  task.form.elements.contract.value = JSON.stringify(sample, null, 2);
  task.run();

  function displayScores(fields, result, values, infer) {
    const clock = fields.clock.valueAsNumber;
    const noise = fields.noise.valueAsNumber;
    if (!Number.isFinite(clock) || clock < 0 || clock > 1e7 || !Number.isFinite(noise) || noise < 0 || noise > 1) {
      throw Error('Enter a clock value from 0 to 10,000,000 and noise from 0 to 1.');
    }
    const {salience, scores} = infer(values, clock, noise);
    result.innerHTML = `<p><strong>Salience ${salience.toFixed(3)}</strong></p><div class="bars node-bars">${scores.map((score, i) =>
      `<label>Node ${i + 1}<meter min="0" max="1" value="${score}"></meter><span>${score.toFixed(3)}</span></label>`).join('')}</div>`;
  }
  connect('feedback', (fields, result) => {
    if (!/^[01]{1,6}$/.test(fields.signal.value)) throw Error('Enter 1–6 binary digits.');
    displayScores(fields, result, [...fields.signal.value].map(Number), feedbackInference);
  }).run();
  connect('spectral', (fields, result) => {
    const tokens = fields.signal.value.trim().split(/\s*,\s*/);
    const amplitudes = tokens.map(Number);
    if (tokens.length > 6 || tokens.some((token, i) => !token || !Number.isFinite(amplitudes[i]) || amplitudes[i] < 0 || amplitudes[i] > 1)) {
      throw Error('Enter 1–6 amplitudes from 0 to 1, separated by commas.');
    }
    displayScores(fields, result, amplitudes, spectralInference);
  }).run();
}
