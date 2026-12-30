import {assessProvision, checks} from './provision_review.js';

export const fields = {
  offer: 'Keep the help available',
  publicDetails: 'Disclose personal details publicly',
  workableRoute: 'Use an accessible, unconditional route',
};

function requireBits(bits, {partial = false} = {}) {
  if (!bits || Object.keys(bits).some(key => !Object.hasOwn(fields, key)) ||
      Object.values(bits).some(value => value !== 0 && value !== 1) ||
      (!partial && Object.keys(bits).length !== Object.keys(fields).length)) {
    throw Error('Use explicit 0 or 1 values for the plan fields.');
  }
}

export function sweepPlan({current, changes, before, after}) {
  requireBits(current);
  requireBits(changes, {partial: true});
  const castBack = {...current, ...changes};
  const initial = assessProvision(before);
  const reassessed = assessProvision(after);
  const forecast = Object.entries(fields).map(([key, label]) => ({
    key, label, from: current[key], to: castBack[key],
    operation: (current[key] ^ castBack[key]) ? 'flip' : 'hold',
  }));
  const conflicts = [];
  if (castBack.publicDetails) conflicts.push({check: 'consent', reason: 'Public disclosure is outside the private aid workflow.'});
  if (!castBack.offer) conflicts.push({check: 'care', reason: 'The candidate withdraws the help. Preserve a route to aid or keep the case open.'});
  if (!castBack.workableRoute) conflicts.push({check: 'delivery', reason: 'The candidate has no accessible, unconditional route.'});
  for (const row of reassessed.findings) {
    const conflict = conflicts.find(item => item.check === row.key);
    if (conflict) {
      row.status = 'harm';
      row.consequence = conflict.reason;
    }
  }
  const affected = {offer: ['truth', 'care'], publicDetails: ['consent'], workableRoute: ['care', 'delivery']};
  for (const step of forecast.filter(row => row.operation === 'flip')) {
    for (const key of affected[step.key]) {
      const row = reassessed.findings.find(finding => finding.key === key);
      const prior = initial.findings.find(finding => finding.key === key);
      if (row.status === 'confirmed' && row.evidence === prior.evidence) {
        row.status = 'unknown';
        row.consequence = 'Supply evidence for the candidate arrangement after this change.';
      }
    }
  }
  const verdict = reassessed.findings.some(row => row.status === 'harm') ? 'fail'
    : reassessed.findings.every(row => row.status === 'confirmed') ? 'pass' : 'unresolved';
  const summarize = findings => findings.map(({key, label, status, consequence}) => ({key, label, status, consequence}));
  return {current: {...current}, castBack, initial: {findings: summarize(initial.findings)}, forecast, conflicts,
    reassessment: summarize(reassessed.findings), sweepComplete: true, verdict};
}

export const standardPlan = {offer: 1, publicDetails: 0, workableRoute: 1};

export function assessmentFields(prefix = '') {
  return Object.entries(checks).map(([key, check]) => `
    <label class="field">${check.label} · ${check.question}
      <select name="${prefix}${key}State"><option value="unknown">Unconfirmed</option>
      <option value="confirmed">Confirmed</option><option value="harm">Problem identified</option></select>
    </label>
    <label class="field">${check.label} evidence
      <input name="${prefix}${key}Evidence" maxlength="160" placeholder="Non-personal evidence or reference">
    </label>`).join('');
}

export function readAssessment(form, prefix = '') {
  return Object.fromEntries(Object.keys(checks).map(key => [key, {
    state: form.elements[prefix + key + 'State'].value,
    evidence: form.elements[prefix + key + 'Evidence'].value.trim(),
  }]));
}

export function bitFields(prefix, values = standardPlan) {
  return Object.entries(fields).map(([key, label]) => `<label class="field">${label}
    <select name="${prefix}${key}">
      <option value="0" ${values[key] === 0 ? 'selected' : ''}>No (0)</option>
      <option value="1" ${values[key] === 1 ? 'selected' : ''}>Yes (1)</option>
    </select></label>`).join('');
}

export function readBits(form, prefix) {
  return Object.fromEntries(Object.keys(fields).map(key => [key, Number(form.elements[prefix + key].value)]));
}

export function renderSweep(host, report) {
  const list = document.createElement('ul');
  const add = value => {
    const li = document.createElement('li');
    li.textContent = value;
    list.append(li);
  };
  add('Trajectory sweep complete · ' + report.verdict);
  for (const row of report.forecast) add(row.label + ' · ' + row.from + ' → ' + row.to + ' · ' + row.operation);
  for (const row of report.reassessment) {
    const before = report.initial.findings.find(finding => finding.key === row.key);
    add(row.label + ' · ' + before.status + ' → ' + row.status + ' · ' + row.consequence);
  }
  host.replaceChildren(list);
}
