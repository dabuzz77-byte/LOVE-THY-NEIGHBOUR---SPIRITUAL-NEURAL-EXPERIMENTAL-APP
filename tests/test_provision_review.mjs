import test from 'node:test';
import assert from 'node:assert/strict';
import {assessProvision, provisionActivity, reviewCases} from '../assets/provision_review.js';
import {advanceFoodHandoff} from '../assets/daily_provision.js';

for (const example of reviewCases) {
  test(example.name, () => {
    const result = assessProvision(example.facts);
    assert.equal(result.decision, example.expected);
    assert.equal(result.findings.length, 4);
    for (const finding of result.findings) assert.ok(finding.consequence);
  });
}

const proposal = assessment => ({
  stage: 'proposed', events: [], review: {decision: 'ready', assessment},
});

test('missing evidence cannot pass even when marked confirmed', () => {
  const facts = {...reviewCases[0].facts, consent: {state: 'confirmed', evidence: '  '}};
  assert.equal(assessProvision(facts).decision, 'confirm');
  assert.throws(() => advanceFoodHandoff(proposal(facts), 'accepted', 'ack-1'));
});

test('repair preserves other confirmed checks and blocks advancement', () => {
  const facts = reviewCases[1].facts;
  const result = assessProvision(facts);
  assert.equal(result.findings.filter(row => row.status === 'confirmed').length, 3);
  assert.throws(() => advanceFoodHandoff(proposal(facts), 'accepted', 'ack-1'));
});

test('confirmation advances one step and explicit receipt is required', () => {
  const record = proposal(reviewCases[0].facts);
  assert.throws(() => advanceFoodHandoff(record, 'received', 'receipt-1'));
  const accepted = advanceFoodHandoff(record, 'accepted', 'ack-1');
  assert.throws(() => advanceFoodHandoff(accepted, 'received', ''));
  const received = advanceFoodHandoff(accepted, 'received', 'receipt-1');
  assert.equal(received.stage, 'received');
  assert.deepEqual(received.events.map(row => row.stage), ['accepted', 'received']);
});

test('legacy ready records still advance and reports omit case evidence', () => {
  assert.equal(advanceFoodHandoff(proposal(undefined), 'accepted', 'ack-1').stage, 'accepted');
  assessProvision(reviewCases[1].facts, {record: true});
  assert.equal(provisionActivity()[0].decision, 'repair');
  assert.equal(Object.hasOwn(provisionActivity()[0].findings[0], 'evidence'), false);
});
