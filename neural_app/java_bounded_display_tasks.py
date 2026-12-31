"""Bounded calculations extracted from the original Java displays."""
import math

from .java_display_tasks import coordinate_pair
from .java_internal_tasks import bounded
from .website_java import java_class


def edge_midpoints(data):
    edges = data.get('edges')
    if (set(data) != {'edges'} or not isinstance(edges, list) or not 1 <= len(edges) <= 32
            or any(not isinstance(edge, list) or len(edge) != 2
                   or not all(coordinate_pair(point) for point in edge) for edge in edges)):
        raise ValueError('Supply 1–32 edges with two bounded integer XY endpoints each')
    owner = java_class('family_import_12', 'ConflictGraphApp')
    coordinates = [[int(owner.edgeMidpoint(a, b)) for a, b in zip(*edge)] for edge in edges]
    expected = [[math.trunc((a + b) / 2) for a, b in zip(*edge)] for edge in edges]
    return {'midpoints': coordinates, 'edge_count': len(edges)}, {'midpoint_coordinates': coordinates == expected}


def orbit_conversion(data):
    magnitudes = data.get('magnitudes')
    if (set(data) != {'magnitudes'} or not isinstance(magnitudes, list)
            or not 1 <= len(magnitudes) <= 32 or not all(bounded(v, 0, 1e6) for v in magnitudes)):
        raise ValueError('Supply 1–32 simulated magnitudes in [0, 1000000]')
    owner = java_class('family_import_51', 'MicrocosmicOrbitDashboard')
    converted = [float(owner.simulatedConversion(float(v))) for v in magnitudes]
    return {'converted': converted, 'simulated_total': sum(converted)}, {
        'quarter_rate': all(a == b / 4 for a, b in zip(converted, magnitudes))}


def sandcastle_integrity(data):
    ticks = data.get('ticks')
    if (set(data) != {'ticks'} or not isinstance(ticks, list) or not 1 <= len(ticks) <= 32
            or not all(type(tick) is int and 0 <= tick <= 1000000 for tick in ticks)):
        raise ValueError('Supply 1–32 integer simulation ticks in [0, 1000000]')
    owner = java_class('family_import_62', 'SandcastleKarmicWorld')
    rows = [[int(owner.citadelIntegrity(tick)), int(owner.bastionIntegrity(tick))] for tick in ticks]
    expected = [[80 + int(math.sin(tick * .05) * 15), 65 + int(math.cos(tick * .04) * 20)]
                for tick in ticks]
    return {'integrity': rows, 'tick_count': len(ticks)}, {'simulation_curves': rows == expected}


BOUNDED_DISPLAY_TASKS = {
    'desktop-java-12-0': edge_midpoints,
    'desktop-java-51-0': orbit_conversion,
    'desktop-java-62-0': sandcastle_integrity,
}
