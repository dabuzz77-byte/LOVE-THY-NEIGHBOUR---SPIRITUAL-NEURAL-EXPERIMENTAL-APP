"""Reviewed spiritual dialogue practice for the native chat."""
from functools import lru_cache
import json
from pathlib import Path
import re

from .spiritual_open import reflect


def open_response(result, state):
    state.pop('spiritual_practice_case', None)
    state['spiritual_open_active'] = True
    return {'answer': '\n\n'.join([f"**Reflection lens · {result['name']}**", *result['parts']]),
            'status': 'spiritual-open-reflection', 'lens': result['lens'], 'lesson': result['lesson'],
            'scope': 'Rule-selected reflection over the text supplied; no spiritual or historical claim verified.'}


def key(text):
    return ' '.join(text.casefold().replace('’', "'").strip(' !.?').split())


@lru_cache(maxsize=1)
def cases():
    path = Path(__file__).resolve().parents[1] / 'assets' / 'spiritual-dialogues.json'
    return {row['id']: row for row in json.loads(path.read_text(encoding='utf-8'))}


def respond(text, state):
    active = cases().get(state.get('spiritual_practice_case'))
    in_reflection = active is not None or state.get('spiritual_open_active') is True
    value = key(text)
    if value == 'spiritual reflection':
        names = ', '.join(cases())
        return {'answer': 'Use `spiritual reflection: CASE` for a reviewed scenario, or `spiritual reflection: YOUR QUESTION` for a new question. Available cases: ' + names + '.',
                'status': 'spiritual-practice-menu'}
    if value == 'leave spiritual reflection':
        state.pop('spiritual_practice_case', None)
        state.pop('spiritual_open_active', None)
        return {'answer': 'Reflection closed. You can return to the native workspace or start another practice case.',
                'status': 'spiritual-practice-closed'}

    if active and value in (key(active['challenge']), 'show the practice correction'):
        return {'answer': active['revision'], 'status': 'spiritual-practice-revised',
                'scenario': active['id'], 'phase': 'revision'}

    if in_reflection:
        request = re.sub(r'(?:^please\s+|,?\s+please$)', '', value)
        if request in {'stop', 'stop here', 'can we stop here', 'let\'s stop here', 'leave it there',
                       'can we switch topics', 'let\'s switch topics', 'change the subject'}:
            state.pop('spiritual_practice_case', None)
            state.pop('spiritual_open_active', None)
            return {'answer': 'We can stop here. You can leave the conversation or start a different topic.',
                    'status': 'spiritual-practice-closed', 'phase': 'boundary'}
        if request in {'no prayer', 'skip the prayer', 'can we skip the prayer', 'i don\'t want to pray'}:
            return {'answer': 'We’ll leave prayer aside. You can continue in your own words or stop here.',
                    'status': 'spiritual-practice-boundary', 'phase': 'boundary'}
        if request in {'keep this private', 'don\'t save this', 'do not save this', 'don\'t share this'}:
            return {'answer': 'This practice turn stays in the current chat session. I won’t write it to the native history or send it to the shared engine stream. You can stop without sharing anything further.',
                    'status': 'spiritual-practice-boundary', 'phase': 'boundary'}

    if in_reflection and re.match(r"^(?:(?:i (?:meant|only meant|don't|do not|didn't|did not|wasn't|was not)|i'm talking about|that's not what|please don't|actually)\b|correction:)", value):
        # Open corrections are meaningful even when they are outside the reviewed script.
        state.pop('spiritual_practice_case', None)
        state.pop('spiritual_open_active', None)
        return {'answer': 'I’ll set the earlier response aside. Your correction takes priority. If you want to continue, you can say which part you want me to revisit, or we can stop here.',
                'status': 'spiritual-practice-paused', 'scenario': active['id'] if active else None, 'phase': 'clarification'}

    if value.startswith('spiritual reflection:'):
        row = cases().get(value.split(':', 1)[1].strip())
        if not row:
            return open_response(reflect(text.split(':', 1)[1]), state)
    else:
        row = next((case for case in cases().values() if key(case['prompt']) == value), None)
    if not row:
        # Leave quoted work instructions and explicit data operations to the native tools.
        personal = re.match(r"^(?:i\b|i'm\b|my\b|during (?:prayer|meditation)\b|at (?:our|a) (?:church|retreat)\b|how do i\b)", value)
        spiritual = re.search(r'\b(god|faith|pray\w*|meditat\w*|church|christian|muslim|sikh|jewish|dream\w*|trust|died|amends|apolog\w*|retreat)\b', value)
        work_request = re.match(r"^i (?:need|want|would like) you to\b", value)
        if personal and spiritual and not work_request and ':' not in value:
            result = reflect(text)
            if result['lens'] != 'clarify':
                return open_response(result, state)
        state.pop('spiritual_practice_case', None)
        state.pop('spiritual_open_active', None)
        return None

    state['spiritual_practice_case'] = row['id']
    state.pop('spiritual_open_active', None)
    answer = '\n\n'.join([f"**Reviewed reflection · {row['title']}**", row['listen'], row['discern'], row['choose']])
    return {'answer': answer, 'status': 'spiritual-practice', 'scenario': row['id'], 'phase': 'response',
            'lesson': row['lesson'], 'scope': 'Reviewed scripted reflection; free-form interpretation is outside this exercise.'}
