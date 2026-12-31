"""Deterministic topology and color calculations from original Java displays."""
import math

from .java_internal_tasks import bounded
from .website_java import java_class


def topology_drift(data):
    initial, draws = data.get('initial'), data.get('draws')
    if (set(data) != {'initial', 'draws'} or not bounded(initial, .05, 1)
            or not isinstance(draws, list) or not 1 <= len(draws) <= 32
            or not all(bounded(draw, 0, 1) for draw in draws)):
        raise ValueError('Supply initial utilization in [0.05,1] and 1–32 draws in [0,1]')
    engine = java_class('family_import_30', 'GodInterfaceMainApp')
    value = expected = float(initial)
    trajectory = []
    matches = True
    for draw in draws:
        value = float(engine.nextUtilization(value, float(draw)))
        expected = max(.05, min(1, expected + (draw - .49) * .18))
        trajectory.append(value)
        matches &= math.isclose(value, expected, abs_tol=1e-12)
    return {'trajectory': trajectory, 'final_utilization': value}, {'clamped_drift': matches}


def elemental_palette(data):
    tick, indices = data.get('tick'), data.get('indices')
    if (set(data) != {'tick', 'indices'} or type(tick) is not int or not 0 <= tick <= 10**6
            or not isinstance(indices, list) or not 1 <= len(indices) <= 32
            or not all(type(index) is int and 0 <= index < 7 for index in indices)):
        raise ValueError('Supply a bounded integer tick and 1–32 node indices in [0,6]')
    engine = java_class('family_import_20', 'ElementalRecursiveWorld')
    hues = [float(engine.nodeHue(tick, index)) for index in indices]
    expected = [(tick % 360 / 360 + index * .15) % 1 for index in indices]
    matches = all(0 <= actual < 1 and
                  min(abs(actual - reference), 1 - abs(actual - reference)) < 1e-6
                  for actual, reference in zip(hues, expected))
    return {'hues': hues, 'node_count': len(hues)}, {'cyclic_palette': matches}


TOPOLOGY_TASKS = {
    'desktop-java-20-0': elemental_palette,
    'desktop-java-30-0': topology_drift,
}
