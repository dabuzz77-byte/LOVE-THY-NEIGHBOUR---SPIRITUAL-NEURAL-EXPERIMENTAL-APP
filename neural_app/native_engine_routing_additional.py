"""Plain-language inputs and answers for additional local catalogue operations."""
import re

from .native_engine_routing_catalogue import POINT, read_number
from .native_engine_routing_extended import NUMBER, numeric_operands

ACTION = re.compile(r'^(?:flip|invert|for|with|evaluate|simulate|what|where|convert|calculate|classify|given|compute|how|find|at|show|give me|run)\b')


def full_register_inputs(request):
    ordinal = re.search(r'\b(?:eleventh|11th) bit\b', request, re.I)
    explicit = re.search(r'\bzero[- ]based (?:bit )?index\s*([0-9]+)\b', request, re.I)
    other_index = re.search(r'\bindex\s*(\d+)\b', request, re.I)
    if (not ordinal and not explicit) or (explicit and explicit[1] != '10') or (
            other_index and other_index[1] != '10'):
        raise ValueError('Confirm the eleventh bit, which is zero-based index 10.')
    operands = {'return_registers': True}
    for label in ('ice', 'fire'):
        values = re.findall(rf'\b{label}(?:\s+(?:rail|register))?\s*[:=]?\s*([01]{{14}})\b', request, re.I)
        if len(values) != 1:
            raise ValueError('Supply one 14-bit value each for the Ice and Fire registers.')
        operands[label] = [int(bit) for bit in values[0]]
    return operands


def dual_rail_inputs(request):
    marker = re.search(r'\bpayload\s*:', request, re.I)
    if not marker or not request[marker.end():].strip():
        raise ValueError('Supply the literal text after Payload: and give both eight-bit rails before it.')
    operands = {'payload': request[marker.end():].strip()}
    for label in ('a', 'b'):
        values = re.findall(rf'\brail\s+{label}\s*[:=]?\s*([01]{{8}})\b', request[:marker.start()], re.I)
        if len(values) != 1:
            raise ValueError('Supply exactly one eight-bit value each for Rail A and Rail B.')
        operands['rail_' + label] = [int(bit) for bit in values[0]]
    return operands


def provision_inputs(request):
    count = re.search(r'\b(\d{1,3})\s+steps?\b', request, re.I)
    if not count:
        raise ValueError('Supply the simulation step count.')
    payload = {'steps': int(count[1]), 'seed': read_number(request, r'\bseed\b', integer=True)}
    labels = {
        'eco_floor_security': 'floor security',
        'comfort_distribution_rate': 'comfort',
        'monetization_atrophy_index': 'atrophy',
        'automation_progress': 'automation',
        'thermodynamic_parity_coefficient': 'parity coefficient',
    }
    for key, label in labels.items():
        payload[key] = read_number(request, rf'\b{label}\b(?:\s+at)?')
    for switch in ('valve', 'gate'):
        match = re.search(rf'\b{switch}\s*[:=]?\s*(open|closed|shut|off|on)\b', request, re.I)
        if not match:
            raise ValueError('Specify whether the provision valve and automation gate are open or closed.')
        payload[switch] = match[1].lower() in ('open', 'on')
    return payload


def base_inputs(request):
    binary = re.search(r'\b(?:binary|base[- ]2)(?:\s+number)?\s*[:=]?\s*(\d+)\b', request, re.I)
    if not binary or set(binary[1]) - {'0', '1'} or len(binary[1]) > 512:
        raise ValueError('Supply 1–512 binary digits, using only 0 and 1.')
    return {'bits': binary[1]}


def grid_inputs(request):
    canvas = re.search(r'\b(\d{1,5})\s*(?:by|x)\s*(\d{1,5})\s+pixel\s+canvas\b', request, re.I)
    if not canvas:
        canvas = re.search(r'\b(\d{1,5})\s+pixels?\s+wide\s+and\s+(\d{1,5})\s+pixels?\s+high\b', request, re.I)
    rows = re.search(r'\b(\d{1,3})\s+rows?\b', request, re.I)
    columns = re.search(r'\b(\d{1,3})\s+columns?\b', request, re.I)
    cells = [[int(row), int(col)] for row, col in re.findall(POINT, request)]
    if not canvas or not rows or not columns or not cells:
        raise ValueError('Supply canvas width and height, row and column counts, and cells as (row, column).')
    return {'width': int(canvas[1]), 'height': int(canvas[2]), 'rows': int(rows[1]),
            'columns': int(columns[1]), 'cells': cells}


def telemetry_inputs(request):
    values = {}
    for key in ('cpu', 'memory'):
        match = re.search(rf'\b{key}\s+(?:at\s+)?({NUMBER})(?!\w|\.\d)\s*(%|percent\b)?', request, re.I)
        if not match:
            raise ValueError('Supply CPU and memory fractions or percentages.')
        values[key] = float(match[1]) / (100 if match[2] else 1)
    rate = re.search(rf'\b({NUMBER})\s+bytes\s*(?:per second|/s)\b', request, re.I)
    if not rate:
        raise ValueError('Supply traffic in bytes per second.')
    values['bytes_per_second'] = float(rate[1])
    return values


def drift_inputs(request):
    return {'initial': read_number(request, r'\binitial(?:\s+value\s+is)?\b'),
            'draws': numeric_operands(request, r'\b(?:samples|draws)(?:\s+are)?\b')}


def y_wave_inputs(request):
    positions = re.split(r'\s+at time\b', request, maxsplit=1, flags=re.I)[0] if (
        re.search(r'\bx positions\b.*\bat time\b', request, re.I)) else request
    return {'xs': numeric_operands(positions, r'\bx positions\b', integer=True),
            'time': read_number(request, r'\btime\b'),
            'height': read_number(request, r'\bcanvas height(?:\s+of)?\b', integer=True)}


def identify_additional(request):
    instruction = re.split(r'[:\n{<]', request, maxsplit=1)[0].strip().lower()
    if not ACTION.match(instruction):
        return None
    # Scan the instruction only. Rail payload text must never supply routing terms.
    if re.search(r'\b(?:two|both)\s+(?:eight|8)[- ]bit rails\b', instruction) and (
            'payload' in instruction or re.search(r'\bpayload\s*:', request, re.I)):
        return 'dualrail', dual_rail_inputs
    if (re.search(r'\b(?:flip|invert)\b', instruction) and re.search(r'\bbit\b', instruction)
            and re.search(r'\b(?:complete|full|updated) (?:registers|rails)\b', instruction)):
        return 'flux', full_register_inputs
    if 'provision metrics' in instruction and re.search(r'\b(?:simulate|step|steps)\b', instruction):
        return 'scarcity-simulation', provision_inputs
    if (re.search(r'\b(?:binary|base[- ]2)\b', instruction)
            and re.search(r'\b(?:ternary|base[- ]3)\b', instruction)
            and re.match(r'^(?:convert|what|show|give me)\b', instruction)):
        return 'beacon-runtranslator', base_inputs
    if re.search(r'\bgrid cells?\b', instruction) and 'canvas' in instruction:
        return 'desktop-java-15-0', grid_inputs
    if 'telemetry' in instruction and re.search(r'\b(?:classify|activity label)\b', instruction):
        return 'localbus', telemetry_inputs
    if 'topology utilization' in instruction:
        return 'desktop-java-30-0', drift_inputs
    if re.search(r'\bwaveform y (?:coordinates|values)\b', instruction):
        return 'desktop-java-56-0', y_wave_inputs
    return None


def render_additional(route, output):
    if route == 'flux' and 'updated_registers' in output:
        return '\n'.join(f'{name.title()}: {bits}' for name, bits in output['updated_registers'].items())
    if route == 'dualrail':
        bits = ''.join(map(str, output['grounded_output_stream']))
        branch = 'direct' if output['track_A_passed'] else 'alternate'
        return f'Output bits: {bits}. Branch: {branch} literal-rule result.'
    if route == 'scarcity-simulation':
        values = output['simulation']
        return (f"Simulated provision after {output['steps']} steps (seed {output['seed']}):\n"
                f"Floor security: {values['eco_floor_security']:.8g}\n"
                f"Comfort: {values['comfort_distribution_rate']:.8g}\n"
                f"Atrophy: {values['monetization_atrophy_index']:.8g}\n"
                f"Automation: {values['automation_progress']:.8g}\n"
                f"Parity coefficient: {values['thermodynamic_parity_coefficient']:.8g}")
    if route == 'beacon-runtranslator':
        return f"{output['bits']} in binary is {output['ternary']} in ternary."
    if route == 'desktop-java-15-0':
        points = ', '.join(f'({x}, {y})' for x, y in output['origins'])
        return f"Cell size: {output['width']} by {output['height']} px. Cell origins: {points}."
    if route == 'localbus':
        return f"Activity label: {output['activity']}. Normalized traffic: {output['network_input']:.8g}."
    if route == 'desktop-java-30-0':
        sequence = ', '.join(f'{value:.8g}' for value in output['trajectory'])
        return f"Utilization by step: {sequence}. Final utilization: {output['final_utilization']:.8g}."
    if route == 'desktop-java-56-0':
        return 'Waveform y coordinates: ' + ', '.join(map(str, output['y_coordinates'])) + '.'
    return None
