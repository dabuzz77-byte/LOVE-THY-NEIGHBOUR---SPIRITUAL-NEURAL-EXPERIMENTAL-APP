"""Original Java visualizer layout calculations."""
import math

from .java_display_tasks import coordinate_pair
from .java_internal_tasks import bounded
from .website_java import java_class


def ship_pillars(data):
    if set(data) != {'center', 'radius', 'count', 'tick'}:
        raise ValueError('Supply center, radius, count, and tick')
    center, radius, count, tick = (data[key] for key in ('center', 'radius', 'count', 'tick'))
    if (not coordinate_pair(center) or type(radius) is not int or not 0 <= radius <= 1000
            or type(count) is not int or not 1 <= count <= 32
            or type(tick) is not int or not 0 <= tick <= 100000):
        raise ValueError('Use a bounded integer center, radius, pillar count, and tick')
    engine = java_class('family_import_34', 'GodMindShipVisualizer')
    cx, cy = center
    points = [engine.pillarPosition(cx, cy, radius, count, index, tick) for index in range(count)]
    coordinates = [[int(point.x), int(point.y)] for point in points]
    angles = [index * 2 * math.pi / count + tick * .015 for index in range(count)]
    expected = [[cx + int(radius * math.cos(angle)), cy + int(radius * math.sin(angle))]
                for angle in angles]
    return {'pillars': coordinates, 'pillar_count': count}, {'pillar_layout': coordinates == expected}


def bridge_envelope(data):
    intensity = data.get('intensity')
    if set(data) != {'intensity'} or not bounded(intensity, .8, 1.2):
        raise ValueError('Supply a visual intensity in [0.8,1.2]')
    engine = java_class('family_import_44', 'KernelBridgeVisualizer')
    alpha, offset, width = map(int, engine.fluxEnvelope(float(intensity)))
    return {'alpha': alpha, 'horizontal_offset': offset, 'width': width}, {
        'ellipse_and_alpha': [alpha, offset, width] == [int(factor * intensity) for factor in (150, 110, 220)]}


VISUAL_LAYOUT_TASKS = {
    'desktop-java-34-0': ship_pillars,
    'desktop-java-44-0': bridge_envelope,
}
