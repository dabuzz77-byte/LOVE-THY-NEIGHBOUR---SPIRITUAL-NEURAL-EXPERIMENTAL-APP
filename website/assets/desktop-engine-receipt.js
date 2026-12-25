const labels = {constraints: 'Constraint solver', deliberation: 'Task deliberation',
  deduction: 'Logical deduction', counterfactual: 'Counterfactual reasoning',
  'java-feedback': 'Binary feedback inference', 'java-spectral': 'Spectral response',
  'java-ternary': 'Ternary inference', 'java-qutrit': 'Binary to qutrit phases'};

export function renderEngineReceipt(host, receipt) {
  host.replaceChildren();
  const add = (parent, tag, text, className) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = text;
    parent.append(element);
    return element;
  };
  const result = receipt.result;
  const visual = add(host, 'article', '', 'bridge-receipt');
  add(visual, 'p', `Computed on desktop · ${receipt.runtime === 'desktop-java' ? 'Java' : 'Python'}`, 'bridge-kicker');
  add(visual, 'h3', labels[receipt.engine] || 'Engine result');
  const stats = add(visual, 'div', '', 'bridge-stats');
  const stat = (label, value) => {
    const tile = add(stats, 'div', '', 'bridge-tile');
    add(tile, 'strong', String(value));
    add(tile, 'span', label);
  };
  const flow = values => {
    const list = add(visual, 'ol', '', 'bridge-steps');
    for (const value of values) add(list, 'li', String(value));
  };
  const bars = (values, name) => {
    const graph = add(visual, 'div', '', 'bridge-meter-grid');
    values.forEach((value, index) => {
      const row = add(graph, 'label', '');
      add(row, 'span', name(index));
      const meter = add(row, 'meter', '');
      meter.min = 0;
      meter.max = 1;
      meter.value = value;
      add(row, 'span', value.toFixed(3));
    });
  };
  if (receipt.engine === 'constraints') {
    stat('Result', result.status);
    stat('Search nodes', result.nodes);
    stat('Pruned', result.pruned);
    if (result.objective_value !== null) stat('Objective', result.objective_value);
    if (result.assignment) flow(Object.entries(result.assignment).map(([key, value]) => `${key} → ${value}`));
  } else if (receipt.engine === 'deliberation') {
    stat('Result', result.status);
    stat('Predicted branches', result.tested);
    stat('Acceptance rounds', result.acceptance_reveals);
    stat('Rejected branches', result.rejected);
    if (result.solution) flow(result.solution.length ? result.solution : ['Identity']);
  } else if (receipt.engine === 'deduction') {
    stat('Conclusion', result.status);
    stat('Worlds checked', result.worlds_examined);
    stat('Query true', result.query_true_worlds_examined);
    stat('Query false', result.query_false_worlds_examined);
  } else if (receipt.engine === 'counterfactual') {
    stat('Baseline outcome', result.baseline_outcome);
    stat('Interventions', result.interventions.length);
    flow(result.interventions.map(row => `${row.name} → ${row.outcome ? 'true' : 'false'}`));
  } else if (receipt.engine === 'java-feedback' || receipt.engine === 'java-spectral') {
    stat('Live salience', result.salience.toFixed(3));
    bars(result.scores, index => `Node ${index + 1}`);
  } else if (receipt.engine === 'java-ternary') {
    stat('Clarity level', result.level);
    stat('Sampled state', result.state);
    bars(result.probabilities, index => `State ${index - 1}`);
  } else if (receipt.engine === 'java-qutrit') {
    stat('Binary width', result.bits.length);
    stat('Ternary digits', result.ternary.length);
    stat('Round trip', result.verified ? 'Verified' : 'Failed');
    const graph = add(visual, 'div', '', 'bridge-phase-grid');
    result.states.forEach(({trit, phases}, index) => {
      const figure = add(graph, 'figure', '');
      add(figure, 'figcaption', `Trit ${index + 1} · ${trit}`);
      phases.forEach((phase, basis) => {
        const dial = add(figure, 'span', '', 'bridge-dial');
        dial.setAttribute('role', 'img');
        dial.setAttribute('aria-label', `Basis ${basis}, ${((Math.round(phase * 180 / Math.PI) + 360) % 360)} degrees`);
        add(dial, 'i', '').style.transform = `rotate(${-phase}rad)`;
      });
    });
  }
  const details = add(visual, 'details', '');
  add(details, 'summary', 'Inspect the desktop result');
  add(details, 'pre', JSON.stringify(result, null, 2));
}
