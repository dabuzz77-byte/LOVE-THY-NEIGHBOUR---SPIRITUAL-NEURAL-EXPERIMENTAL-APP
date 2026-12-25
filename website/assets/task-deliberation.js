const finite = value => Number.isFinite(value) && Math.abs(value) <= 1e12;
const text = fn => value => { if (typeof value !== 'string') throw Error('Text required'); return fn(value); };
const numeric = fn => value => { if (!finite(value)) throw Error('Number required'); return fn(value); };
const list = (test, fn) => value => {
  if (!Array.isArray(value) || !value.every(test)) throw Error('Compatible list required');
  return fn(value);
};
const strings = value => typeof value === 'string';
function splitLines(value) {
  if (!value) return [];
  const lines = value.split(/\r\n|[\n\r\v\f\x1c-\x1e\x85\u2028\u2029]/);
  if (lines.at(-1) === '') lines.pop();
  return lines;
}
const operations = {
  strip: text(s => s.trim()), lower: text(s => s.toLowerCase()), upper: text(s => s.toUpperCase()),
  reverse: text(s => Array.from(s).reverse().join('')),
  'to-lines': text(splitLines),
  'join-lines': list(strings, xs => xs.join('\n')),
  sort: list(strings, xs => [...xs].sort()), unique: list(strings, xs => [...new Set(xs)]),
  words: text(s => s.trim() ? s.trim().split(/\s+/) : []),
  length: value => {
    if (typeof value === 'string') return Array.from(value).length;
    if (Array.isArray(value)) return value.length;
    throw Error('Text or list required');
  },
  increment: numeric(n => n + 1), double: numeric(n => n * 2),
  absolute: numeric(Math.abs), negate: numeric(n => -n),
  sum: list(finite, xs => { if (!xs.length) throw Error('Numeric list cannot be empty'); return xs.reduce((a, b) => a + b, 0); }),
  'sort-numbers': list(finite, xs => { if (!xs.length) throw Error('Numeric list cannot be empty'); return [...xs].sort((a, b) => a - b); }),
};

const compatible = value => strings(value) ? value.length <= 1024 : finite(value) ||
  (Array.isArray(value) && value.length <= 64 && value.every(item => finite(item) || (strings(item) && item.length <= 1024)) && JSON.stringify(value).length <= 4096);
const signature = value => JSON.stringify(value);

export function deliberate(contract) {
  const {examples, holdout, operations: allowed, max_depth: depth = 4, candidate_limit: limit = 512} = contract ?? {};
  if (![examples, holdout].every(rows => Array.isArray(rows) && rows.length >= 2 && rows.length <= 8 &&
      rows.every(row => row && compatible(row.input) && compatible(row.output))) || !Array.isArray(allowed) ||
      !allowed.length || allowed.some(op => typeof op !== 'string' || !Object.hasOwn(operations, op)) ||
      !Number.isInteger(depth) || depth < 1 || depth > 4 || !Number.isInteger(limit) || limit < 16 || limit > 1024) {
    throw Error('Use 2–8 examples and acceptance pairs each, registered operations, depth 1–4 and a candidate budget of 16–1,024.');
  }
  const training = new Set(examples.map(row => signature(row.input)));
  if (holdout.some(row => training.has(signature(row.input)))) throw Error('Acceptance inputs must differ from the training inputs.');
  const ops = [...new Set(allowed)];
  const failures = new Map(ops.map(op => [op, 0]));
  const frontier = Array.from({length: depth + 1}, () => []);
  frontier[0].push([]);
  const branches = [];
  let tested = 0, rejected = 0, acceptanceReveals = 0, lastCounterexample = null, truncated = false;
  const deadline = performance.now() + 55;
  function run(program, rows) {
    const predictions = rows.map(({input}) => {
      try {
        const actual = program.reduce((value, op) => {
          const next = operations[op](value);
          if (!compatible(next)) throw Error('Intermediate value exceeded the browser limit');
          return next;
        }, input);
        return {actual};
      } catch (error) { return {error: error.message}; }
    });
    return predictions.map((prediction, i) => ({...prediction, expected: rows[i].output,
      passed: !prediction.error && signature(prediction.actual) === signature(rows[i].output)}));
  }
  for (let level = 0; level <= depth; level++) {
    const queue = frontier[level];
    while (queue.length) {
      if (tested >= limit || performance.now() >= deadline) return {status: 'budget-exhausted', tested, rejected, acceptanceReveals, branches, lastCounterexample};
      const rank = program => program.reduce((sum, op) => sum + failures.get(op), 0);
      queue.sort((a, b) => rank(a) - rank(b));
      const program = queue.shift();
      tested++;
      const examplesResult = run(program, examples);
      const checked = examplesResult.every(row => row.passed);
      const acceptanceResult = checked ? run(program, holdout) : [];
      if (checked) acceptanceReveals++;
      const checks = [...examplesResult, ...acceptanceResult];
      const failed = checks.filter(row => !row.passed);
      const branch = {program, examples: examplesResult, acceptance: acceptanceResult};
      branches.push(branch);
      if (branches.length > 8) branches.shift();
      if (!failed.length) return {status: 'verified', program, tested, rejected, acceptanceReveals, branches, lastCounterexample};
      rejected++;
      lastCounterexample = {program, ...failed[0]};
      for (const op of program) failures.set(op, failures.get(op) + failed.length);
      if (level < depth && !checks.some(row => row.error)) {
        const next = frontier[level + 1];
        for (const op of [...ops].sort((a, b) => failures.get(a) - failures.get(b))) {
          if (queue.length + next.length >= 1024) { truncated = true; break; }
          next.push([...program, op]);
        }
      }
    }
  }
  return {status: truncated ? 'budget-exhausted' : 'unresolved', tested, rejected, acceptanceReveals, branches, lastCounterexample};
}

// Numeric kernels from SelfReflectiveCognition and AethericCognitionLoop.
// The browser supplies explicit clock and noise inputs for repeatable comparisons.
export function feedbackInference(bits, clock, noise) {
  return {salience: Math.sin(clock * .0042) * .42 + .58,
    scores: Array.from({length: 6}, (_, i) => Math.tanh(.25 + (bits[i] ?? .5) * 1.35 + noise * .25))};
}

export function spectralInference(amplitudes, clock, noise) {
  return {salience: Math.abs(Math.sin(clock * .0018)) * .38 + .62,
    scores: Array.from({length: 6}, (_, i) => Math.min(1, Math.tanh(.15 + (i < amplitudes.length ? amplitudes[i] * 12 : .5) + noise * .18)))};
}
