"""Additional bounded plain-language engine routes."""
import json
import re

from .native_engine_routing_extended import NUMBER, numeric_operands

POINT = r'\(\s*([+-]?\d{1,6})\s*,\s*([+-]?\d{1,6})\s*\)'
ACTION = re.compile(r'^(?:which|where|compare|grade|score|check|screen|find|report|calculate|show|project|give me)\b')


def unique_object(pairs):
    result = dict(pairs)
    if len(result) != len(pairs):
        raise ValueError('Register JSON keys must be unique.')
    return result


def snapshot_inputs(request):
    start = re.search(r'\bbefore\s*:?\s*(?=\{)', request, re.I)
    if not start:
        raise ValueError('Supply two JSON objects labelled before and after.')
    decoder = json.JSONDecoder(object_pairs_hook=unique_object)
    try:
        before, used = decoder.raw_decode(request[start.end():])
        rest = request[start.end() + used:]
        after_label = re.match(r'\s*[;,]?\s*after\s*:?\s*(?=\{)', rest, re.I)
        if not after_label:
            raise ValueError('Label the second JSON object after.')
        after, used = decoder.raw_decode(rest[after_label.end():])
        if rest[after_label.end() + used:].strip() not in ('', '.', '?'):
            raise ValueError('Supply exactly two JSON objects, before and after.')
    except (json.JSONDecodeError, RecursionError) as exc:
        raise ValueError('Both register snapshots must be valid JSON objects.') from exc
    return {'compare_registers': {'before': before, 'after': after}}


def quiz_inputs(request):
    lesson = re.search(r"\blesson\s+[\"']?([a-z][a-z0-9-]{0,79})\b", request, re.I)
    zero = bool(re.search(r'\bzero[- ]based\b', request, re.I))
    one = bool(re.search(r'\bone[- ]based\b', request, re.I))
    if not lesson or zero == one:
        raise ValueError('Supply the lesson identifier and specify whether choices are zero-based or one-based.')
    answers = numeric_operands(request, r'\b(?:choices|answers)\b', integer=True)
    return {'lesson': lesson[1].lower(), 'answers': [answer - int(one) for answer in answers]}


def literal_screen_inputs(request):
    match = re.search(r'^\s*prompt:\s*(.*?)^\s*code:\s*(.+)\Z', request, re.I | re.M | re.S)
    if not match or not match[1].strip() or not match[2].strip():
        raise ValueError('Supply separate Prompt: and Code: lines for the literal term check.')
    return {'prompt': match[1].strip(), 'code': match[2].strip()}


def read_number(request, label, integer=False):
    match = re.search(label + rf'\s*(?:[:=]\s*)?({NUMBER})(?!\w|\.\d)', request, re.I)
    if not match or (integer and '.' in match[1]):
        raise ValueError('Supply the requested numeric inputs explicitly.')
    return int(match[1]) if integer else float(match[1])


def center_input(request):
    center = re.search(r'\b(?:center|centre|centered at|centred at)\s*[:=]?\s*' + POINT, request, re.I)
    if not center:
        raise ValueError('Supply an integer center as (x, y).')
    return [int(value) for value in center.groups()]


def ellipse_inputs(request):
    return {'intensity': read_number(request, r'\bintensity\b')}


def pillar_inputs(request):
    count = re.search(r'\b(\d{1,3})\s+pillars?\b', request, re.I)
    if not count:
        raise ValueError('Supply the number of pillars.')
    return {'count': int(count[1]), 'center': center_input(request),
            'radius': read_number(request, r'\bradius\b', integer=True),
            'tick': read_number(request, r'\btick\b', integer=True)}


def orbit_inputs(request):
    if not re.search(r'\bradians?\b', request, re.I):
        raise ValueError('Specify the orbit angles in radians.')
    radii_clause = re.split(r'\s*(?:,|\band\b)?\s*\bangles?\b', request, maxsplit=1, flags=re.I)[0]
    return {'center': center_input(request), 'radii': numeric_operands(radii_clause, r'\bradii\b'),
            'angles': numeric_operands(request, r'\bangles?\b')}



def speed_inputs(request):
    start = re.search(rf'\b({NUMBER})\s*km/h\b', request, re.I)
    steps = re.search(r'\b(\d{1,3})\s+steps?\b', request, re.I)
    if not start or not steps:
        raise ValueError('Supply the starting speed in km/h and the number of simulated steps.')
    return {'initial_kmh': float(start[1]), 'steps': int(steps[1])}


def ternary_inputs(request):
    cell_label = re.search(r'\bcells?\b', request, re.I)
    cells = re.findall(POINT, request[cell_label.end():]) if cell_label else []
    threads = re.search(r'\b([+-]?\d{1,7})\s+threads?\b', request, re.I)
    if not cells or not threads:
        raise ValueError('Supply the thread count, time, and requested grid cells as (row, column).')
    return {'time': read_number(request, r'\btime\b'), 'threads': int(threads[1]),
            'cells': [[int(row), int(col)] for row, col in cells]}


def identify_catalogue(request):
    instruction = re.split(r'[:\n{<]', request, maxsplit=1)[0].lower()
    if not ACTION.match(instruction):
        return None
    if (re.match(r'^(?:compare|which)\b', instruction)
            and re.search(r'\bexplicit binary (?:flags|fields)\b', instruction)
            and 'json' in instruction and 'register' in instruction):
        return 'flux', snapshot_inputs
    if instruction.startswith(('grade ', 'score ')) and 'quiz' in instruction and 'lesson' in instruction:
        return 'academy', quiz_inputs
    if (instruction.startswith(('check ', 'screen ')) and 'prompt and code' in instruction
            and re.search(r'\bflagged (?:literal )?terms\b', instruction)):
        return 'creator', literal_screen_inputs
    if 'bridge ellipse' in instruction and re.search(r'\b(?:envelope|dimensions|opacity)\b', instruction):
        return 'desktop-java-44-0', ellipse_inputs
    if 'pillar positions' in instruction and re.search(r'\b(?:radius|center|centre|centered|centred)\b', instruction):
        return 'desktop-java-34-0', pillar_inputs
    if 'opposite' in instruction and re.search(r'\borbit\b', instruction):
        return 'desktop-java-50-0', orbit_inputs
    if 'simulated display speed' in instruction:
        return 'desktop-java-61-0', speed_inputs
    if 'ternary wave' in instruction:
        return 'beacon-runjavaflux', ternary_inputs
    return None


def render_catalogue(route, output, operands):
    if route == 'flux' and output.get('operation') == 'compare-register-fields':
        changed = [f"{name}: {int(change['before'])} to {int(change['after'])}"
                   for name, change in output['changed'].items()]
        added = [f'Added {name}: {int(value)}' for name, value in output['added'].items()]
        removed = [f'Removed {name}: {int(value)}' for name, value in output['removed'].items()]
        return '\n'.join(changed + added + removed) or 'No explicit binary fields changed.'
    if route == 'academy':
        outcome = 'All answers correct.' if output['passed'] else 'Some answers were incorrect.'
        return f"Quiz score for {output['lesson']}: {output['score']}/{output['total']}. {outcome}"
    if route == 'creator':
        terms = ', '.join(output['matched_terms'])
        return ('Flagged literal terms: ' + terms + '.' if terms else 'No flagged literal terms found.') + ' Code execution: none.'
    if route == 'desktop-java-44-0':
        return f"Width: {output['width']} px. Horizontal offset: {output['horizontal_offset']} px. Opacity: {output['alpha']}/255."
    if route == 'desktop-java-34-0':
        return 'Pillar positions: ' + ', '.join(f'({x}, {y})' for x, y in output['pillars']) + '.'
    if route == 'desktop-java-50-0':
        return '\n'.join(f'{angle:g} radians: ({x}, {y}) and ({ox}, {oy})'
                         for angle, ((x, y), (ox, oy)) in zip(operands['angles'], output['pairs']))
    if route == 'desktop-java-61-0':
        return f"Final simulated display speed: {output['final_kmh']:.2f} km/h."
    if route == 'beacon-runjavaflux':
        return '\n'.join(f'({row}, {col}): {state}' for (row, col), state in zip(operands['cells'], output['states']))
    return None
