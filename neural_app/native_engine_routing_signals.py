"""Natural-language adapters for supplied spatial, signal and telemetry data."""
import re

from .native_engine_routing_catalogue import POINT, read_number
from .native_engine_routing_extended import NUMBER

ACTION = re.compile(r'^(?:find|which|what|run|from|simulate|format|serialize|calculate|for|given|smooth|with|advance|show)\b')
XY = re.compile(rf'\(\s*({NUMBER})\s*,\s*({NUMBER})\s*\)')
SAMPLED_CELL = re.compile(rf'\(\s*([+-]?\d{{1,5}})\s*,\s*([+-]?\d{{1,5}})\s*,\s*({NUMBER})\s*\)')
ACTIVITY_SAMPLE = re.compile(rf'\(\s*({NUMBER}|missing|null)\s*,\s*({NUMBER})\s*\)', re.I)


def tuples(request, pattern):
    matches = pattern.findall(request)
    if not matches or len(matches) != request.count('(') or len(matches) != request.count(')'):
        raise ValueError('Supply each input as a complete parenthesized tuple.')
    return matches


def proximity_inputs(request):
    limits = re.findall(r'\b(?:threshold\s*(?:of\s*)?|within\s+)(\d+(?:\.\d+)?)\s*(?:units?\b)?', request, re.I)
    if any(float(limit) != 80 for limit in limits):
        raise ValueError('The original proximity calculation uses a strict distance below 80 units.')
    return {'points': [[float(x), float(y)] for x, y in tuples(request, XY)]}


def hit_inputs(request):
    point = re.search(r'\b(?:hit )?point\s*[:=]?\s*' + POINT, request, re.I)
    origins = re.search(r'\bnode origins\b', request, re.I)
    if not point or not origins:
        raise ValueError('Supply the hit point and the map node origins in selection order.')
    remainder = request[:point.start()] + request[point.end():]
    nodes = [[int(x), int(y)] for x, y in tuples(remainder, re.compile(POINT))]
    return {'nodes': nodes, 'point': [int(point[1]), int(point[2])]}


def pulse_inputs(request):
    steps = re.search(r'\b(\d{1,3}|zero)\s+pulses?\b', request, re.I)
    if not steps:
        raise ValueError('Supply the number of display pulses.')
    label = r'\bstarts at\b' if re.search(r'\bstarts at\b', request, re.I) else r'\bstrength\b'
    strength = read_number(request, label)
    return {'strength': strength, 'pulses': 0 if steps[1].lower() == 'zero' else int(steps[1])}


def labelled_int(request, label, unit=''):
    match = re.search(rf'\b(?:{label})\s*[:=]?\s*([+-]?\d{{1,15}})(?!\w|[.,]\d){unit}', request, re.I)
    if not match:
        raise ValueError('Supply all required counters with the stated units.')
    return int(match[1])


def process_count(request):
    match = re.search(r'\b(?:active processes|process count)\s*[:=]?\s*([+-]?\d{1,8})\b|'
                      r'\b([+-]?\d{1,8})\s+(?:active\s+)?process(?:es)?\b', request, re.I)
    if not match:
        raise ValueError('Supply the process count.')
    return int(match[1] or match[2])


def heap_mib(request):
    return labelled_int(request, r'heap(?:\s+is)?', r'\s+MiB\b')


def frame_inputs(request):
    return {'time_ms': labelled_int(request, r'timestamp|epoch', r'\s+(?:ms|milliseconds)\b'),
            'active_java_instances': process_count(request),
            'thread_depth': labelled_int(request, r'thread depth'),
            'heap_allocated_mb': heap_mib(request)}


def sampled_cells(request, integer=False):
    cells = tuples(request, SAMPLED_CELL)
    if integer and any('.' in sample for _, _, sample in cells):
        raise ValueError('Carrier samples must be integers.')
    return [[int(row), int(col), int(sample) if integer else float(sample)] for row, col, sample in cells]


def amplitude_inputs(request):
    return {'heap_mib': heap_mib(request), 'cells': sampled_cells(request)}


def carrier_inputs(request):
    return {'processes': process_count(request), 'cells': sampled_cells(request, integer=True)}


def filter_inputs(request):
    samples = [{'cpu': None if cpu.lower() in ('missing', 'null') else float(cpu), 'variation': float(variation)}
               for cpu, variation in tuples(request, ACTIVITY_SAMPLE)]
    return {'initial': read_number(request, r'\binitial(?:\s+activity)?\b'),
            'influence': read_number(request, r'\binfluence\b'), 'samples': samples}


def packet_inputs(request):
    return {key: read_number(request, r'\b' + label + r'\b', integer=key == 'width')
            for key, label in [('x', 'x'), ('y', 'y'), ('speed', 'speed'), ('phase', 'phase'),
                               ('width', 'width'), ('reset_sample', 'reset sample')]}


def identify_signals(request):
    instruction = re.split(r'[\n{<"]', request, maxsplit=1)[0].strip().lower()
    if not ACTION.match(instruction):
        return None
    if 'proximity' in instruction and '(' in instruction:
        return 'desktop-java-58-0', proximity_inputs
    if ('map hit test' in instruction or 'map node origins' in instruction and 'hit point' in instruction):
        return 'desktop-java-21-0', hit_inputs
    if 'floor strength' in instruction and 'pulse' in instruction and re.search(r'\bsimulat', instruction):
        return 'desktop-java-18-0', pulse_inputs
    if 'telemetry frame' in instruction and re.match(r'^(?:format|serialize|show)\b', instruction):
        return 'beacon-runbackbone', frame_inputs
    if 'display amplitudes' in instruction and 'cells' in instruction:
        return 'beacon-rungen', amplitude_inputs
    if 'carrier display bits' in instruction and 'cells' in instruction:
        return 'beacon-rununmod', carrier_inputs
    if 'smooth the activity signal' in instruction:
        return 'allprev', filter_inputs
    if 'simulated display packet' in instruction and re.search(r'\b(?:advance|next position)\b', instruction):
        return 'desktop-java-48-0', packet_inputs
    return None


def render_signals(route, output):
    if route == 'desktop-java-58-0':
        return 'Linked point indices: ' + (', '.join(f'{x}-{y}' for x, y in output['edges']) or 'none') + '.'
    if route == 'desktop-java-21-0':
        selected = output['selected_index']
        return f"Hits: {output['hits']}. Selected: {selected if selected is not None else 'none'}."
    if route == 'desktop-java-18-0':
        series = ', '.join(f'{value:g}' for value in output['trajectory']) or 'no pulses'
        return f"Display strength: {output['simulated_strength']:g}. After each pulse: {series}."
    if route == 'beacon-runbackbone':
        frame = output['frame']
        return (f"{frame['timestamp']} — processes: {frame['active_java_instances']}, "
                f"thread depth: {frame['thread_depth']}, heap: {frame['heap_allocated_mb']} MiB.")
    if route == 'beacon-rungen':
        return 'Display amplitudes: ' + ', '.join(f'{value:.8g}' for value in output['amplitudes']) + '.'
    if route == 'beacon-rununmod':
        return 'Carrier display bits: ' + ', '.join(map(str, output['bits'])) + '.'
    if route == 'allprev':
        series = ', '.join(f'{value:.8g}' for value in output['trajectory'])
        return f"Smoothed activity: {series}. Missing CPU samples: {output['missing_cpu_count']}."
    if route == 'desktop-java-48-0':
        motion = 'wrapped' if output['wrapped'] else 'did not wrap'
        return f"Next position: ({output['x']:.8g}, {output['y']:.8g}). Speed: {output['speed']:.8g}. The packet {motion}."
    return None
