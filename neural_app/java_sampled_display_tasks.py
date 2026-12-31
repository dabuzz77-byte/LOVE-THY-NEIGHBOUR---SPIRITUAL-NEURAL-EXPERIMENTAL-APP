"""Deterministic evaluation of original sampled Java display rules."""
import math

from .java_internal_tasks import bounded
from .website_java import java_class


def display_cells(data, limit, sample_valid):
    cells = data.get('cells')
    if (not isinstance(cells, list) or not 1 <= len(cells) <= limit * limit
            or any(not isinstance(cell, list) or len(cell) != 3
                   or not all(type(index) is int and 0 <= index < limit for index in cell[:2])
                   or not sample_valid(cell[2]) for cell in cells)):
        raise ValueError('Supply display cells as bounded [row, column, sample] triples')
    return cells


def generator_amplitudes(data):
    heap = data.get('heap_mib')
    if set(data) != {'heap_mib', 'cells'} or type(heap) is not int or not 0 <= heap <= 10**9:
        raise ValueError('Supply a bounded integer heap_mib value and cells')
    cells = display_cells(data, 8, lambda sample: bounded(sample, 0, 1) and sample < 1)
    panel = java_class('family_8', 'net.activeinference.beacon.generator.RawQuantumPanel')
    values = [float(panel.displayAmplitude(row, col, heap, float(sample))) for row, col, sample in cells]
    expected = [min(1, ((row * col + heap) % 100) / 100 + sample * .05) for row, col, sample in cells]
    return {'amplitudes': values, 'cell_count': len(values)}, {
        'clamped_display_amplitudes': all(math.isclose(a, b, abs_tol=1e-12) for a, b in zip(values, expected))}


def carrier_bits(data):
    processes = data.get('processes')
    if set(data) != {'processes', 'cells'} or type(processes) is not int or not 0 <= processes <= 10**6:
        raise ValueError('Supply a bounded integer process count and cells')
    cells = display_cells(data, 12, lambda sample: type(sample) is int and 0 <= sample < 100)
    panel = java_class('family_8', 'net.activeinference.beacon.carrier.UnmodulatedBinaryPanel')
    values = [int(panel.displayBit(row, col, processes, sample)) for row, col, sample in cells]
    expected = [int((row * col + processes + sample) % 2 == 0) for row, col, sample in cells]
    return {'bits': values, 'one_count': sum(values)}, {'display_parity': values == expected}


SAMPLED_DISPLAY_TASKS = {
    'beacon-rungen': generator_amplitudes,
    'beacon-rununmod': carrier_bits,
}
