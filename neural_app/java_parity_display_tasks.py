"""Original Java parity display geometry with bounded inputs."""
import math

from .java_internal_tasks import bounded
from .website_java import java_class


def layer_ring(data):
    layer, radius = data.get('layer'), data.get('radius')
    if (set(data) != {'layer', 'radius'} or type(layer) is not int or abs(layer) > 100
            or type(radius) is not int or not 1 <= radius <= 1000):
        raise ValueError('Supply an integer layer in [-100,100] and radius in [1,1000]')
    engine = java_class('family_import_49', 'MasterGridParityEngine')
    points = [[float(coordinate) for coordinate in point] for point in engine.layerRing(layer, radius)]
    nodes = 8 if layer % 2 == 0 else 12
    # The original angle loop can include the closing vertex due to rounding.
    matches = nodes <= len(points) <= nodes + 1 and all(
        math.isclose(x, radius * math.cos(i * math.tau / nodes), abs_tol=1e-9)
        and math.isclose(y, radius * math.sin(i * math.tau / nodes), abs_tol=1e-9)
        and z == layer * 35
        for i, (x, y, z) in enumerate(points))
    return {'points': points, 'point_count': len(points)}, {'ring_geometry': matches}


def waveform(data):
    xs, time, height = data.get('xs'), data.get('time'), data.get('height')
    if (set(data) != {'xs', 'time', 'height'} or not isinstance(xs, list) or not 1 <= len(xs) <= 64
            or not all(type(x) is int and 0 <= x <= 10000 for x in xs)
            or not bounded(time, 0, 10000) or type(height) is not int or not 1 <= height <= 10000):
        raise ValueError('Supply 1–64 bounded x coordinates, time in [0,10000], and an integer height')
    engine = java_class('family_import_56', 'ParityStateApp')
    rows = [int(engine.waveY(x, float(time), height)) for x in xs]
    expected = [int(height // 2 + 25 * math.sin(x * .05 - time * 7.83 * 2)) for x in xs]
    return {'y_coordinates': rows, 'sample_count': len(rows)}, {'waveform_coordinates': rows == expected}


PARITY_DISPLAY_TASKS = {
    'desktop-java-49-0': layer_ring,
    'desktop-java-56-0': waveform,
}
