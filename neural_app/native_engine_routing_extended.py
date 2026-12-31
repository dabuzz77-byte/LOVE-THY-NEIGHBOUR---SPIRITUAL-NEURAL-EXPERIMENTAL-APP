"""Plain-language routes for bounded display and passage calculations."""
import json
import re

NUMBER = r'[+-]?(?:\d{1,9}(?:\.\d{1,16})?|\.\d{1,16})'
NUMBER_LIST = re.compile(rf'({NUMBER}(?:(?:\s*,\s*(?:and\s+)?|\s+and\s+){NUMBER})*)(?!\w|\.\d)', re.I)
VERB = re.compile(r'^(?:calculate|compute|convert|apply|find|show|give me|what (?:is|are)|generate|build|lay out|place|map|count|tally|list|extract|report)\b', re.I)


def numeric_operands(request, label, integer=False):
    match = re.search(label + r'\s*[:=]?\s*', request, re.I)
    found = NUMBER_LIST.match(request, match.end()) if match else None
    if not found:
        raise ValueError('Supply the requested numbers explicitly, separated by commas or "and".')
    # Reject a malformed continuation instead of silently dropping it.
    remainder = request[found.end():].lstrip()
    if remainder.startswith(',') or re.match(r'and\b', remainder, re.I):
        raise ValueError('Every item in the input list must be a number.')
    tokens = re.findall(NUMBER, found[1])
    if integer and any('.' in item for item in tokens):
        raise ValueError('This calculation requires whole numbers.')
    return [int(item) if integer else float(item) for item in tokens]


def register_fields_inputs(request):
    start = request.find('{')
    if start < 0:
        raise ValueError('Supply a JSON object containing the register fields.')
    def unique_object(items):
        fields = dict(items)
        if len(fields) != len(items):
            raise ValueError('Register JSON keys must be unique.')
        return fields
    try:
        fields = json.loads(request[start:].removesuffix('```').strip(), object_pairs_hook=unique_object)
    except (json.JSONDecodeError, RecursionError) as error:
        raise ValueError('Supply one valid JSON object containing the register fields.') from error
    return {'register_fields': fields}


def note_inputs(request):
    separator = request.find(':')
    body = request[separator + 1:] if separator != -1 else request.partition('\n')[2]
    notes = [re.sub(r'^\s*(?:[-*]\s+|\d+\.\s+)', '', line).strip()
             for line in body.splitlines() if line.strip()]
    if not 1 <= len(notes) <= 12 or any(len(note) > 1000 for note in notes):
        raise ValueError('Supply 1–12 notes, one per line after a colon, with at most 1,000 characters per note.')
    return {'passages': [{'id': f'note-{i}', 'title': f'Note {i}', 'author': 'User-supplied',
                          'reference': f'Input line {i}', 'source': 'Current request',
                          'kind': 'user-note', 'text': note} for i, note in enumerate(notes, 1)]}


def board_inputs(request):
    dimensions = re.search(r'(?<!\w)(\d{1,3})\s*(?:by|x|×)\s*(\d{1,3})\b', request, re.I)
    if not dimensions:
        dimensions = re.search(r'\b(\d{1,3})\s+rows?\s+(?:and\s+)?(\d{1,3})\s+columns?\b', request, re.I)
    phase = re.search(r'\bphase\s*[:=]?\s*([+-]?\d{1,3})\b', request, re.I)
    if not dimensions or not phase:
        raise ValueError('Supply row and column counts and phase 0 or 1.')
    return {'rows': int(dimensions[1]), 'columns': int(dimensions[2]), 'phase': int(phase[1])}


def forest_inputs(request):
    count = re.search(r'\b(\d{1,3})\s+(?:forest\s+)?shapes?\b', request, re.I)
    width = re.search(r'\b(?:canvas\s+)?width\s*[:=]?\s*(\d{1,5})\s+pixels?\b|\b(\d{1,5})\s+pixels?\s+wide\b',
                      request, re.I)
    if not count or not width:
        raise ValueError('Supply the number of forest shapes and the canvas width in pixels.')
    return {'count': int(count[1]), 'width': int(width[1] or width[2])}


def ticks_inputs(request):
    return {'ticks': numeric_operands(request, r'\bticks?\b', integer=True)}


def magnitudes_inputs(request):
    return {'magnitudes': numeric_operands(request, r'\bmagnitudes?\b')}


def marker_inputs(request):
    return {'depths': numeric_operands(request, r'\bdepths?\b(?=\s*[:=]?\s*[+\-.\d])')}


def scale_inputs(request):
    if not re.search(r'\bradians?\b', request, re.I):
        raise ValueError('Specify angles and confirm that they are in radians.')
    return {'angles': numeric_operands(request, r'\bangles?\b')}


def identify_extended(request):
    instruction = re.split(r'[:\n{<]', request, maxsplit=1)[0].lower()
    if not VERB.match(instruction):
        return None
    if (re.match(r'^(?:list|extract|show|report)\b', instruction)
            and re.search(r'\bexplicit binary (?:flags|fields)\b', instruction)
            and 'json' in instruction and 'register' in instruction):
        return 'flux', register_fields_inputs
    if (re.search(r'\bthemes\b', instruction) and re.search(r'\b(?:notes?|passages?)\b', instruction)):
        if instruction.startswith(('count ', 'tally ')):
            return 'backbone-worker', note_inputs
        if instruction.startswith(('map ', 'show ')):
            return 'backbone', note_inputs
    if 'sandcastle integrity' in instruction:
        return 'desktop-java-62-0', ticks_inputs
    if ('simulated' in instruction and re.search(r'\bmagnitudes?\b', instruction)
            and re.search(r'\bquarter[- ]rate\b', instruction)):
        return 'desktop-java-51-0', magnitudes_inputs
    if 'checkerboard' in instruction:
        return 'desktop-java-78-0', board_inputs
    if re.search(r'\bforest shapes?\b', instruction) and 'canvas' in instruction:
        return 'desktop-java-69-0', forest_inputs
    if (re.search(r'\bmarkers?\b', instruction) and re.search(r'\bdepths?\b', instruction)
            and re.search(r'\b(?:styles?|colou?rs?|sizes?)\b', instruction)):
        return 'desktop-java-28-0', marker_inputs
    if re.search(r'\b(?:elastic frame|strata) scale\b', instruction):
        return 'desktop-java-16-0', scale_inputs
    return None


def render_extended(route, output, operands):
    if route == 'flux' and output.get('operation') == 'explicit-register-fields':
        fields = output['REGISTRY_DUMP']
        return '\n'.join(f'{name} = {int(value)}' for name, value in fields.items()) or 'No explicit binary fields found.'
    if route == 'backbone-worker':
        counts = ', '.join(f"{key}: {value['passage_count']}" for key, value in sorted(output['themes'].items()))
        return f"Keyword matches across {output['passage_count']} notes: " + (counts or 'none') + '.'
    if route == 'backbone':
        matches = {node['id']: [] for node in output['nodes'] if node['type'] == 'passage'}
        for edge in output['edges']:
            matches[edge['from']].append(edge['to'].removeprefix('theme:'))
        return '\n'.join(f"Note {i}: " + (', '.join(sorted(matches[f'text:note-{i}'])) or 'no keyword match')
                         for i in range(1, output['total_passages'] + 1))
    if route == 'desktop-java-62-0':
        return 'Citadel / bastion integrity by tick:\n' + '\n'.join(
            f'{tick}: {a}% / {b}%' for tick, (a, b) in zip(operands['ticks'], output['integrity']))
    if route == 'desktop-java-51-0':
        values = ', '.join(f'{value:g}' for value in output['converted'])
        return f"Converted: {values}. Total: {output['simulated_total']:g}."
    if route == 'desktop-java-78-0':
        return '\n'.join(''.join(map(str, row)) for row in output['cells'])
    if route == 'desktop-java-69-0':
        return 'Shape x positions: ' + ', '.join(map(str, output['x_positions'])) + ' pixels.'
    if route == 'desktop-java-28-0':
        return '\n'.join(f"{depth:g}: {marker['color']}, {marker['diameter']} px"
                         for depth, marker in zip(operands['depths'], output['markers']))
    if route == 'desktop-java-16-0':
        return 'Frame scales: ' + ', '.join(f'{scale:.6f}' for scale in output['scales']) + '.'
    return None
