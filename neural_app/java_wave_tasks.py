"""Deterministic display calculations from original Java sections."""
import math
import re
import struct

from .java_internal_tasks import bounded
from .website_java import java_class


def rotate_rows(data):
    rows, steps = data.get('rows'), data.get('steps')
    if (set(data) != {'rows', 'steps'} or type(steps) is not int or abs(steps) > 10**6
            or not isinstance(rows, list) or not 1 <= len(rows) <= 32
            or any(not isinstance(row, str) or not re.fullmatch('[01]{1,256}', row) for row in rows)):
        raise ValueError('Supply a bounded integer shift and 1–32 nonempty binary rows')
    engine = java_class('family_import_6', 'AwtFrameworkVisualizer')
    result = [str(engine.rotateRow(row, steps)) for row in rows]
    expected = [row[steps % len(row):] + row[:steps % len(row)] for row in rows]
    return {'rows': result, 'row_count': len(rows)}, {'cyclic_rotation': result == expected}


def sample_nodes(data):
    tick, indices = data.get('tick'), data.get('indices')
    if (set(data) != {'tick', 'indices'} or type(tick) is not int or not 0 <= tick <= 10**6
            or not isinstance(indices, list) or not 1 <= len(indices) <= 32
            or not all(type(i) is int and 0 <= i < 12 for i in indices)):
        raise ValueError('Supply a bounded integer tick and 1–32 node indices in [0,11]')
    engine = java_class('family_import_35', 'GodMindInteractiveVisualizer')
    values = [float(engine.sampleNode(tick, i)) for i in indices]
    expected = [struct.unpack('f', struct.pack('f', math.sin(tick * .1 + i)))[0] for i in indices]
    return {'samples': values, 'sample_count': len(values)}, {'waveform': values == expected}


def sample_meters(data):
    phases = data.get('phases')
    if (set(data) != {'phases'} or not isinstance(phases, list) or not 1 <= len(phases) <= 32
            or not all(bounded(value, -10000, 10000) for value in phases)):
        raise ValueError('Supply 1–32 finite phases in [-10000,10000]')
    engine = java_class('family_import_83', 'GodSelfInteractEngine')
    rows = [{
        'karma': float(engine.karmaMeter(float(phase))),
        'mercy': float(engine.mercyMeter(float(phase))),
        'benevolence': float(engine.benevolenceMeter(float(phase))),
    } for phase in phases]
    checks = all(
        math.isclose(row['karma'], .33 + .05 * math.sin(phase), abs_tol=1e-12)
        and math.isclose(row['mercy'], .88 + .03 * math.cos(phase), abs_tol=1e-12)
        and math.isclose(row['benevolence'], .95 + .04 * math.sin(phase * .5), abs_tol=1e-12)
        for row, phase in zip(rows, phases))
    return {'simulated_meters': rows, 'phase_count': len(rows)}, {'display_curves': checks}


WAVE_TASKS = {
    'desktop-java-6-0': rotate_rows,
    'desktop-java-35-0': sample_nodes,
    'desktop-java-83-0': sample_meters,
}
