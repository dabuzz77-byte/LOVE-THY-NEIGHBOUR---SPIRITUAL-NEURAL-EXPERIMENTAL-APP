import {activityModel} from './compact-activity-model.js?v=1';

const object = value => value && typeof value === 'object' && !Array.isArray(value);

function compiler() {
  let size = 0;
  function compile(node, atoms, depth = 0) {
    if (++size > 512 || depth > 12) throw Error('Formula size or depth limit reached.');
    if (typeof node === 'boolean') return () => node;
    if (typeof node === 'string' && /^[a-z][a-z0-9_]{0,31}$/.test(node)) {
      atoms.add(node);
      return world => world[node];
    }
    if (!object(node) || Object.keys(node).length !== 1) throw Error('Use lowercase identifiers, booleans or a single logical operator.');
    const [[op, operands]] = Object.entries(node);
    if (op === 'not') {
      const evaluate = compile(operands, atoms, depth + 1);
      return world => !evaluate(world);
    }
    const aggregate = op === 'all' || op === 'any';
    if (!['all', 'any', 'implies', 'iff', 'xor'].includes(op) || !Array.isArray(operands) ||
        (aggregate ? operands.length < 1 || operands.length > 16 : operands.length !== 2)) {
      throw Error('Use all/any lists, not, or two-argument implies/iff/xor.');
    }
    const terms = operands.map(term => compile(term, atoms, depth + 1));
    switch (op) {
      case 'all': return world => terms.every(term => term(world));
      case 'any': return world => terms.some(term => term(world));
      case 'implies': return world => !terms[0](world) || terms[1](world);
      case 'iff': return world => terms[0](world) === terms[1](world);
      case 'xor': return world => terms[0](world) !== terms[1](world);
    }
  }
  return compile;
}

export function deduction(body) {
  const premises = body?.premises ?? [];
  if (!object(body) || !Array.isArray(premises) || premises.length > 64) throw Error('Provide up to 64 premises and a query.');
  const atoms = new Set();
  const compile = compiler();
  const conditions = premises.map(premise => compile(premise, atoms));
  const query = compile(body.query, atoms);
  if (atoms.size > 12) throw Error('Use at most 12 distinct variables.');
  const names = [...atoms].sort();
  const worlds = 2 ** names.length;
  let trueWorlds = 0;
  let falseWorlds = 0;
  let supportingWorld = null;
  let counterexample = null;
  for (let mask = 0; mask < worlds; mask++) {
    const world = Object.fromEntries(names.map((name, i) => [name, Boolean(mask & (1 << (names.length - i - 1)))]));
    if (!conditions.every(condition => condition(world))) continue;
    if (query(world)) {
      trueWorlds++;
      supportingWorld ??= world;
    } else {
      falseWorlds++;
      counterexample ??= world;
    }
  }
  const status = trueWorlds ? (falseWorlds ? 'contingent' : 'entailed') : (falseWorlds ? 'refuted' : 'inconsistent-premises');
  return { status, worldsExamined: worlds, trueWorlds, falseWorlds, supportingWorld, counterexample };
}

export function counterfactual(body) {
  const {values, equations, outcome, interventions = []} = body ?? {};
  if (!object(values) || !object(equations) || !Array.isArray(interventions) || interventions.length > 32) {
    throw Error('Provide Boolean inputs, equations, an outcome and up to 32 interventions.');
  }
  const inputs = Object.keys(values);
  const outputs = Object.keys(equations).sort();
  const names = new Set([...inputs, ...outputs]);
  if (!inputs.length || !outputs.length || inputs.length > 16 || outputs.length > 16 || names.size > 24 ||
      names.size !== inputs.length + outputs.length || !names.has(outcome) ||
      [...names].some(name => !/^[a-z][a-z0-9_]{0,31}$/.test(name)) ||
      inputs.some(name => typeof values[name] !== 'boolean')) throw Error('Use disjoint Boolean inputs and equations with a known outcome.');
  const compile = compiler();
  const rules = new Map(outputs.map(name => {
    const dependencies = new Set();
    const evaluate = compile(equations[name], dependencies);
    if ([...dependencies].some(dep => !names.has(dep))) throw Error('An equation refers to an unknown variable.');
    return [name, {evaluate, dependencies}];
  }));
  const remaining = new Set(outputs);
  const evaluationOrder = [];
  while (remaining.size) {
    const ready = [...remaining].filter(name => [...rules.get(name).dependencies].every(dep => !remaining.has(dep)));
    if (!ready.length) throw Error('The original causal model contains a cycle.');
    evaluationOrder.push(...ready);
    ready.forEach(name => remaining.delete(name));
  }
  function evaluate(changes) {
    const world = {...values, ...changes};
    for (const name of evaluationOrder) {
      if (!Object.hasOwn(changes, name)) world[name] = rules.get(name).evaluate(world);
    }
    return world;
  }
  const baseline = evaluate({});
  const seen = new Set();
  const scenarios = interventions.map(intervention => {
    if (!object(intervention)) throw Error('Each intervention must be an object.');
    const {name, set} = intervention;
    if (typeof name !== 'string' || !name.trim() || name.length > 120 || seen.has(name) ||
        !object(set) || !Object.keys(set).length || Object.entries(set).some(([key, value]) => !names.has(key) || typeof value !== 'boolean')) {
      throw Error('Give each intervention a unique name and explicit Boolean settings on known variables.');
    }
    seen.add(name);
    const world = evaluate(set);
    return {name, world, outcome: world[outcome], changed: world[outcome] !== baseline[outcome]};
  });
  return {baseline, outcome, baselineOutcome: baseline[outcome], evaluationOrder, scenarios};
}

export function classifyActivity(input) {
  if (input.length !== 3 || input.some(value => !Number.isFinite(value) || value < 0 || value > 1)) {
    throw Error('Enter CPU, memory and network as three values from 0 to 1.');
  }
  const {w1, b1, w2, b2} = activityModel;
  const sum = (row, values, bias) => row.reduce((total, weight, i) => total + weight * values[i], bias);
  const hidden = w1.map((row, i) => Math.tanh(sum(row, input, b1[i])));
  const logits = w2.map((row, i) => sum(row, hidden, b2[i]));
  const peak = Math.max(...logits);
  const weights = logits.map(value => Math.exp(value - peak));
  const total = weights.reduce((a, b) => a + b, 0);
  const labels = ['Quiet', 'Compute', 'Network', 'Memory'];
  return {winner: labels[logits.indexOf(peak)], scores: Object.fromEntries(labels.map((label, i) => [label, weights[i] / total]))};
}
