import {deduction, counterfactual, classifyActivity} from './compact-reasoning.js?v=2';

export function forecast(values) {
  const errors = { persistence: [], trend: [] };
  let previous;
  let method = 'persistence';
  let estimates;
  const rows = values.map((observed, index) => {
    const predicted = estimates?.[method];
    if (estimates) {
      for (const candidate of Object.keys(errors)) {
        errors[candidate].push(Math.abs(observed - estimates[candidate]));
        if (errors[candidate].length > 16) errors[candidate].shift();
      }
    }
    const mae = Object.fromEntries(Object.entries(errors).map(([key, scores]) => [
      key, scores.length ? scores.reduce((total, score) => total + score, 0) / scores.length : null,
    ]));
    const tested = errors.persistence.length;
    method = tested >= 6 && mae.trend < mae.persistence ? 'trend' : 'persistence';
    estimates = { persistence: observed, trend: observed + (index ? observed - previous : 0) };
    previous = observed;
    return { observation: index + 1, observed, predicted, tested, mae, method, next: estimates[method] };
  });
  return rows;
}

export function rotatePoint([x, y, z]) {
  return { original: [x, y, z], quarterTurnX: [x, -z, y], quarterTurnZ: [-y, x, z], distance: Math.hypot(x, y, z) };
}

export function resonance(cycles) {
  let coherence = 0.001;
  let phase = 0;
  for (let cycle = 1; cycle <= cycles; cycle++) {
    phase = Math.sin(cycle * 7.83 * 0.1);
    coherence += (1 - coherence) * cycle * (1 / 7.83) * 0.000002;
    if (coherence >= 1) return { cycles: cycle, phase, coherence: 1 };
  }
  return { cycles, phase, coherence };
}

const modes = {
  deduction: {
    sample: JSON.stringify({premises: [{implies: ['rain', 'wet']}, 'rain'], query: 'wet'}, null, 2),
    label: 'Premises and query (JSON)',
    hint: 'Checks up to 4,096 truth assignments. Operators are all, any, not, implies, iff and xor. Results include a supporting assignment or counterexample when one exists.',
    run: raw => JSON.stringify(deduction(JSON.parse(raw)), null, 2),
  },
  counterfactual: {
    sample: JSON.stringify({values: {rain: true, sprinkler: false}, equations: {wet: {any: ['rain', 'sprinkler']}}, outcome: 'wet', interventions: [{name: 'Without rain', set: {rain: false}}]}, null, 2),
    label: 'Inputs, equations and interventions (JSON)',
    hint: 'Compare the baseline with changes you explicitly make. The result follows the supplied equations. The engine checks for cycles before evaluating them.',
    run: raw => JSON.stringify(counterfactual(JSON.parse(raw)), null, 2),
  },
  activity: {
    sample: '0.9, 0.4, 0.05', label: 'CPU, memory and network activity (0 to 1)',
    hint: 'Runs the Java engine’s 3–10–4 neural classifier with weights trained on synthetic activity examples. Enter three sample readings. The page does not read your device telemetry.',
    run(raw) {
      const {winner, scores} = classifyActivity(raw.trim().split(/[\s,]+/).map(number));
      return `Predicted activity: ${winner}\n\n${Object.entries(scores).map(([label, score]) => `${label}: ${(100 * score).toFixed(2)}%`).join('\n')}`;
    },
  },
  forecast: {
    sample: '3, 5, 7, 9, 11, 13, 15, 17', label: 'Measurements in time order',
    hint: 'The Python forecasting lane compares the last value with the last observed trend. After six tests it selects the lower rolling mean absolute error, using up to sixteen previous errors.',
    run(raw) {
      const tokens = raw.trim().split(/[\s,]+/);
      if (tokens.length < 2 || tokens.length > 128) throw Error('Enter 2 to 128 measurements.');
      const rows = forecast(tokens.map(number));
      const last = rows.at(-1);
      return `Next prediction: ${last.next} (${last.method})\nTests in current window: ${last.tested}\nMean absolute error · last value: ${last.mae.persistence}\nMean absolute error · trend: ${last.mae.trend}\n\nObservation | Measured | Predicted before measurement\n${rows.map(r => `${r.observation} | ${r.observed} | ${r.predicted ?? '—'}`).join('\n')}`;
    },
  },
  rotation: {
    sample: '2, 3, 4', label: 'Point coordinates (x, y, z)',
    hint: 'The Python thinking-plane engine applies rigid quarter-turns. Each transform moves the coordinates and preserves the distance from the origin.',
    run(raw) {
      const tokens = raw.trim().split(/[\s,]+/);
      if (tokens.length !== 3) throw Error('Enter exactly three coordinates.');
      const point = rotatePoint(tokens.map(number));
      return `Original: (${point.original.join(', ')})\nQuarter-turn about X: (${point.quarterTurnX.join(', ')})\nQuarter-turn about Z: (${point.quarterTurnZ.join(', ')})\nDistance from origin: ${point.distance}`;
    },
  },
  resonance: {
    sample: '1000', label: 'Number of cycles',
    hint: 'The Java resonant kernel updates a sine phase and a coherence variable each cycle. These are simulation values produced by the kernel’s recurrence.',
    run(raw) {
      const cycles = number(raw.trim());
      if (!Number.isInteger(cycles) || cycles < 1 || cycles > 10000) throw Error('Enter a whole number from 1 to 10,000.');
      const result = resonance(cycles);
      return `Cycles run: ${result.cycles}\nPhase: ${result.phase.toFixed(8)}\nCoherence: ${result.coherence.toFixed(8)}`;
    },
  },
};

function number(value) {
  const result = Number(value);
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(value) || !Number.isFinite(result) || Math.abs(result) > 1e12) {
    throw Error('Use finite decimal numbers with magnitude at most one trillion.');
  }
  return result;
}

export function mountCompactEngines(host) {
  host.innerHTML = `<h2 id="compact-engines">Compact desktop engines</h2>
  <p>Run Python and Java engine calculations in your browser. Inputs stay in this panel. The desktop app provides the wider reasoning workspace, source libraries and background services.</p>
  <form>
    <label>Engine <select><option value="forecast">Rolling forecast · Python</option><option value="deduction">Logical deduction · Python</option><option value="counterfactual">Counterfactual reasoning · Python</option><option value="activity">Neural activity classifier · Java</option><option value="rotation">Thinking-plane rotation · Python</option><option value="resonance">Resonant compute kernel · Java</option></select></label>
    <p data-engine-hint></p>
    <label><span data-input-label></span><textarea rows="2" maxlength="4096" style="display:block;width:100%" spellcheck="false"></textarea></label>
    <div class="actions"><button type="submit">Run engine</button><button type="button">Load example</button></div>
    <p data-engine-status role="status"></p>
    <pre hidden style="white-space:pre-wrap;overflow-wrap:anywhere;max-height:22rem;overflow:auto" tabindex="0" aria-label="Engine results"></pre>
  </form>`;
  const form = host.querySelector('form');
  const select = host.querySelector('select');
  const input = host.querySelector('textarea');
  const status = host.querySelector('[role=status]');
  const output = host.querySelector('pre');
  function clearResult() {
    status.textContent = '';
    output.hidden = true;
    output.textContent = '';
  }
  function loadExample() {
    const mode = modes[select.value];
    host.querySelector('[data-engine-hint]').textContent = mode.hint;
    host.querySelector('[data-input-label]').textContent = mode.label;
    input.value = mode.sample;
    input.rows = select.value === 'deduction' || select.value === 'counterfactual' ? 12 : 2;
    clearResult();
  }
  select.addEventListener('change', loadExample);
  host.querySelector('button[type=button]').addEventListener('click', loadExample);
  input.addEventListener('input', clearResult);
  form.addEventListener('submit', event => {
    event.preventDefault();
    clearResult();
    try {
      output.textContent = modes[select.value].run(input.value);
      output.hidden = false;
      status.textContent = 'Calculation complete.';
    } catch (error) {
      status.textContent = error.message;
    }
  });
  loadExample();
}
