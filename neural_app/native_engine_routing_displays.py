"""Plain-language inputs for the original Java geometry and display calculations."""
import re

from .native_engine_routing_catalogue import read_number
from .native_engine_routing_extended import numeric_operands

ACTION = re.compile(r'^(?:generate|show|sample|calculate|project|at|which|what|for|with|give me|find|compute)\b')


def ring_inputs(request):
    return {'layer': read_number(request, r'\blayer\b', integer=True),
            'radius': read_number(request, r'\bradius\b', integer=True)}


def palette_inputs(request):
    label = re.search(r'\b(?:matrix|display|binary) rows?\b', request, re.I)
    instruction = request[:label.start()] if label else request
    modes = set(re.findall(r'\b(normal|standard|inverted)\b', instruction, re.I))
    modes = {mode.lower() == 'inverted' for mode in modes}
    if len(modes) != 1:
        raise ValueError('Choose the normal or inverted palette.')
    if not label:
        raise ValueError('Supply the display rows in quotes after the row label.')
    quoted = re.findall(r'"([^"\r\n]*)"|“([^”\r\n]*)”', request[label.end():])
    rows = [straight or curly for straight, curly in quoted]
    if not rows:
        raise ValueError('Supply one or more quoted rows so spaces are preserved.')
    return {'rows': rows, 'inverted': modes.pop()}


def tick_indices(request):
    # A comma introducing a question after a list is punctuation, not another value.
    operands = re.split(r',\s*(?=what\b|which\b)', request, maxsplit=1, flags=re.I)
    prefix = operands[0] if re.search(r'\bindices\b', operands[0], re.I) else request
    return {'tick': read_number(request, r'\btick\b', integer=True),
            'indices': numeric_operands(prefix, r'\bindices\b', integer=True)}


def phase_inputs(request):
    if not re.search(r'\bradians?\b', request, re.I) or re.search(r'\bdegrees?\b', request, re.I):
        raise ValueError('Supply the phase in radians for the simulated meters.')
    return {'phases': numeric_operands(request, r'\bphases?\b')}


def counter_inputs(request):
    counts = {}
    for key, direction, synonym, counter in (
        ('decrease_steps', 'decrease', 'lower', 'interference'),
        ('increase_steps', 'increase', 'raise', 'purity'),
    ):
        count = re.search(rf'\b(\d{{1,3}})\s+{direction}\s+steps?\b'
                          rf'|\b(?:{direction}|{synonym})\s+{counter}\s+for\s+(\d{{1,3}})\s+steps?\b',
                          request, re.I)
        if not count:
            raise ValueError('Specify the number of decrease steps for interference and increase steps for purity.')
        counts[key] = int(count[1] or count[2])
    return {**counts,
            'interference': read_number(request, r'\binterference(?:\s+at)?\b', integer=True),
            'purity': read_number(request, r'\bpurity(?:\s+at)?\b', integer=True)}


def identify_displays(request):
    instruction = re.split(r'[:\n{<"]', request, maxsplit=1)[0].strip().lower()
    if not ACTION.match(instruction):
        return None
    if 'parity ring' in instruction:
        return 'desktop-java-49-0', ring_inputs
    if 'palette' in instruction and re.search(r'\b(?:matrix|display|binary) rows?\b', instruction):
        return 'desktop-java-90-0', palette_inputs
    if 'node waveform' in instruction or ('sine samples' in instruction and 'node indices' in instruction):
        return 'desktop-java-35-0', tick_indices
    if ('simulated' in instruction and re.search(r'\b(?:meters?|gauges?)\b', instruction)
            and re.search(r'\b(?:karma|mercy|benevolence)\b', instruction)):
        return 'desktop-java-83-0', phase_inputs
    if 'elemental hues' in instruction or ('elemental palette' in instruction and 'hues' in instruction):
        return 'desktop-java-20-0', tick_indices
    if 'simulated' in instruction and 'counters' in instruction and all(
            label in instruction for label in ('purity', 'interference')):
        return 'desktop-java-10-0', counter_inputs
    return None


def render_displays(route, output, operands):
    if route == 'desktop-java-49-0':
        vertices = ', '.join(f'({x:.8g}, {y:.8g}, {z:.8g})' for x, y, z in output['points'])
        return f"Ring vertices ({output['point_count']}): {vertices}."
    if route == 'desktop-java-90-0':
        if not output['colored_count']:
            return 'No color overrides. The supplied rows contain only spaces.'
        return '\n'.join(' '.join(color or '(space)' for color in row) for row in output['palette_rows'])
    if route in ('desktop-java-35-0', 'desktop-java-20-0'):
        field = 'samples' if route == 'desktop-java-35-0' else 'hues'
        return '\n'.join(f'{index}: {value:.6g}' for index, value in zip(operands['indices'], output[field]))
    if route == 'desktop-java-83-0':
        return '\n'.join(f"{phase:.8g} rad: karma {row['karma']:.6g}, mercy {row['mercy']:.6g}, "
                         f"benevolence {row['benevolence']:.6g}"
                         for phase, row in zip(operands['phases'], output['simulated_meters']))
    if route == 'desktop-java-10-0':
        return f"Interference: {output['interference']}. Purity: {output['purity']}."
    return None
