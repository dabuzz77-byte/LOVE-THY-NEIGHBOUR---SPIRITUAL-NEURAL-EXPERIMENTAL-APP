"""Standalone tasks backed by spatial and display helpers from original Java sections."""
import math

from .java_internal_tasks import bounded, constructor, method, nested
from .website_java import java_class


def system_grid_projection(data):
    if set(data) != {'points', 'angle', 'center'}:
        raise ValueError('Supply points, angle and center')
    points, angle, center = (data[key] for key in ('points', 'angle', 'center'))
    if (not isinstance(points, list) or not 1 <= len(points) <= 32 or any(
            not isinstance(p, list) or len(p) != 3 or any(not bounded(v, -100, 100) for v in p) for p in points)
            or not bounded(angle, -100, 100) or not isinstance(center, list) or len(center) != 2
            or any(type(v) is not int or abs(v) > 10000 for v in center)):
        raise ValueError('Use 1–32 XYZ points in [-100,100], a bounded angle and an integer center')
    from jpype import JDouble, JInt
    panel = java_class('family_0', 'GridVisualPanel')
    projection = nested(panel, 'Projection')
    project = method(panel, 'project', JDouble, JDouble, JDouble, JDouble, JInt, JInt)
    get_x, get_y, get_alpha = (method(projection, name) for name in ('x', 'y', 'alpha'))
    output, expected = [], []
    c, s = math.cos(angle), math.sin(angle)
    for x, y, z in points:
        item = project.invoke(None, JDouble(x), JDouble(y), JDouble(z), JDouble(angle),
                              JInt(center[0]), JInt(center[1]))
        output.append([int(get_x.invoke(item)), int(get_y.invoke(item)), int(get_alpha.invoke(item))])
        factor = 350 / (350 + x * s + z * c)
        expected.append([center[0] + math.trunc((x * c - z * s) * factor),
                         center[1] + math.trunc(y * factor), math.trunc(max(15, min(255, 180 * factor)))])
    return {'projected': output, 'point_count': len(output), 'scope': 'Supplied geometry, no host scan'}, {
        'position_and_alpha_match_reference': output == expected}


def proximity_graph(data):
    if set(data) != {'points'}:
        raise ValueError('Supply points')
    points = data['points']
    if not isinstance(points, list) or not 1 <= len(points) <= 24 or any(
            not isinstance(p, list) or len(p) != 2 or any(not bounded(v, -10000, 10000) for v in p) for p in points):
        raise ValueError('Supply 1–24 bounded XY points')
    engine = java_class('family_import_58', 'QuantumMindConsole')
    pairs = [(i, j) for i in range(len(points)) for j in range(i + 1, len(points))]
    edges = [[i, j] for i, j in pairs if engine.linked(*points[i], *points[j])]
    reference = [[i, j] for i, j in pairs if
                 sum((a - b) ** 2 for a, b in zip(points[i], points[j])) < 80**2]
    return {'edges': edges, 'edge_count': len(edges), 'scope': 'Strict 80-unit display linkage'}, {
        'all_pairs_match_squared_distance_rule': edges == reference}


def financial_hit_test(data):
    if set(data) != {'nodes', 'point'}:
        raise ValueError('Supply ordered node origins and point')
    nodes, point = data['nodes'], data['point']
    if (not isinstance(nodes, list) or not 1 <= len(nodes) <= 24 or not isinstance(point, list)
            or any(not isinstance(p, list) or len(p) != 2 or
                   any(type(v) is not int or abs(v) > 10000 for v in p) for p in [*nodes, point])):
        raise ValueError('Supply 1–24 XY origins and one XY point, using bounded integers')
    from jpype import JInt, JString
    owner = java_class('family_import_21', 'FinancialSystemMap')
    cls = nested(owner, 'SystemNode')
    make = constructor(cls, JString, JInt, JInt, JString, JString)
    contains = method(cls, 'contains', JInt, JInt)
    hits = []
    for i, (x, y) in enumerate(nodes):
        node = make.newInstance(JString(str(i)), JInt(x), JInt(y), JString(''), JString(''))
        if contains.invoke(node, JInt(point[0]), JInt(point[1])):
            hits.append(i)
    reference = [i for i, (x, y) in enumerate(nodes)
                 if x <= point[0] <= x + 150 and y <= point[1] <= y + 60]
    return {'hits': hits, 'selected_index': hits[0] if hits else None, 'hit_count': len(hits),
            'scope': 'Original map hit test, no financial action'}, {
        'inclusive_bounds_and_order_match': hits == reference}


def floor_pulse(data):
    if set(data) != {'strength', 'pulses'}:
        raise ValueError('Supply strength and pulses')
    strength, pulses = data['strength'], data['pulses']
    if not bounded(strength, 0, 100) or type(pulses) is not int or not 0 <= pulses <= 32:
        raise ValueError('Use a display strength from 0 to 100 and 0–32 pulses')
    owner = java_class('family_import_18', 'EconomicFloorGridVisualizer')
    value = float(strength)
    trajectory = []
    for _ in range(pulses):
        value = float(owner.nextPulseStrength(value))
        trajectory.append(value)
    expected = [min(100, strength + 10 * i) for i in range(1, pulses + 1)]
    return {'simulated_strength': value, 'trajectory': trajectory,
            'scope': 'Display simulation, no measured economic change'}, {
        'increment_and_saturation_match': len(trajectory) == len(expected) and
        all(math.isclose(a, b, abs_tol=1e-12) for a, b in zip(trajectory, expected))}


SPATIAL_TASKS = {'system-grid': system_grid_projection, 'desktop-java-58-0': proximity_graph,
                 'desktop-java-21-0': financial_hit_test, 'desktop-java-18-0': floor_pulse}
