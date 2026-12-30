export function reviewAction({goal, urgency, claims, options}) {
  if (!goal || claims.some(row => !row.text || !row.source) ||
      options.some(row => !row.name || !row.benefits[0] || !row.harms[0])) {
    throw Error('Complete the goal, evidence, and consequences for each option.');
  }
  if (new Set(options.map(row => row.name.toLowerCase())).size !== options.length) {
    throw Error('Give each option a distinct name.');
  }
  const evidence = new Map(claims.map(claim => [claim.id, claim]));
  return {goal, urgency, options: options.map(option => {
    const dependencies = option.required_claims.map(id => evidence.get(id));
    const gaps = dependencies.filter(claim => claim.status !== 'observed')
      .map(claim => 'Resolve or explicitly account for uncertain evidence ' + claim.id + '.');
    if (option.permission === 'needed') gaps.push('Identify the relevant permission before execution.');
    if (!option.reversible) gaps.push('Describe stopping conditions and repair for irreversible consequences.');
    return {name: option.name, status: gaps.length ? 'needs-clarification' : 'ready-for-human-review',
      evidence_dependencies: dependencies, review_gaps: gaps, four_way: {
        true_good_test: {question: 'Which benefit is supported, for whom, and against what baseline?', intended_benefits: option.benefits},
        false_good_test: {question: 'Could this choice conceal coercion, error or greater harm?', possible_harms: option.harms},
        true_evil_test: {question: 'What specific harmful conduct and consequences does the evidence support?'},
        false_evil_test: {question: 'Could a beneficial or harmless alternative be wrongly rejected?'},
      }};
  }), execution_authorized: false, actions_executed: 0, model_calls: 0};
}
