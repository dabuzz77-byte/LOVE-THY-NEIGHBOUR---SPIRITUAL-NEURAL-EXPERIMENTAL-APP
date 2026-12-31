"""Projection and palette rules from the original Java displays."""
import math
import re

from .java_display_tasks import coordinate_pair
from .java_internal_tasks import bounded
from .website_java import java_class


def master_projection(data):
    if set(data) != {'points', 'pulse', 'rx', 'ry', 'center'}:
        raise ValueError('Supply points, pulse, rx, ry and center')
    points, pulse, rx, ry, center = (data[key] for key in ('points', 'pulse', 'rx', 'ry', 'center'))
    if (not coordinate_pair(center) or not bounded(pulse, .92, 1.08)
            or not bounded(rx, -100, 100) or not bounded(ry, -100, 100)
            or not isinstance(points, list) or not 1 <= len(points) <= 32
            or any(not isinstance(p, list) or len(p) != 3 or not all(bounded(v, -100, 100) for v in p)
                   for p in points)):
        raise ValueError('Use bounded geometry and 1–32 XYZ points')
    engine = java_class('family_import_32', 'GodMindMasterEngine')
    projected = []
    expected = []
    cx, cy = center
    for x, y, z in points:
        projected.append(list(map(int, engine.project(float(x), float(y), float(z),
                                                       float(pulse), float(rx), float(ry), cx, cy))))
        sx, sz = x * pulse, z * pulse
        x1 = sx * math.cos(ry) - sz * math.sin(ry)
        z1 = sx * math.sin(ry) + sz * math.cos(ry)
        y2 = y * math.cos(rx) - z1 * math.sin(rx)
        z2 = y * math.sin(rx) + z1 * math.cos(rx)
        scale = 450 / (450 + z2)
        expected.append([cx + int(x1 * scale), cy + int(y2 * scale), int(max(15, min(255, 190 * scale)))])
    return {'projected': projected, 'point_count': len(projected)}, {'projection_and_opacity': projected == expected}


def matrix_palette(data):
    rows, inverted = data.get('rows'), data.get('inverted')
    if (set(data) != {'rows', 'inverted'} or type(inverted) is not bool
            or not isinstance(rows, list) or not 1 <= len(rows) <= 16
            or any(not isinstance(row, str) or not re.fullmatch('[01 ]{1,64}', row) for row in rows)):
        raise ValueError('Supply 1–16 short binary display rows with optional spaces and a boolean inverted flag')
    from jpype import JChar
    engine = java_class('family_import_90', 'MatrixDisplay')
    colors = {bit: int(engine.bitRgb(JChar(bit), inverted)) for bit in '01 '}
    expected = {'0': 0xFF8C00 if inverted else 0x828C96, '1': 0x00FFC8 if inverted else 0x00B4FF, ' ': -1}
    pixels = {char: None if rgb < 0 else f'#{rgb:06X}' for char, rgb in colors.items()}
    return {'palette_rows': [[pixels[char] for char in row] for row in rows],
            'colored_count': sum(len(row) - row.count(' ') for row in rows)}, {'original_bit_palette': colors == expected}


PROJECTION_PALETTE_TASKS = {
    'desktop-java-32-0': master_projection,
    'desktop-java-90-0': matrix_palette,
}
