import {solveConstraints} from './constraint-lab.js?v=1';
import {mountDeliberationPanels} from './deliberation-panels.js?v=runtime-labels';
import {mountDesktopBridge} from './desktop-engine-bridge.js?v=coordinator-counts';

// Numerical stages of the desktop QBiTerEngine, using an explicit sample for replay.
export function ternaryInference(clarity, floor, sample) {
  if (![clarity, sample].every(Number.isFinite) || clarity < 0 || clarity > 1 || sample < 0 || sample >= 1) {
    throw Error('Use clarity from 0 to 1 and a sample from 0 up to, but below, 1.');
  }
  const adjusted = Math.max(0, clarity - (floor ? 0 : .3));
  const level = [.1, .3, .4, .5, .6, .7, .8, .9].filter(threshold => adjusted >= threshold).length + 1;
  const weights = level >= 7 ? [.05, .15, .8] : level >= 4 ? [.1, .7, .2] : [.85, .1, .05];
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const probabilities = weights.map(weight => weight / total);
  const state = sample < probabilities[0] ? -1 : sample < probabilities[0] + probabilities[1] ? 0 : 1;
  return {adjusted, level, probabilities, state};
}

// Classical Fourier encoding from BinaryTernaryQutritTranslator.
export function qutritEncoding(input) {
  const bits = input.replace(/[\s_]/g, '');
  if (!/^[01]{1,4096}$/.test(bits)) throw Error('Enter 1 to 4,096 bits. Spaces and underscores are allowed.');
  const ternary = BigInt('0b' + bits).toString(3);
  let reconstructed = 0n;
  for (const trit of ternary) reconstructed = reconstructed * 3n + BigInt(trit);
  const recovered = reconstructed.toString(2).padStart(bits.length, '0');
  const stateFor = trit => [0, 1, 2].map(basis => {
    const phase = 2 * Math.PI * trit * basis / 3;
    return {phase, real: Math.cos(phase) / Math.sqrt(3), imaginary: Math.sin(phase) / Math.sqrt(3)};
  });
  return {bits, ternary, recovered, states: [...ternary.slice(0, 8)].map(trit => stateFor(Number(trit)))};
}

const example = {
  domains: {morning: [1, 2, 3], afternoon: [1, 2, 3], evening: [1, 2, 3]},
  constraints: [
    {kind: 'all_different', variables: ['morning', 'afternoon', 'evening']},
    {terms: {morning: 1, evening: -1}, relation: 'less_or_equal', value: 0},
  ],
  objective: {direction: 'maximise', terms: {morning: 3, afternoon: 1, evening: 2}},
};

const lab = typeof document === 'undefined' ? null : document.querySelector('#lab');
if (lab) {
  lab.innerHTML = `
  <section id="constraints"><p class="eyebrow">Browser · Constraint search</p><h2>Constraint solver</h2>
    <p>Assign three jobs to different time slots and maximise the score. Change the domains, constraints or objective to explore other schedules.</p>
    <div class="columns"><form><label>Constraint problem (JSON)<textarea name="problem" rows="12" maxlength="16000" required></textarea></label><button>Find assignment</button></form>
    <div class="result" aria-live="polite"></div></div>
  </section>
  <section id="inference"><p class="eyebrow">Browser · QBiTer simulation</p><h2>Ternary inference</h2>
    <p>Move the input and replay the same sample to see how a nine-level score becomes a distribution over three simulated states.</p>
    <div class="columns"><form><label for="clarity">Clarity <output id="clarity-value" for="clarity"></output></label><input id="clarity" name="clarity" type="range" min="0" max="1" step=".01" value=".82">
    <label for="floor">Apply the floor condition</label><input id="floor" name="floor" type="checkbox" checked>
    <label for="sample">Reproducible sample (0 to below 1)</label><input id="sample" name="sample" type="number" min="0" max="0.9999" step="any" value=".5" required><button>Simulate state</button></form>
    <div class="result" aria-live="polite"></div></div>
  </section>
  <section id="encoding"><p class="eyebrow">Browser · Fourier encoding</p><h2>Binary to qutrit phases</h2>
    <p>See the three complex-amplitude directions for each of the first eight trits. These are classical calculations of encoded states.</p>
    <div class="columns"><form><label>Binary digits<textarea name="bits" rows="3" maxlength="8192" required>0010 1101</textarea></label><button>Encode and verify</button></form>
    <div class="result" aria-live="polite"></div></div>
  </section>`;

  // Only numeric results and fixed labels go into generated markup.
  const stat = (name, value) => `<span class="stat"><strong>${value}</strong>${name}</span>`;
  function bind(id, run) {
    const section = lab.querySelector(`#${id}`);
    const form = section.querySelector('form');
    const result = section.querySelector('.result');
    const update = () => {
      try { run(form.elements, result); }
      catch (error) { result.textContent = error.message; }
    };
    form.addEventListener('submit', event => { event.preventDefault(); update(); });
    return {form, update};
  }
  const solver = bind('constraints', (fields, result) => {
    const report = solveConstraints(JSON.parse(fields.problem.value));
    result.innerHTML = `<div class="stats">${stat('Result', report.status)}${stat('Nodes visited', report.nodes)}${stat('Branches pruned', report.pruned)}</div>
      <p>${report.budget_exhausted ? 'Stopped at the browser budget. Search conclusions remain open.' : report.verified ? 'Assignment independently verified.' : 'No satisfying assignment in these domains.'}</p>
      <details><summary>Full solver report</summary><pre></pre></details>`;
    const summary = document.createElement('pre');
    summary.textContent = report.assignment ? Object.entries(report.assignment).map(([name, value]) => `${name} → ${value}`).join('\n') : '';
    if (report.assignment) result.querySelector('details').before(summary);
    if (report.objective_value !== null) summary.textContent += `\nObjective score → ${report.objective_value}`;
    result.querySelector('details pre').textContent = JSON.stringify(report, null, 2);
  });
  solver.form.elements.problem.value = JSON.stringify(example, null, 2);
  solver.update();

  const inference = bind('inference', (fields, result) => {
    const report = ternaryInference(fields.clarity.valueAsNumber, fields.floor.checked, fields.sample.valueAsNumber);
    result.innerHTML = `<div class="stats">${stat('Level', report.level)}${stat('Sampled state', report.state)}${stat('Adjusted input', report.adjusted.toFixed(2))}</div>
      <div class="bars">${report.probabilities.map((value, i) => `<label>State ${i - 1}<meter min="0" max="1" value="${value}"></meter><span>${(value * 100).toFixed(0)}%</span></label>`).join('')}</div>`;
  });
  const clarity = inference.form.elements.clarity;
  const showClarity = () => { document.querySelector('#clarity-value').textContent = clarity.value; };
  clarity.addEventListener('input', showClarity);
  showClarity();
  inference.update();

  bind('encoding', (fields, result) => {
    const report = qutritEncoding(fields.bits.value);
    result.innerHTML = `<div class="stats">${stat('Binary digits', report.bits.length)}${stat('Ternary digits', report.ternary.length)}${stat('Round trip', report.recovered === report.bits ? 'Verified' : 'Failed')}</div>
      <pre></pre><div class="phases">${report.states.map((state, index) => `<figure><figcaption>Trit ${index + 1} · ${report.ternary[index]}</figcaption>${state.map((component, basis) => `<span class="dial" role="img" aria-label="Basis ${basis}, phase ${(component.phase * 180 / Math.PI % 360).toFixed(0)} degrees"><i style="transform:rotate(${-component.phase}rad)"></i></span>`).join('')}</figure>`).join('')}</div>`;
    result.querySelector('pre').textContent = `Binary  ${report.bits}\nTernary ${report.ternary}`;
  }).update();
  mountDeliberationPanels(lab);
  mountDesktopBridge(lab);
}
