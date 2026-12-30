import test from 'node:test';
import assert from 'node:assert/strict';
import {sweepPlan, standardPlan} from '../assets/trajectory_review.js';
import {advanceFoodHandoff} from '../assets/daily_provision.js';

const confirmed = {
  truth: {state: 'confirmed', evidence: 'Pantry assigned a parcel.'},
  care: {state: 'confirmed', evidence: 'Recipient can use the unconditional offer.'},
  consent: {state: 'confirmed', evidence: 'Recipient agreed privately to collection.'},
  delivery: {state: 'confirmed', evidence: 'Coordinator will confirm handoff against a private reference.'},
};

test('fix disclosure while keeping the parcel and route', () => {
  const current = {...standardPlan, publicDetails: 1};
  const before = {...confirmed, consent: {state: 'harm', evidence: 'The address was to be posted publicly.'}};
  const result = sweepPlan({current, changes: {publicDetails: 0}, before, after: confirmed});
  assert.deepEqual(result.castBack, standardPlan);
  assert.deepEqual(result.forecast.map(row => row.operation), ['hold', 'flip', 'hold']);
  assert.equal(result.verdict, 'pass');
  assert.equal(result.sweepComplete, true);
  assert.equal(Object.hasOwn(result.reassessment[0], 'evidence'), false);
});

test('the opposite of inaccessible pickup cannot be withdrawal of the aid', () => {
  const result = sweepPlan({current: {...standardPlan, workableRoute: 0}, changes: {offer: 0},
    before: confirmed, after: confirmed});
  assert.equal(result.verdict, 'fail');
  assert.deepEqual(result.conflicts.map(row => row.check), ['care', 'delivery']);
});

test('accessible repair must have evidence specific to the new route', () => {
  const initial = {...standardPlan, workableRoute: 0};
  const changes = {workableRoute: 1};
  assert.equal(sweepPlan({current: initial, changes, before: confirmed, after: confirmed}).verdict, 'unresolved');
  const after = {...confirmed, care: {state: 'confirmed', evidence: 'Recipient confirmed they can use delivery.'},
    delivery: {state: 'confirmed', evidence: 'Coordinator assigned a delivery volunteer and receipt reference.'}};
  assert.equal(sweepPlan({current: initial, changes, before: confirmed, after}).verdict, 'pass');
});

test('a coordinator ready label cannot advance conflicting or unconfirmed plans', () => {
  const makeRecord = (plan, assessment) => ({stage: 'proposed', events: [],
    review: {decision: 'ready', plan, assessment}});
  assert.throws(() => advanceFoodHandoff(makeRecord({...standardPlan, publicDetails: 1}, confirmed), 'accepted', 'OK-1'));
  assert.throws(() => advanceFoodHandoff(makeRecord(standardPlan, {...confirmed, truth: undefined}), 'accepted', 'OK-1'));
  assert.throws(() => advanceFoodHandoff(makeRecord(standardPlan, confirmed), 'received', 'OK-1'));
  assert.equal(advanceFoodHandoff(makeRecord(standardPlan, confirmed), 'accepted', 'OK-1').stage, 'accepted');
});

test('confirmed good stays in place and invalid bit casts are rejected', () => {
  const input = {current: standardPlan, changes: {}, before: confirmed, after: confirmed};
  const result = sweepPlan(input);
  assert.equal(result.verdict, 'pass');
  assert.ok(result.forecast.every(row => row.operation === 'hold'));
  assert.throws(() => sweepPlan({...input, changes: {offer: 2}}));
  assert.throws(() => sweepPlan({...input, changes: {unexpected: 1}}));
});
