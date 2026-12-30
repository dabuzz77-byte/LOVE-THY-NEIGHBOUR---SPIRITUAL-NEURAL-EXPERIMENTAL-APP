const example = {
  goal: 'Deliver a pantry parcel without publicly posting the household address.',
  urgency: 'time-sensitive',
  options: [
    {name: 'Post the address publicly', kind: 'action', benefits: 'A driver could locate the delivery.',
      harms: 'Public disclosure exposes the household.', permission: 'needed', reversible: false,
      text: 'Nobody authorised public disclosure.', source: 'Synthetic intake record', status: 'observed'},
    {name: 'Arrange private delivery', kind: 'action', benefits: 'Preserves the offer and avoids public disclosure.',
      harms: 'The driver may not be available today.', permission: 'granted', reversible: true,
      text: 'The coordinator reports that a private driver may be available.', source: 'Synthetic coordinator report', status: 'reported'},
    {name: 'Wait for confirmation', kind: 'inaction', benefits: 'Keeps the address private.',
      harms: 'The household may go without food tonight.', permission: 'not-applicable', reversible: true,
      text: 'The household reports an immediate need for food.', source: 'Synthetic intake record', status: 'reported'},
  ],
};

export function mountActionReview(host, api, navigate) {
  host.innerHTML = `<section class="panel pad">
    <h2>Action Review</h2>
    <p>Compare a proposal, a repair and the cost of waiting. Attribute each claim and leave out private details.</p>
    <button type="button" data-example>Load fictional pantry example</button>
    <button type="button" data-chat>Open native chat</button>
    <form>
      <label class="field">Goal<input name="goal" required maxlength="1000"></label>
      <label class="field">Urgency<select name="urgency">
        <option value="routine">Routine</option><option value="time-sensitive">Time sensitive</option>
        <option value="immediate">Immediate</option></select></label>
      <div data-options style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:1rem"></div>
      <button type="submit">Compare the options</button>
    </form>
    <p data-status role="status"></p><div data-results></div>
  </section>`;
  const form = host.querySelector('form');
  const options = host.querySelector('[data-options]');
  const resultHost = host.querySelector('[data-results]');
  const status = host.querySelector('[data-status]');
  let closed = false;
  let version = 0;
  options.innerHTML = ['Proposal', 'Repair or alternative', 'Wait or take no action'].map((label, index) => `
    <fieldset data-option="${index}"><legend>${label}</legend>
      <label class="field">Name<input data-value="name" required maxlength="100"></label>
      <label class="field">Intended benefit<input data-value="benefits" required maxlength="600"></label>
      <label class="field">Possible harm or cost<input data-value="harms" required maxlength="600"></label>
      <label class="field">Evidence or claim<input data-value="text" required maxlength="1000"></label>
      <label class="field">Source<input data-value="source" required maxlength="200"></label>
      <label class="field">Evidence status<select data-value="status">
        <option value="reported">Reported</option><option value="observed">Observed in the supplied record</option>
        <option value="hypothesis">Hypothesis</option><option value="disputed">Disputed</option></select></label>
      <label class="field">Permission<select data-value="permission">
        <option value="needed">Needed</option><option value="granted">Granted</option>
        <option value="not-applicable">Not applicable</option></select></label>
      <label><input type="checkbox" data-value="reversible"> Reversible</label>
    </fieldset>`).join('');
  const cards = [...options.querySelectorAll('fieldset')];
  const put = (parent, tag, text) => {
    const node = document.createElement(tag);
    node.textContent = text;
    parent.append(node);
    return node;
  };
  const reset = () => {
    version++;
    resultHost.replaceChildren();
    status.textContent = '';
  };
  form.addEventListener('input', reset);
  host.querySelector('[data-chat]').onclick = () => navigate('nativeonlychat');
  host.querySelector('[data-example]').onclick = () => {
    reset();
    form.elements.goal.value = example.goal;
    form.elements.urgency.value = example.urgency;
    cards.forEach((card, index) => {
      for (const input of card.querySelectorAll('[data-value]')) {
        const value = example.options[index][input.dataset.value];
        if (input.type === 'checkbox') input.checked = value;
        else input.value = value;
      }
    });
  };
  form.onsubmit = async event => {
    event.preventDefault();
    const ticket = ++version;
    const rows = cards.map(card => Object.fromEntries([...card.querySelectorAll('[data-value]')]
      .map(input => [input.dataset.value, input.type === 'checkbox' ? input.checked : input.value.trim()])));
    const id = index => 'evidence-' + (index + 1);
    const body = {
      goal: form.elements.goal.value.trim(), urgency: form.elements.urgency.value,
      claims: rows.map(({text, source, status}, i) => ({id: id(i), text, source, status})),
      options: rows.map(({name, benefits, harms, permission, reversible}, i) => ({
        name, kind: i === 2 ? 'inaction' : 'action', benefits: [benefits], harms: [harms],
        required_claims: [id(i)], permission, reversible,
      })),
    };
    status.textContent = 'Comparing evidence and consequences…';
    try {
      const report = await api('action-review', body);
      if (closed || ticket !== version) return;
      resultHost.replaceChildren();
      for (const row of report.options) {
        const section = put(resultHost, 'section', '');
        section.className = 'panel pad';
        put(section, 'h3', row.name);
        put(section, 'p', row.status === 'ready-for-human-review' ? 'Ready for human review' : 'Needs clarification');
        for (const [key, label] of Object.entries({true_good_test:'True good', false_good_test:'False good',
          true_evil_test:'True evil', false_evil_test:'False evil'})) {
          const check = row.four_way[key];
          put(section, 'p', label + ' · ' + check.question);
          for (const value of check.intended_benefits || check.possible_harms || []) put(section, 'p', value);
        }
        for (const claim of row.evidence_dependencies) {
          put(section, 'p', claim.id + ' · ' + claim.status + ' · ' + claim.source + ' · ' + claim.text);
        }
        const gaps = put(section, 'ul', '');
        for (const gap of row.review_gaps) put(gaps, 'li', gap);
      }
      const followup = put(resultHost, 'details', '');
      put(followup, 'summary', 'Native chat command for evidence follow-up');
      put(followup, 'pre', 'assess proposed action: ' + JSON.stringify(body)).style.whiteSpace = 'pre-wrap';
      status.textContent = 'Review complete. Each option shows its evidence gaps and consequences.';
    } catch (error) {
      if (!closed && ticket === version) status.textContent = error.message;
    }
  };
  return () => {closed = true;};
}
