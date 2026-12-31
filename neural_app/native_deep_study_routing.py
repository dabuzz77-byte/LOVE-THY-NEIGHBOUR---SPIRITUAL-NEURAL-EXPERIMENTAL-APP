"""Plain-language entry points and verified study evidence for the six deep engines."""
import re
from statistics import mean

from .authorization_review import review
from .native_engine_routing_calculations import projection_inputs
from .native_engine_routing_extended import numeric_operands
from .native_engine_routing_catalogue import read_number

ACTION = re.compile(r'\b(?:forecast|estimate|predict|compare|show|what|how|which|check|screen|classify|quarantin\w*|'
                    r'project|flatten|draw|plot|map|group|summarize|trace|run|flip|toggle|invert)\b')


def forecast_inputs(text):
    metrics = {'access': r'(?:floor |food )?access', 'comfort': r'(?:shared )?comfort',
               'transition': r'(?:transition|monetization atrophy)', 'automation': 'automation'}
    result = {key: read_number(text, rf'\b{label}\b') for key, label in metrics.items()}
    for key in ('valve', 'gate'):
        states = re.findall(rf'\b{key}\s*(?:(?:is|set to)\s+|[:=]\s*)?(open|closed|on|off)\b', text, re.I)
        if len(states) != 1:
            raise ValueError(f'Specify whether the {key} is open or closed.')
        result[key] = states[0].lower() in ('open', 'on')
    return result


def intent_inputs(text):
    intent = re.search(r'\b(?:intent|proposal)\s*[:=]\s*["“]([^"”]+)["”]', text, re.I)
    if not intent:
        raise ValueError('Put the proposed intent in quotation marks and include exploitation, uplift and resource efficiency.')
    result = {'intent': intent[1]}
    for key, label in (('exploitation_index', 'exploitation'), ('human_uplift_index', '(?:human )?uplift'),
                       ('resource_efficiency', '(?:resource )?efficiency')):
        pattern = rf'\b{label}(?: (?:index|score))?\b'
        remainder = text[:intent.start()] + ' ' + text[intent.end():]
        result[key] = read_number(remainder, pattern)
    return result


def theme_inputs(text):
    lines = re.split(r'[\n;]+', text)
    notes = []
    for line in lines:
        match = re.fullmatch(r'\s*(?:[-*]\s*|\d+[.)]\s*)?([^:\n]{1,80})\s*:\s*(.{3,1500})', line)
        if not match or ACTION.search(match[1].lower()):
            continue
        title, note = match.groups()
        index = len(notes) + 1
        notes.append(dict(id=f'chat-note-{index}', title=title, text=note, author='User-supplied',
                          reference=f'Note {index}', source='Native conversation input', kind='user-note'))
    if not notes:
        raise ValueError('Supply titled notes on separate lines, with a colon between each title and note.')
    return {'passages': notes}


def identify(text):
    instruction = re.split(r'[\n<{"“]', text, maxsplit=1)[0].lower()
    if not ACTION.search(instruction) or re.match(r'\s*(?:write|draft|compose|explain how to)\b', instruction):
        return None
    has = lambda pattern: re.search(pattern, instruction)
    if (has(r'\b(?:intent|proposal)\b') and
            (re.search(r'\b(?:exploit\w*|uplift|quarantin\w*)\b', instruction)
             or re.search(r'\b(?:intent|proposal)\s*[:=]\s*["“][^"”]+["”]', text, re.I))):
        return 'inference-observatory-intent', intent_inputs
    if has(r'\b(?:forecasts?|estimat(?:e|ed|ion)|predict(?:ion|ed)?|projection|outlook)\b') and has(r'\b(?:comfort|provision)\b') and has(r'\b(?:automation|simulation|access)\b'):
        return 'postscarcity-forecast', forecast_inputs
    if has(r'\b(?:project|flatten|draw|show|plot)\b') and has(r'\b(?:3d|xyz|three-dimensional)\b') and has(r'\b(?:screen|2d|orthographic)\b'):
        return 'desktop-java-41-0', projection_inputs
    if has(r'\b(?:signal|signals|sequence|inputs|pulses)\b') and has(r'\b(?:feedback|stability|respon[ds]\w*|probabilities)\b'):
        return 'core-dynamics', lambda text: {'signals': numeric_operands(
            text, r'\b(?:signals?|sequence|inputs?|pulses?)\b(?=\s*[:=]?\s*[+-]?\d)')}
    if has(r'\bthemes?\b') and has(r'\b(?:notes?|passages?|excerpts?)\b'):
        return 'backbone-worker', theme_inputs
    if has(r'\b(?:flip|invert|toggle)\b') and has(r'\b(?:bits?|registers?|rails?)\b') and has(r'\b(?:ice|fire)\b'):
        return 'flux', None
    return None


def render(route, output):
    if route == 'postscarcity-forecast':
        metrics = '; '.join(f'{key} {value:.2f}% (rule {output["rule_reference"][key]:.2f}%)'
                            for key, value in output['predicted'].items())
        return f'{output["horizon_ticks"]}-tick simulation forecast and rule reference: {metrics}.'
    if route == 'core-dynamics':
        return '\n'.join(f'{index}. Input {row["input"]:.4g}, output {row["output"]:.4g}, '
                         f'stability {row["stability"]:.2f}%, P(0) {row["probability_zero"]:.4f}, '
                         f'P(1) {row["probability_one"]:.4f}.'
                         for index, row in enumerate(output['samples'], 1))
    if route == 'backbone-worker':
        links = [f'{theme}: ' + ', '.join(example['title'] for example in record['examples'])
                 + f' ({record["passage_count"]} matches)' for theme, record in output['themes'].items()]
        return f'Mapped {output["passage_count"]} notes. ' + ('; '.join(links) or 'No themes matched.') + '.'
    if route == 'inference-observatory-intent':
        if output['decision'] == 'QUARANTINED':
            return 'The local intent screen quarantined the proposal. ' + (output['reason'] or '')
        return f'The local intent screen passed the proposal. Resource calculation: {output["allocation_multiplier_output"]:.4g}.'
    if route == 'flux' and 'updated_registers' in output:
        return 'Only zero-based index 10 changed. ' + ', '.join(
            f'{rail.title()}: {bits}' for rail, bits in output['updated_registers'].items()) + '.'
    return None


def evidence_summary(route, examples):
    if route == 'postscarcity-forecast':
        errors = [abs(value - row['result']['rule_reference'][key]) for row in examples
                  for key, value in row['result']['predicted'].items()]
        return f'The prior simulation fixtures had a mean forecast-to-rule gap of {mean(errors):.2f} percentage points.'
    if route == 'desktop-java-41-0':
        count = sum(row['result']['point_count'] for row in examples)
        return f'The original rotation and integer projection matched the reference across {count} prior point projections.'
    if route == 'core-dynamics':
        count = sum(len(row['result']['samples']) for row in examples)
        return f'Across {count} earlier feedback samples, both probabilities stayed bounded and summed to one.'
    if route == 'backbone-worker':
        themes = {key for row in examples for key in row['result']['themes']}
        return f'The earlier reference maps covered {len(themes)} themes. The matches above are based on your notes.'
    if route == 'flux':
        matched = sum(all([i for i, (a, b) in enumerate(zip(row['inputs'][rail], row['result']['updated_registers'][rail]))
                           if int(a) != int(b)] == [10] for rail in ('ice', 'fire')) for row in examples)
        return f'In {matched} of {len(examples)} earlier register cases the same index changed and every neighboring bit held.'
    if route == 'inference-observatory-intent':
        blocked = sum(row['result']['decision'] == 'QUARANTINED' for row in examples)
        return f'The earlier intent fixtures included {blocked} quarantined and {len(examples) - blocked} passed. These are fixture decisions from the source rule.'


def reviewed_result(coordinator, route, result, operands):
    studies = getattr(coordinator, 'deep_studies', None)
    examples = studies.verified_examples(route) if studies is not None else []
    examples = [row for row in examples if row['inputs'] != operands]
    source = 'Original local calculation receipt for ' + route
    authorization = review({'domain': 'learning', 'goal': 'Check a bounded calculation and prior study evidence',
                            'operation': 'Read local study examples', 'target': route, 'evidence': [
        {'bit': 'outcome_verified', 'value': result['verified'] if result else None,
         'source': source, 'status': 'observed'},
    ]})
    details = {'scenarios': [row['scenario'] for row in examples], 'count': len(examples)}
    return (evidence_summary(route, examples) if examples else '',
            {'study_evidence': details, 'four_way_review': authorization, 'model_calls': 0})
