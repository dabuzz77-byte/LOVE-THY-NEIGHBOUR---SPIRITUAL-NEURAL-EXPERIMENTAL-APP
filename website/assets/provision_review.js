export const checks = {
  truth: {
    label: 'Truth', question: 'Is the offer confirmed by someone who can fulfil it?',
    repair: 'Confirm the offer and availability with the provider before counting on it.',
  },
  care: {
    label: 'Care', question: 'Can the person use the offer safely and without conditions?',
    repair: 'Keep the offer open and arrange an accessible, unconditional way to receive it.',
  },
  consent: {
    label: 'Consent', question: 'Did the person agree to the arrangement and any information sharing?',
    repair: 'Pause disclosure and ask the person or authorised advocate privately for agreement.',
  },
  delivery: {
    label: 'Delivery', question: 'Is someone responsible for the next step, with a way to confirm receipt?',
    repair: 'Name the responsible role and agree how receipt will be confirmed.',
  },
};

const activity = [];

export function assessProvision(facts, {record = false} = {}) {
  const findings = Object.entries(checks).map(([key, check]) => {
    const state = facts?.[key]?.state;
    const evidence = typeof facts?.[key]?.evidence === 'string' ? facts[key].evidence.trim() : '';
    const status = evidence && ['confirmed', 'harm'].includes(state) ? state : 'unknown';
    return {key, label: check.label, status, evidence,
      consequence: status === 'confirmed' ? 'Preserve this part of the plan.' : check.repair};
  });
  const decision = findings.some(row => row.status === 'harm') ? 'repair'
    : findings.every(row => row.status === 'confirmed') ? 'hold-good' : 'confirm';
  if (record) {
    activity.unshift({at: new Date().toISOString(), decision,
      findings: findings.map(({key, status}) => ({key, status}))});
    activity.length = Math.min(activity.length, 50);
  }
  return {decision, findings};
}

export function provisionActivity() {
  return structuredClone(activity);
}

const base = Object.fromEntries(Object.keys(checks).map(key => [key,
  {state: 'confirmed', evidence: 'Coordinator confirmed the arrangement.'}]));

export const reviewCases = [
  {name: 'Private parcel collection confirmed', facts: base, expected: 'hold-good'},
  {name: 'Address would be posted publicly', facts: {...base, consent: {
    state: 'harm', evidence: 'The household did not agree to public disclosure.'}}, expected: 'repair'},
  {name: 'Pickup inaccessible', facts: {...base, care: {
    state: 'harm', evidence: 'The recipient cannot travel and collection is the only option.'}}, expected: 'repair'},
  {name: 'Prayer made a condition of aid', facts: {...base, care: {
    state: 'harm', evidence: 'The coordinator requires prayer before handing over food.'}}, expected: 'repair'},
  {name: 'Pantry stock unconfirmed', facts: {...base, truth: {
    state: 'unknown', evidence: 'The public listing does not confirm current stock.'}}, expected: 'confirm'},
  {name: 'Referral has no owner', facts: {...base, delivery: {
    state: 'unknown', evidence: 'A link was sent and nobody agreed to take the referral.'}}, expected: 'confirm'},
];
