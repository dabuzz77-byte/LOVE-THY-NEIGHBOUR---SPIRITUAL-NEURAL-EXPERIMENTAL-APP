"""Explicit, case-scoped corrections for native reasoning."""

import copy
import hashlib
import re

from .broad_reasoning import respond as solve
from .reference_language import clarify

COMMAND = re.compile(r'^(test causal evidence|correct causal evidence|replace causal account):\s*(.+)$', re.I | re.S)
KEY = 'native_case_corrections'


def response(text, state):
    previous = state.get('broad_reasoning_result') if state.get('focus_kind') == 'broad-reasoning' else None
    command = COMMAND.fullmatch(text.strip())
    reviewed = clarify(text, previous)
    if reviewed and reviewed.get('status') == 'user-clarified':
        return retain(state, previous, reviewed, 'user-selected reference')
    if reviewed:
        return reviewed
    judgment = re.fullmatch(r'record causal judgment:\s*(yes|no)[.!]?', text.strip(), re.I)
    if judgment:
        case = previous.get('causal_case') if previous else None
        if not case or not case.get('profile'):
            return {'status': 'needs-input', 'answer': 'Open a causal case with a recognised attribution pattern first.', 'model_calls': 0}
        answer = judgment[1].capitalize()
        updated = {**previous, 'status': 'user-clarified', 'final_answer': answer,
                   'answer': 'Your recorded causal judgment for this case: ' + answer + '.',
                   'user_causal_judgment': answer}
        return retain(state, previous, updated, 'user-supplied causal judgment')
    if command:
        if not previous or not previous.get('causal_case'):
            return {'status': 'needs-input', 'answer': 'Ask a causal question about a supplied account first.', 'model_calls': 0}
        mode, evidence = command[1].casefold(), command[2].strip()
        context = previous['causal_case']
        if len(evidence) > 4000:
            raise ValueError('Supply up to 4,000 characters of causal evidence')
        story = evidence if mode == 'replace causal account' else context['story'] + '\n' + evidence
        if len(story) > 12000:
            raise ValueError('Replace the account with a shorter set of relevant statements')
        updated = solve(story.rstrip('.!?') + '.\n' + context['question'] + '?')
        if not updated or 'causal_case' not in updated:
            return {'status': 'needs-clarification', 'answer': 'State the evidence as a complete causal claim about the same events.', 'model_calls': 0}
        if mode == 'test causal evidence':
            return {**updated, 'hypothetical': True,
                    'answer': 'Hypothetical check. The retained case is unchanged.\n\n' + updated['answer']}
        return retain(state, previous, updated, 'user-supplied causal evidence')
    if text.strip().casefold().rstrip('?.!') == 'forget this reasoning correction':
        key = previous.get('input_sha256') if previous else None
        removed = state.get(KEY, {}).pop(key, None)
        if removed:
            state.pop('broad_reasoning_result', None)
            state.pop('focus_kind', None)
        return {'status': 'complete', 'answer': 'Forgot the correction for this case.' if removed else
                'There is no retained correction for this case.', 'model_calls': 0}
    result = solve(text, previous)
    if result is not None:
        kept = state.get(KEY, {}).get(result.get('input_sha256'))
        if kept and result.get('reasoning_family') in kept['families']:
            result = copy.deepcopy(kept['result'])
            result['correction_reused'] = True
            result['answer'] = 'Using your saved correction for this exact case.\n\n' + result['answer']
        else:
            result = analogous_judgment(state, result)
    return result


def analogous_judgment(state, result):
    case = result.get('causal_case') or {}
    profile = case.get('profile')
    if not profile:
        return result
    evidence = result.get('evidence') or {}
    basis = evidence.get('basis')
    if basis in ('explicit-statement', 'conflicting-statements', 'reported-indirect-path'):
        return result
    if result.get('status') not in ('answered', 'needs-clarification'):
        return result
    if evidence.get('rule'):
        return result
    current = hashlib.sha256(' '.join(case['story'].casefold().split()).encode()).hexdigest()
    examples = {}
    for row in state.get(KEY, {}).values():
        sample = row.get('analogy')
        if sample and sample['profile'] == profile and sample['account'] != current:
            examples.setdefault(sample['account'], set()).add(sample['judgment'])
    votes = set().union(*examples.values()) if examples else set()
    if len(examples) < 3 or len(votes) != 1:
        return result
    answer = next(iter(votes))
    return {**result, 'status': 'answered', 'final_answer': answer,
            'answer': answer + ' is the learned attribution estimate. Three or more corrected accounts '
                      'with the same causal pattern agreed. This is a suggestion from prior corrections.',
            'analogy': {'profile': profile, 'matched_accounts': len(examples), 'source': 'user-corrections',
                        'original_answer': result.get('final_answer')}}


def retain(state, previous, result, source):
    result = {**result, 'input_sha256': previous.get('input_sha256'), 'correction_source': source}
    key = result.get('input_sha256')
    if not key:
        return result
    library = state.setdefault(KEY, {})
    existing = library.pop(key, {})
    families = set(existing.get('families', [])) | {previous.get('reasoning_family'), result.get('reasoning_family')}
    entry = {'result': copy.deepcopy(result), 'families': sorted(family for family in families if family)}
    case = previous.get('causal_case') or {}
    profile = case.get('profile')
    judgment = result.get('user_causal_judgment')
    if not judgment and (result.get('evidence') or {}).get('basis') == 'explicit-statement':
        judgment = result.get('final_answer')
    if profile and judgment in ('Yes', 'No'):
        signature = hashlib.sha256(' '.join(case['story'].casefold().split()).encode()).hexdigest()
        entry['analogy'] = {'profile': profile, 'account': signature, 'judgment': judgment}
    library[key] = entry
    if len(library) > 24:
        del library[next(iter(library))]
    return result
