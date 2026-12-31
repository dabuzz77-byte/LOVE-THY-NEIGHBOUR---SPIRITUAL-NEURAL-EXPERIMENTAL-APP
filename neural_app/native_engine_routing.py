"""Route a bounded set of plain-language calculations into verified original tasks."""
import re

from . import native_deep_study_routing as deep
from .native_engine_routing_extended import identify_extended, render_extended
from .native_engine_routing_catalogue import identify_catalogue, render_catalogue
from .native_engine_routing_additional import identify_additional, render_additional
from .native_engine_routing_displays import identify_displays, render_displays
from .native_engine_routing_signals import identify_signals, render_signals
from .native_engine_routing_calculations import identify_calculation, render_calculation

POINT = r'\(\s*([+-]?\d{1,6})\s*,\s*([+-]?\d{1,6})\s*\)'
EDGE = re.compile(POINT + r'\s*(?:to|and|\u2192|-)\s*' + POINT, re.I)
HEAP_INPUT = {
    key: re.compile(rf'\b{labels}(?:\s+heap)?\s*(?:(?:is|of)\s+|[:=]\s*)?([0-9][0-9,]{{0,25}})\s+bytes\b', re.I)
    for key, labels in [('used', r'(?:used|using)'), ('max', r'(?:maximum|max|limit)')]
}
BYTE_FIRST = re.compile(r'\b([0-9][0-9,]{0,25})\s+bytes\s+of\s+used\s+heap\b', re.I)
BINARY_ROWS = re.compile(r'\bbinary rows?\s*(?::\s*)?([01]+(?:\s*(?:,\s*(?:and\s+)?|\band\s+)[01]+)*)', re.I)
SHIFT = re.compile(r'\b(?:(left|right)\s+by\s+(\d{1,7})|(\d{1,7}|one|two|three|four|five)\s+(?:places|positions|steps)\s+(?:to\s+the\s+)?(left|right))\b', re.I)
COUNTS = {'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5}


def register_inputs(request):
    explicit = re.search(r'\bzero[- ]based (?:index(?:ing)?\s*)?10\b', request, re.I)
    index_and_basis = (
        re.search(r'\b(?:index 10|bit (?:at )?10)\b', request, re.I)
        and re.search(r'\bzero[- ]based\b', request, re.I)
    )
    if not (explicit or index_and_basis):
        raise ValueError('This operation flips zero-based index 10, the eleventh bit. Confirm that this is the position you mean.')
    operands = {}
    for label in ('ice', 'fire'):
        matches = re.findall(rf'\b{label}(?:\s+(?:rail|register))?\s*[:=]?\s*([01]+)\b', request, re.I)
        if len(matches) != 1 or len(matches[0]) != 14:
            raise ValueError('Supply one 14-bit value each for the Ice and Fire registers.')
        operands[label] = [int(bit) for bit in matches[0]]
    return operands


def heap_inputs(request):
    matches = HEAP_INPUT['used'].findall(request) + BYTE_FIRST.findall(request)
    maxima = HEAP_INPUT['max'].findall(request)
    if len(matches) != 1 or len(maxima) > 1:
        raise ValueError('Supply one used-heap value in bytes and, if known, one maximum in bytes.')
    return {'used_bytes': int(matches[0].replace(',', '')),
            'max_bytes': int(maxima[0].replace(',', '')) if maxima else None}


def midpoint_inputs(request):
    edges = [list(map(int, m.groups())) for m in EDGE.finditer(request)]
    if not edges or len(list(re.finditer(POINT, request))) != 2 * len(edges):
        raise ValueError('Supply paired integer coordinates, for example (2, 4) to (6, 8) for each edge.')
    return {'edges': [[edge[:2], edge[2:]] for edge in edges]}


def rotation_inputs(request):
    row_match = BINARY_ROWS.search(request)
    shift = SHIFT.search(request)
    if not row_match or not shift:
        raise ValueError('Supply binary rows and a direction and distance, such as left by 2 positions.')
    direction, first, second, alternate = shift.groups()
    amount = COUNTS[second.lower()] if second and second.lower() in COUNTS else int(first or second)
    return {'rows': re.findall(r'[01]+', row_match[1]),
            'steps': amount if (direction or alternate).lower() == 'left' else -amount}


def html_inputs(request):
    offset = request.find('<')
    if offset == -1:
        raise ValueError('Paste the HTML you want converted to readable text.')
    fragment = request[offset:]
    if fragment.endswith('```'):
        fragment = fragment[:-3].rstrip()
    return {'html': fragment}


def identify(request):
    """Match task semantics in the instruction, never in an HTML fragment."""
    instruction = request.split('<', 1)[0].strip().lower()
    if re.match(r'^(?:extract|show|return|give me|what is)\b', instruction) and (
            re.search(r'\b(?:readable|visible|plain) text\b', instruction) and re.search(r'\bhtml\b', instruction)):
        return 'scanner', html_inputs
    if (re.match(r'^(?:convert|report|calculate|show|how many)\b', instruction)
            and re.search(r'\bheap\b', instruction) and re.search(r'\b(?:mib|mebibytes?)\b', instruction)):
        return 'desktop-java-43-0', heap_inputs
    if re.match(r'^(?:find|calculate|compute|give me|what (?:is|are))\b', instruction) and re.search(r'\bmidpoints?\b', instruction) and ('(' in instruction or re.search(r'\b(?:edge|points?|coordinates)\b', instruction)):
        return 'desktop-java-12-0', midpoint_inputs
    if re.match(r'^(?:rotate|shift|cyclically shift)\b', instruction) and re.search(r'\bbinary rows?\b', instruction):
        if instruction.startswith('shift') and 'wrap' not in instruction and not instruction.startswith('cyclically'):
            return None
        return 'desktop-java-6-0', rotation_inputs
    if (re.match(r'^(?:invert|flip|for|with)\b', instruction) and re.search(r'\b(?:invert|flip)\b', instruction)
            and re.search(r'\bbit\b', instruction) and re.search(r'\b(?:rail|register)s?\b', instruction)):
        return 'flux', register_inputs
    return None


def result_text(route, output):
    if route == 'flux':
        values = output['REGISTRY_DUMP']
        return '\n'.join(f'{label.title()} bit at index 10: {values[f"@BIT10.{label}_ORIGINAL"]} to '
                         f'{values[f"@BIT10.{label}_INVERTED"]}' for label in ('ICE', 'FIRE'))
    if route == 'scanner':
        return output['text'] or 'The supplied HTML contains no readable text.'
    if route == 'desktop-java-43-0':
        maximum = output['max_mib']
        return f"Used heap: {output['used_mib']} MiB. Maximum: " + ('unknown.' if maximum is None else f'{maximum} MiB.')
    if route == 'desktop-java-12-0':
        return 'Midpoints: ' + ', '.join(f'({x:g}, {y:g})' for x, y in output['midpoints']) + '.'
    return 'Rotated rows: ' + ', '.join(output['rows']) + '.'


def run_request(request, coordinator, *, deep_only=False):
    if coordinator is None or len(request) > 12500:
        return None
    deep_match = deep.identify(request)
    if deep_only and deep_match is None:
        return None
    match = (deep_match or identify_calculation(request) or identify_signals(request) or identify_displays(request) or identify_additional(request) or identify_catalogue(request)
             or identify_extended(request) or identify(request))
    if match is None:
        return None
    route, parse = match
    provenance = {'route': 'section/' + route, 'verified': False}
    try:
        operands = parse(request) if parse is not None else {
            **register_inputs(request), 'return_registers': True,
        }
        fractional = route == 'desktop-java-12-0' and any(
            (ax + bx) % 2 or (ay + by) % 2 for ((ax, ay), (bx, by)) in operands['edges'])
        if fractional:
            # Use half-unit coordinates so the Java integer midpoint remains exact.
            operands = {'edges': [[[2 * coordinate for coordinate in point] for point in edge]
                                  for edge in operands['edges']]}
        result = coordinator.run_original_tasks({route: operands})['results'][0]
    except ValueError as error:
        review = deep.reviewed_result(coordinator, route, None, None)[1] if deep_match else {}
        return str(error), {**provenance, **review, 'status': 'needs-input'}
    if not result['verified']:
        detail = result.get('error') or 'The selected engine did not return a verified result.'
        review = deep.reviewed_result(coordinator, route, result, operands)[1] if deep_match else {}
        return detail, {**provenance, **review, 'status': result['status'], 'language': result['language']}
    if fractional:
        raw = result['output']
        result = {**result, 'engine_output': raw, 'coordinate_unit': .5,
                  'output': {**raw, 'midpoints': [[x / 2, y / 2] for x, y in raw['midpoints']]}}
    answer = deep.render(route, result['output']) if deep_match else None
    if answer is None:
        answer = render_calculation(route, result['output'], operands)
    if answer is None:
        answer = render_signals(route, result['output'])
    if answer is None:
        answer = render_displays(route, result['output'], operands)
    if answer is None:
        answer = render_additional(route, result['output'])
    if answer is None:
        answer = render_catalogue(route, result['output'], operands)
    if answer is None:
        answer = render_extended(route, result['output'], operands)
    if answer is None:
        answer = result_text(route, result['output'])
    if deep_match:
        evidence, fields = deep.reviewed_result(coordinator, route, result, operands)
        result = {**result, **fields}
        if evidence:
            answer += '\n\nVerified study evidence: ' + evidence
    return answer, result
