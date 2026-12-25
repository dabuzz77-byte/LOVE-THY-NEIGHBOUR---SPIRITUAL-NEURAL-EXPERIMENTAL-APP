const object = value => value && typeof value === 'object' && !Array.isArray(value);
const relations = {
  equal: (low, high, value) => low <= value && high >= value,
  less_or_equal: (low, high, value) => low <= value,
  greater_or_equal: (low, high, value) => high >= value,
};

export function solveConstraints(body) {
  const {domains, constraints = [], objective = null, node_limit = 12000,
    check_uniqueness = false, solution_limit = check_uniqueness ? 2 : 1} = body ?? {};
  const names = Object.keys(domains ?? {});
  if (!object(domains) || names.length < 1 || names.length > 16 || !Array.isArray(constraints) || constraints.length > 64 ||
      !Number.isInteger(node_limit) || node_limit < 1 || node_limit > 12000 ||
      !Number.isInteger(solution_limit) || solution_limit < 1 || solution_limit > 8 ||
      (check_uniqueness && solution_limit < 2) || (objective && (check_uniqueness || solution_limit !== 1))) {
    throw Error('Use 1–16 domains, up to 64 constraints and a node budget of 1–12,000. Optimisation and uniqueness checks run separately.');
  }
  const integer = (n, limit) => Number.isSafeInteger(n) && Math.abs(n) <= limit;
  const pool = new Map(names.map(name => {
    const values = domains[name];
    if (!/^[a-zA-Z_][a-zA-Z_0-9]{0,59}$/.test(name) || !Array.isArray(values) || !values.length || values.length > 32 ||
        values.some(value => !integer(value, 1e9))) throw Error('Each named domain needs 1–32 integer values within ±1 billion.');
    return [name, [...new Set(values)].sort((a, b) => a - b).map(BigInt)];
  }));
  function linear(terms) {
    if (!object(terms) || !Object.keys(terms).length || Object.entries(terms).some(([name, n]) => !pool.has(name) || !integer(n, 1e9))) {
      throw Error('Use integer coefficients on declared variables.');
    }
    return Object.entries(terms).map(([name, coefficient]) => [name, BigInt(coefficient)]);
  }
  const rows = constraints.map(row => {
    if (row?.kind === 'all_different') {
      const list = row.variables;
      if (!Array.isArray(list) || !list.length || new Set(list).size !== list.length || list.some(name => !pool.has(name))) {
        throw Error('all_different requires distinct declared variable names.');
      }
      return {list};
    }
    if (!row || !Object.hasOwn(relations, row.relation) || !Number.isSafeInteger(row.value)) throw Error('Use an integer linear comparison or all_different.');
    return {terms: linear(row.terms), compare: relations[row.relation], value: BigInt(row.value)};
  });
  if (objective !== null && (!object(objective) || !['minimise', 'maximise'].includes(objective.direction))) {
    throw Error('Choose minimise or maximise for the objective.');
  }
  const target = objective ? linear(objective.terms) : null;
  const order = [...names].sort((a, b) => pool.get(a).length - pool.get(b).length || (a < b ? -1 : a > b ? 1 : 0));
  const assigned = new Map();
  const solutions = [];
  let best = null, score = null, nodes = 0, pruned = 0, cutoff = false, capped = false;
  const deadline = performance.now() + 65;
  function bounds(terms) {
    let low = 0n, high = 0n;
    for (const [name, coefficient] of terms) {
      const value = assigned.get(name);
      const values = pool.get(name);
      low += coefficient * (value ?? (coefficient < 0n ? values.at(-1) : values[0]));
      high += coefficient * (value ?? (coefficient < 0n ? values[0] : values.at(-1)));
    }
    return [low, high];
  }
  function possible(row) {
    if (row.list) {
      const selected = row.list.filter(name => assigned.has(name)).map(name => assigned.get(name));
      return new Set(selected).size === selected.length;
    }
    return row.compare(...bounds(row.terms), row.value);
  }
  function visit(index) {
    if (nodes >= node_limit || performance.now() >= deadline) { cutoff = true; return; }
    nodes++;
    if (!rows.every(possible)) { pruned++; return; }
    if (target && best) {
      const [low, high] = bounds(target);
      if (objective.direction === 'minimise' ? low >= score : high <= score) { pruned++; return; }
    }
    if (index === order.length) {
      best = Object.fromEntries(order.map(name => [name, Number(assigned.get(name))]));
      if (target) score = bounds(target)[0];
      else { solutions.push(best); capped = solutions.length >= solution_limit; }
      return;
    }
    const name = order[index];
    for (const value of pool.get(name)) {
      assigned.set(name, value);
      visit(index + 1);
      if (cutoff || capped) break;
    }
    assigned.delete(name);
  }
  visit(0);
  const verified = Boolean(best) && (target ? [best] : solutions).every(candidate =>
    names.every(name => pool.get(name).includes(BigInt(candidate[name]))) && rows.every(row => {
      if (row.list) return new Set(row.list.map(name => candidate[name])).size === row.list.length;
      const value = row.terms.reduce((sum, [name, coefficient]) => sum + coefficient * BigInt(candidate[name]), 0n);
      return row.compare(value, value, row.value);
    }));
  if (best && !verified) throw Error('Independent solution verification failed.');
  const complete = !cutoff && !capped;
  const optimal = Boolean(target && best && !cutoff);
  return {
    status: optimal ? 'optimal' : best ? 'feasible' : cutoff ? 'incomplete' : 'infeasible',
    assignment: best, solutions, objective_value: score === null ? null :
      Number.isSafeInteger(Number(score)) ? Number(score) : score.toString(),
    verified, nodes, pruned, search_complete: complete, budget_exhausted: cutoff,
    optimality_proven: optimal, infeasibility_proven: !best && !cutoff,
    uniqueness: target || solution_limit === 1 ? 'not-requested' : solutions.length > 1 ? 'multiple' :
      complete ? (best ? 'unique' : 'no-solution') : 'undetermined',
  };
}
