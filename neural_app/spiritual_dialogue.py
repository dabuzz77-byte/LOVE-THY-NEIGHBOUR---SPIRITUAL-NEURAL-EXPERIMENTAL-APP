"""Reviewed spiritual dialogue practice for the native chat."""
from functools import lru_cache
import json
from pathlib import Path
import re


def key(text):
    return ' '.join(text.casefold().replace('’', "'").strip(' !.?').split())


@lru_cache(maxsize=1)
def cases():
    path = Path(__file__).resolve().parents[1] / 'assets' / 'spiritual-dialogues.json'
    return {row['id']: row for row in json.loads(path.read_text(encoding='utf-8'))}


def respond(text, state):
    active = cases().get(state.get('spiritual_practice_case'))
    value = key(text)
    if value == 'spiritual reflection':
        names = ', '.join(cases())
        return {'answer': 'Choose a reviewed practice case with `spiritual reflection: CASE`. Available cases: ' + names + '.',
                'status': 'spiritual-practice-menu'}
    if value == 'leave spiritual reflection':
        state.pop('spiritual_practice_case', None)
        return {'answer': 'Reflection closed. You can return to the native workspace or start another practice case.',
                'status': 'spiritual-practice-closed'}

    if active and value in (key(active['challenge']), 'show the practice correction'):
        return {'answer': active['revision'], 'status': 'spiritual-practice-revised',
                'scenario': active['id'], 'phase': 'revision'}

    if active and re.match(r"^(?:(?:i (?:meant|don't|do not|didn't|did not|wasn't|was not)|please don't|actually)\b|correction:)", value):
        # Open corrections are meaningful even when they are outside the reviewed script.
        state.pop('spiritual_practice_case', None)
        return {'answer': 'I’ll set the scripted response aside. Your correction takes priority. If you want to continue, you can say which part you want me to revisit, or we can stop here.',
                'status': 'spiritual-practice-paused', 'scenario': active['id'], 'phase': 'clarification'}

    if value.startswith('spiritual reflection:'):
        row = cases().get(value.split(':', 1)[1].strip())
        if not row:
            return {'answer': 'That case is outside the reviewed practice. Use `spiritual reflection` to see the available cases.',
                    'status': 'spiritual-practice-menu'}
    else:
        row = next((case for case in cases().values() if key(case['prompt']) == value), None)
    if not row:
        state.pop('spiritual_practice_case', None)
        return None

    state['spiritual_practice_case'] = row['id']
    answer = '\n\n'.join([f"**Reviewed reflection · {row['title']}**", row['listen'], row['discern'], row['choose']])
    return {'answer': answer, 'status': 'spiritual-practice', 'scenario': row['id'], 'phase': 'response',
            'lesson': row['lesson'], 'scope': 'Reviewed scripted reflection; free-form interpretation is outside this exercise.'}
