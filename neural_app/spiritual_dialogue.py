"""Reviewed spiritual dialogue practice for the native chat."""
from functools import lru_cache
import json
from pathlib import Path
import re

from .spiritual_open import reflect


# Only bounded labels are kept. The private message itself stays in the
# session transcript and never becomes input to another engine.
_RELATION = r"mother|father|parent|sister|brother|sibling|partner|spouse|child|son|daughter|friend|cousin|aunt|uncle|grandmother|grandfather|pet"
_RELATIONSHIP = re.compile(r"\bmy ("+_RELATION+r")\b", re.I)
_CORRECTION = re.compile(r"^(?:actually,? )?(?:i (?:meant|was talking about)|i'm talking about) my ("+_RELATION+r")(?:,? not my ("+_RELATION+r"))?$", re.I)
_FOLLOWUP = re.compile(
    r"what (?:can|could|should|do) i do(?: (?:now|next|about (?:it|that)|instead))?|"
    r"what would (?:that|this) look like(?: in practice)?|"
    r"how (?:do|can|could|should) i (?:put (?:that|this|it) into words|say (?:that|this|it)|"
    r"start|respond|handle (?:it|that|this))|"
    r"can both be true|what would count as evidence|what does that mean|can you explain (?:that|this)", re.I)
_NO_PRAYER = re.compile(
    r"(?:please )?(?:leave prayer out(?: of (?:this|it))?|skip (?:the )?prayer|"
    r"no prayers?(?: for now)?|i (?:don't|do not) want (?:to pray|prayers?))", re.I)
_PRIVATE = re.compile(r"(?:please )?(?:keep (?:this|it) private|(?:don't|do not) (?:save|share) (?:this|it))", re.I)


def clear_reflection(state):
    for field in ('spiritual_practice_case', 'spiritual_open_active', 'spiritual_context'):
        state.pop(field, None)


def reflection_followup(value, context):
    lens = context.get('lens')
    person = context.get('relationship')
    if lens == 'evidence' and value == 'can both be true':
        return 'Yes. The experience can feel meaningful to you while its cause remains uncertain.'
    if lens == 'evidence':
        return ('Write down what you observed and what you inferred. Look for another observation '
                'that could distinguish your explanation from an alternative, such as an ordinary change in air movement.')
    if lens == 'grief':
        relation = 'your '+person if person else 'the person you miss'
        return (f'You might tell someone you trust, “I miss {relation} and I’d like someone to listen.” '
                'You can also take a quiet moment on your own. You don’t owe anyone an explanation for the loss.')
    if lens == 'boundary':
        return 'You could say, “I’m sitting this out. Please respect my decision.” You can keep it that short.'
    if lens == 'repair':
        return ('Start with a change you can make without contacting your friend. You could write down '
                'what went wrong, what you will do differently, and how you’ll know the change is working.')
    if lens == 'doubt':
        return ('Try writing one honest sentence about what you’re unsure of and one about how you still '
                'want to treat people. You don’t have to settle the first question to act on the second.')
    if lens == 'neighbour-boundary':
        return ('Choose one boundary you can keep today. For example, “I’m willing to be civil, '
                'but I need space before we talk about what happened.”')
    if lens == 'agency':
        return ('Choose one thing you want to keep, such as the music or a friendship. You can value '
                'that part while deciding whether you want to return.')
    if lens == 'privacy':
        return ('Keep identifying details out of anything you share. If the point matters, consider '
                'using an invented example or asking what the person is comfortable with you sharing.')
    return 'Which part of the earlier reflection should we work through together?'


def open_response(result, state, text=''):
    state.pop('spiritual_practice_case', None)
    state['spiritual_open_active'] = True
    old=state.get('spiritual_context', {})
    person=_RELATIONSHIP.search(text)
    context={'lens':result['lens'],'no_prayer':old.get('no_prayer',False)}
    if result['lens']=='grief':
        if person:
            context['relationship']=person[1].lower()
        elif old.get('lens')=='grief' and old.get('relationship'):
            context['relationship']=old['relationship']
    state['spiritual_context']=context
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
        clear_reflection(state)
        return {'answer': 'Reflection closed. You can return to the native workspace or start another practice case.',
                'status': 'spiritual-practice-closed'}

    if active and value in (key(active['challenge']), 'show the practice correction'):
        if "don't want a prayer" in value:
            state.setdefault('spiritual_context',{})['no_prayer']=True
        return {'answer': active['revision'], 'status': 'spiritual-practice-revised',
                'scenario': active['id'], 'phase': 'revision'}

    if in_reflection:
        request = re.sub(r'(?:^please\s+|,?\s+please$)', '', value)
        if request in {'stop', 'stop here', 'can we stop here', 'let\'s stop here', 'leave it there',
                       'can we switch topics', 'let\'s switch topics', 'change the subject'}:
            clear_reflection(state)
            return {'answer': 'We can stop here. You can leave the conversation or start a different topic.',
                    'status': 'spiritual-practice-closed', 'phase': 'boundary'}
        if _NO_PRAYER.fullmatch(request) or request=='can we skip the prayer':
            context=state.setdefault('spiritual_context',{})
            context['no_prayer']=True
            return {'answer': 'We’ll leave prayer aside. You can continue in your own words or stop here.',
                    'status': 'spiritual-practice-boundary', 'phase': 'boundary'}
        if _PRIVATE.fullmatch(request):
            return {'answer': 'This practice turn stays in the current chat session. I won’t write it to the native history or send it to the shared engine stream. You can stop without sharing anything further.',
                    'status': 'spiritual-practice-boundary', 'phase': 'boundary'}

    context=state.get('spiritual_context',{})
    if in_reflection and context.get('no_prayer') and re.fullmatch(
            r'(?:can you |could you |please )?(?:give me a prayer|help me pray|suggest a prayer)', value):
        return {'answer':'You asked to keep prayer out of this conversation. Do you want to change that preference?',
                'status':'spiritual-practice-boundary','phase':'boundary'}
    if in_reflection and context.get('lens'):
        corrected=_CORRECTION.fullmatch(value)
        if corrected and context['lens']=='grief':
            context['relationship']=corrected[1].lower()
            return {'answer':f'I’ll refer to your {corrected[1].lower()}. We can stay with what you were asking about.',
                    'status':'spiritual-context-corrected','lens':context['lens'],'phase':'revision'}
        if context['lens']=='grief' and re.fullmatch(
                r'(?:can you |could you |please )?(?:give me|suggest) one (?:thing|step) (?:to try|i can try)(?: tonight| today| now)?', value):
            return {'answer':'Tonight, try writing the person one sentence you wish you could tell them. You can stop after that sentence.',
                    'status':'spiritual-context-followup','lens':'grief','phase':'followup'}
        if _FOLLOWUP.fullmatch(value):
            return {'answer':reflection_followup(value,context),'status':'spiritual-context-followup',
                    'lens':context['lens'],'phase':'followup'}

    if in_reflection and re.match(r"^(?:(?:i (?:meant|only meant|don't|do not|didn't|did not|wasn't|was not)|i'm talking about|that's not what|please don't|actually)\b|correction:)", value):
        # Open corrections are meaningful even when they are outside the reviewed script.
        clear_reflection(state)
        return {'answer': 'I’ll set the earlier response aside. Your correction takes priority. If you want to continue, you can say which part you want me to revisit, or we can stop here.',
                'status': 'spiritual-practice-paused', 'scenario': active['id'] if active else None, 'phase': 'clarification'}

    if value.startswith('spiritual reflection:'):
        row = cases().get(value.split(':', 1)[1].strip())
        if not row:
            return open_response(reflect(text.split(':', 1)[1]), state, text)
    else:
        row = next((case for case in cases().values() if key(case['prompt']) == value), None)
    if not row:
        # Recognize an authored lens before the generic premise parser, but
        # leave executable, structured and benchmark-style requests to their tools.
        explicit_work = re.match(
            r"^(?:(?:please |can you |could you |i (?:need|want|would like) you to )?"
            r"(?:write|code|calculate|run|test|verify|summari[sz]e|translate|deploy|"
            r"record|save|publish|search|look up)\b|[\[{])", value)
        structured = re.search(r'(?im)^\s*(?:options|premises?|hypothesis|code|input|output|action review|daily provision|remember|deliberate|reason about):', text)
        comparison = re.match(r'^(?:compare|what (?:is|are) the (?:difference|similarities)|how (?:do|does|is))\b',value)
        reflection = reflect(text) if not explicit_work and not structured else None
        if reflection:
            lens = reflection['lens']
            personal = re.search(r"\b(?:i|my|me|we|our|you|your|should|how|why)\b", value)
            grief = re.search(r"\b(?:died|passed away|miscarri\w*|bereavement|grief|funeral|stillbirth|"
                              r"lost my (?:parent|mother|father|brother|sister|child|son|daughter|friend|partner|pet))\b",value)
            sacred_event = re.search(r'\b(?:prayer|pray\w*|candle|dream\w*|vision\w*|miracle|god)\b',value)
            if (lens == 'christian-karuna' and comparison
                    or lens in ('doubt','neighbour-boundary')
                    or lens == 'grief' and grief
                    or lens == 'evidence' and sacred_event
                    or lens in ('privacy','boundary','interfaith','repair','agency') and personal):
                return open_response(reflection, state, text)
            spiritual_topic = re.search(
                r'\b(?:spiritual\w*|faith|prayer|pray\w*|scripture|repent\w*|forgiveness|god)\b', value)
            question = re.search(r'\b(?:what|why|how|should|can)\b',value) or '?' in text
            if lens == 'clarify' and spiritual_topic and question:
                return open_response(reflection, state, text)
        clear_reflection(state)
        return None

    retained=state.get('spiritual_context',{})
    clear_reflection(state)
    state['spiritual_practice_case'] = row['id']
    mapped=reflect(row['prompt'])
    private={'no_prayer':retained.get('no_prayer',False)}
    if mapped['lens']!='clarify':
        private['lens']=mapped['lens']
        person=_RELATIONSHIP.search(row['prompt'])
        if person and mapped['lens']=='grief':private['relationship']=person[1].lower()
    state['spiritual_context']=private
    answer = '\n\n'.join([f"**Reviewed reflection · {row['title']}**", row['listen'], row['discern'], row['choose']])
    return {'answer': answer, 'status': 'spiritual-practice', 'scenario': row['id'], 'phase': 'response',
            'lesson': row['lesson'], 'scope': 'Reviewed scripted reflection; free-form interpretation is outside this exercise.'}
