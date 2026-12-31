"""Original Java ternary wave and depth marker calculations."""
import math

from .java_internal_tasks import bounded
from .website_java import java_class


def system_ternary(data):
    time, threads, cells = (data.get(key) for key in ('time', 'threads', 'cells'))
    if (set(data) != {'time', 'threads', 'cells'} or not bounded(time, -10000, 10000)
            or type(threads) is not int or not 0 <= threads <= 100000
            or not isinstance(cells, list) or not 1 <= len(cells) <= 144
            or any(not isinstance(cell, list) or len(cell) != 2
                   or not all(type(i) is int and 0 <= i < 12 for i in cell) for cell in cells)):
        raise ValueError('Supply bounded time and thread count and 1–144 pairs of grid indices')
    panel = java_class('family_8', 'net.activeinference.beacon.system.SystemTernaryPanel')
    states = [int(panel.ternaryCell(float(time), threads, row, col)) for row, col in cells]
    signals = [math.sin(time + row * .25 * math.cos(col * (.15 + threads * .02))) for row, col in cells]
    expected = [int(signal > .35) - int(signal < -.35) for signal in signals]
    return {'states': states, 'cell_count': len(states)}, {'thresholded_wave': states == expected}


def depth_markers(data):
    depths = data.get('depths')
    if (set(data) != {'depths'} or not isinstance(depths, list) or not 1 <= len(depths) <= 64
            or not all(bounded(depth, -10000, 10000) for depth in depths)):
        raise ValueError('Supply 1–64 finite visual depths in [-10000,10000]')
    engine = java_class('family_import_28', 'GlobalFinancialVisualizer')
    markers = [{'diameter': int(engine.markerDiameter(float(depth))),
                'color': f'#{int(engine.markerRgb(float(depth))):06X}'} for depth in depths]
    expected = [{'diameter': 8, 'color': '#00FFDC'} if depth == 0
                else {'diameter': 6, 'color': '#FFD200' if depth < 0 else '#008CFF'} for depth in depths]
    return {'markers': markers, 'marker_count': len(markers)}, {'depth_styles': markers == expected}


WAVE_MARKER_TASKS = {
    'beacon-runjavaflux': system_ternary,
    'desktop-java-28-0': depth_markers,
}
