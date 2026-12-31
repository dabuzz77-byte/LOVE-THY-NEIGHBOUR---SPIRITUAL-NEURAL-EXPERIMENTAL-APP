"""Plain-language requests for numerical planning and counter analysis."""
from decimal import Decimal
import re

from .native_engine_routing_catalogue import center_input, read_number
from .native_engine_routing_extended import NUMBER, numeric_operands
from .native_engine_routing_signals import tuples

ACTION = re.compile(r'^(?:plan|which|project|with|compare|for|complement|invert|flip|calculate|sample|at|from|find|what|estimate)\b')
XYZ = re.compile(rf'\(\s*({NUMBER})\s*,\s*({NUMBER})\s*,\s*({NUMBER})\s*\)')
XY_INDEX = re.compile(r'\(\s*(\d{1,5})\s*,\s*(\d{1,5})\s*\)')
COUNTER = re.compile(r'([A-Za-z][\w.-]{0,79})\s+received\s+(\d{1,16})\s+sent\s+(\d{1,16})', re.ASCII)


def allocation_inputs(request):
    return {'capacity': read_number(request, r'\bcapacity\b', integer=True),
            'requests': numeric_operands(request, r'\brequests?(?:\s+in order)?\b(?=\s*[:=]?\s*[+-]?\d)', integer=True)}


def projection_inputs(request):
    if re.search(r'\bdegrees?\b', request, re.I) or len(re.findall(r'\bradians?\b', request, re.I)) < 1:
        raise ValueError('Supply X and Y rotation angles in radians.')
    # The center has two coordinates and must stay separate from XYZ points.
    points = re.sub(r'\b(?:(?:screen )?cent(?:er|re)|centered at|centred at)\s*[:=]?\s*\([^()]*\)', '', request, flags=re.I)
    return {'points': [[float(x), float(y), float(z)] for x, y, z in tuples(points, XYZ)],
            'rx': read_number(request, r'\bx rotation\b'), 'ry': read_number(request, r'\by rotation\b'),
            'center': center_input(request)}


def parity_inputs(request):
    operands = {}
    for label in ('chaos', 'order'):
        match = re.search(rf'\b{label} register\s*[:=]?\s*(0b[01]{{1,14}}|\d{{1,5}})\b', request, re.I)
        if not match:
            raise ValueError('Supply both register values as decimal integers or 0b-prefixed binary.')
        value = match[1].lower()
        operands[label] = int(value[2:], 2) if value.startswith('0b') else int(value)
    # Prefer the clause giving explicit cycle values over a preceding mention of parity cycles.
    cycle_clause = re.search(r'\bcycles?\s*[:=]?\s*(?=\d)', request, re.I)
    if not cycle_clause:
        raise ValueError('Supply the cycle indices explicitly.')
    return {**operands, 'cycles': numeric_operands(request[cycle_clause.start():], r'\bcycles?\b', integer=True)}


def inversion_inputs(request):
    match = re.search(r'\bbinary cells?\s+(?:in\s+)?([01]{1,64})\b', request, re.I)
    if not match:
        raise ValueError('Supply 1–64 binary cells as one string of 0s and 1s.')
    return {'bits': match[1]}


def resonance_inputs(request):
    if not re.search(r'\bradians?\b', request, re.I) or re.search(r'\bdegrees?\b', request, re.I):
        raise ValueError('Specify the lattice phase in radians.')
    return {'phase': read_number(request, r'\bphase\b'),
            'cells': [[int(row), int(col)] for row, col in tuples(request, XY_INDEX)]}


def waveform_inputs(request):
    kind = re.findall(r'\b(sine|square|triangle) wave\b', request, re.I)
    frequency = re.search(rf'\b({NUMBER})\s*Hz\b', request, re.I)
    times = re.search(rf'\btimes?\s*[:=]?\s*{NUMBER}(?:(?:\s*,\s*(?:and\s+)?|\s+and\s+){NUMBER})*\s+seconds?\b',
                      request, re.I)
    if len(kind) != 1 or not frequency or not times:
        raise ValueError('Supply one waveform, a frequency in Hz, an amplitude, and sample times in seconds.')
    return {'waveform': kind[0].lower(), 'frequency': float(frequency[1]),
            'amplitude': read_number(request, r'\bamplitude(?:\s+is)?\b'),
            'times': numeric_operands(times[0], r'\btimes?\b')}


def cpu_inputs(request):
    counters = {}
    for name, label in (
        ('before_cpu_ns', 'before cpu'), ('before_time_ns', 'before time'),
        ('cpu_ns', 'current cpu'), ('time_ns', 'current time'),
    ):
        value = re.search(rf'\b{label}\s*[:=]?\s*(\d{{1,16}})\s+(?:ns|nanoseconds?)\b', request, re.I)
        if not value:
            raise ValueError('Supply before and current CPU and time counters, all in nanoseconds.')
        counters[name] = int(value[1])
    cores = re.search(r'\b(\d{1,3})\s+cores?\b', request, re.I)
    if not cores:
        raise ValueError('Supply the number of cores.')
    return {**counters, 'cores': int(cores[1])}


def network_inputs(request):
    elapsed = re.search(rf'\b(?:over|elapsed(?: time)?)\s*[:=]?\s*({NUMBER})\s+(milliseconds?|ms|seconds?|s)\b',
                        request, re.I)
    snapshots = re.search(r'\bbefore\s*:\s*(.*?)\s*\bafter\s*:\s*(.*)\Z', request, re.I | re.S)
    if not elapsed or not snapshots:
        raise ValueError('Supply the elapsed time and separate Before: and After: counter snapshots.')
    duration = Decimal(elapsed[1]) * (1000 if elapsed[2].lower().startswith('s') else 1)
    if duration != duration.to_integral_value() or not 1 <= duration <= 86400000:
        raise ValueError('The elapsed interval must be a whole number of milliseconds from 1 to 86400000.')
    result = {'elapsed_ms': int(duration)}
    for key, block in zip(('previous', 'current'), snapshots.groups()):
        rows = [COUNTER.fullmatch(row.strip().rstrip('.')) for row in re.split(r'[;\n]', block) if row.strip()]
        if not rows or not all(rows):
            raise ValueError('Use adapter received N sent N for each row, separated by semicolons.')
        result[key] = [{'id': row[1], 'name': row[1], 'received': int(row[2]), 'sent': int(row[3])} for row in rows]
    return result


def identify_calculation(request):
    text = re.split(r'[\n{<"]', request, maxsplit=1)[0].strip().lower()
    if not ACTION.match(text):
        return None
    if ('core allocations' in text or 'reserved-core rule' in text) and 'capacity' in text:
        return 'beacon-run', allocation_inputs
    if 'orthographic' in text and 'xyz points' in text:
        return 'desktop-java-41-0', projection_inputs
    if 'parity' in text and all(term in text for term in ('cycles', 'chaos register', 'order register')):
        return 'desktop-java-37-0', parity_inputs
    if (re.search(r'\bbinary cells?\b', text) and 'every' in text and re.search(r'\b(?:complement|invert|flip)\b', text)):
        return 'desktop-java-57-0', inversion_inputs
    if 'lattice' in text and 'resonance amplitudes' in text:
        return 'beacon-run7.8resonance', resonance_inputs
    if re.search(r'\b(?:sine|square|triangle) wave\b', text) and re.search(r'\bsampl', text):
        return 'quantum-browser', waveform_inputs
    if re.search(r'\bcpu (?:percent|utilization)\b', text) and 'before cpu' in text:
        return 'quantum-mind', cpu_inputs
    if 'network byte rates' in text and 'counter snapshots' in text:
        return 'manifold', network_inputs
    return None


def render_calculation(route, output, operands):
    if route == 'beacon-run':
        decisions = ', '.join(f"{row['requested']} {'accepted' if row['accepted'] else 'rejected'}"
                              for row in output['requests'])
        return f"Reserved: {output['reserved_cores']} cores. Requests: {decisions}. Used: {output['used_cores']}."
    if route == 'desktop-java-41-0':
        return 'Screen points: ' + ', '.join(f'({x}, {y})' for x, y in output['points']) + '.'
    if route == 'desktop-java-37-0':
        return ', '.join(f"{cycle}: {'match' if same else 'different'}"
                         for cycle, same in zip(operands['cycles'], output['matches'])) + '.'
    if route == 'desktop-java-57-0':
        return f"Complemented cells: {output['bits']}."
    if route in ('beacon-run7.8resonance', 'quantum-browser'):
        field = 'amplitudes' if route == 'beacon-run7.8resonance' else 'samples'
        return f"{field.capitalize()}: " + ', '.join(f'{value:.6g}' for value in output[field]) + '.'
    if route == 'quantum-mind':
        return f"CPU utilization: {output['cpu_percent']:.8g}%." if output['available'] else 'CPU utilization unavailable. The CPU counter decreased.'
    if route == 'manifold':
        return '\n'.join(
            f"{row['name']}: {row['receive_rate']:.8g} B/s received, {row['send_rate']:.8g} B/s sent"
            if row['available'] else f"{row['name']}: rate unavailable"
            for row in output['adapters'])
    return None
