"""Core computations extracted from original Java task and display helpers."""
import math

from .java_internal_tasks import bounded, method, nested
from .website_java import java_class


def compute_island(data):
    if set(data) != {'capacity', 'requests'}:
        raise ValueError('Supply capacity and requests')
    capacity, requests = data['capacity'], data['requests']
    if (type(capacity) is not int or not 1 <= capacity <= 10**9 or not isinstance(requests, list)
            or not 1 <= len(requests) <= 32 or any(
                type(n) is not int or not 1 <= n <= 10**9 for n in requests)):
        raise ValueError('Supply positive integer capacity and up to 32 positive requests, each at most 1e9')
    from jpype import JLong
    cls = java_class('family_8', 'net.activeinference.beacon.core.ComputeIslandNode')
    model = cls('local-planning-sample', JLong(capacity))
    reserve = capacity // 4
    expected_used = 0
    rows, expected = [], []
    for n in requests:
        allowed = expected_used + n <= capacity - reserve
        expected_used += n if allowed else 0
        expected.append({'requested': n, 'accepted': allowed, 'used': expected_used})
        rows.append({'requested': n, 'accepted': bool(model.allocate(JLong(n))),
                     'used': int(model.getUsedCores())})
    return {'requests': rows, 'reserved_cores': reserve, 'used_cores': int(model.getUsedCores()),
            'scope': 'Local allocation plan with the original reserve rule'}, {
        'decisions_and_running_totals': rows == expected,
        'reserve_preserved': capacity - int(model.getUsedCores()) >= reserve,
    }


def project_points(data):
    if set(data) != {'points', 'rx', 'ry', 'center'}:
        raise ValueError('Supply points, rx, ry and center')
    points, rx, ry, center = (data[k] for k in ('points', 'rx', 'ry', 'center'))
    if (not isinstance(points, list) or not 1 <= len(points) <= 32
            or any(not isinstance(p, list) or len(p) != 3 or any(not bounded(v, -10000, 10000) for v in p) for p in points)
            or not bounded(rx, -100, 100) or not bounded(ry, -100, 100)
            or not isinstance(center, list) or len(center) != 2
            or any(type(v) is not int or not -10000 <= v <= 10000 for v in center)):
        raise ValueError('Supply up to 32 bounded XYZ points, two angles in radians and an integer screen center')
    from jpype import JDouble, JInt
    owner = java_class('family_import_41', 'InferenceLabEngine')
    panel = nested(owner, 'TesseractPanel')
    project = method(panel, 'projectToScreen', *([JDouble] * 5), JInt, JInt)
    projected, expected = [], []
    for x, y, z in points:
        output = project.invoke(None, JDouble(x), JDouble(y), JDouble(z), JDouble(rx), JDouble(ry),
                                JInt(center[0]), JInt(center[1]))
        projected.append([int(output.x), int(output.y)])
        x1 = x * math.cos(ry) - z * math.sin(ry)
        z1 = x * math.sin(ry) + z * math.cos(ry)
        expected.append([math.trunc(x1 + center[0]),
                         math.trunc(y * math.cos(rx) - z1 * math.sin(rx) + center[1])])
    return {'points': projected, 'point_count': len(projected),
            'scope': 'Screen projection of supplied geometry'}, {'rotation_and_integer_projection': projected == expected}


def parity_cycles(data):
    if set(data) != {'chaos', 'order', 'cycles'}:
        raise ValueError('Supply chaos and order registers and cycles')
    chaos, order, cycles = (data[k] for k in ('chaos', 'order', 'cycles'))
    if (any(type(v) is not int or not 0 <= v < 16384 for v in (chaos, order))
            or not isinstance(cycles, list) or not 1 <= len(cycles) <= 64
            or any(type(c) is not int or not 0 <= c <= 10**9 for c in cycles)):
        raise ValueError('Use two 14-bit integers and up to 64 nonnegative cycle indexes')
    owner = java_class('family_import_37', 'GodParitySyncApp')
    rows = [bool(owner.cycleParity(chaos, order, cycle)) for cycle in cycles]
    reference = [format(chaos, '014b')[13 - cycle % 14] ==
                 format(order, '014b')[13 - cycle % 14] for cycle in cycles]
    return {'matches': rows, 'match_count': sum(rows), 'scope': 'Original XNOR comparison on supplied registers'}, {
        'wrapped_cycle_bit_comparison': rows == reference}


def invert_cells(data):
    if set(data) != {'bits'}:
        raise ValueError('Supply bits')
    bits = data['bits']
    if not isinstance(bits, str) or not 1 <= len(bits) <= 64 or set(bits) - {'0', '1'}:
        raise ValueError('Supply 1–64 binary cells')
    owner = java_class('family_import_57', 'QuantumLogicExplorer')
    result = ''.join(str(owner.invertCell(int(bit))) for bit in bits)
    return {'bits': result, 'cells': len(result), 'scope': 'Only the original deterministic inversion stage'}, {
        'each_cell_complemented': result == bits.translate(str.maketrans('01', '10')),
        'length_preserved': len(result) == len(bits),
    }


def resonance_cells(data):
    if set(data) != {'phase', 'cells'}:
        raise ValueError('Supply phase and cells')
    phase, cells = data['phase'], data['cells']
    if (not bounded(phase, -1000, 1000) or not isinstance(cells, list) or not 1 <= len(cells) <= 64
            or any(not isinstance(cell, list) or len(cell) != 2 or
                   any(type(v) is not int or not 0 <= v <= 7 for v in cell) for cell in cells)):
        raise ValueError('Use a bounded phase in radians and up to 64 cell coordinates from the 8×8 lattice')
    owner = java_class('family_8', 'net.activeinference.beacon.resonance.ResonanceFluxDashboard')
    values = [float(owner.latticeAmplitude(phase, row, col)) for row, col in cells]
    expected = [abs(math.cos(phase + row * .5 - col * .2)) for row, col in cells]
    return {'amplitudes': values, 'cell_count': len(values), 'scope': 'Calculated dashboard amplitudes'}, {
        'matches_lattice_formula': all(math.isclose(a, b, abs_tol=1e-12) for a, b in zip(values, expected)),
        'unit_interval': all(0 <= value <= 1 for value in values),
    }


HELPER_TASKS = {'beacon-run': compute_island, 'desktop-java-41-0': project_points,
                'desktop-java-37-0': parity_cycles, 'desktop-java-57-0': invert_cells,
                'beacon-run7.8resonance': resonance_cells}
