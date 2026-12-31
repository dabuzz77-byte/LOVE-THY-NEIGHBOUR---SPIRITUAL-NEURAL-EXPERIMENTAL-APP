"""Grid layout and heap summary from the original Java displays."""
from .website_java import java_class


def alignment_cells(data):
    keys = ('width', 'height', 'rows', 'columns', 'cells')
    if set(data) != set(keys):
        raise ValueError('Supply width, height, rows, columns, and cells')
    width, height, rows, columns, cells = (data[key] for key in keys)
    if (any(type(value) is not int for value in (width, height, rows, columns))
            or not (1 <= rows <= 64 and 1 <= columns <= 64)
            or not (40 + columns <= width <= 10000 and 40 + rows <= height <= 10000)
            or not isinstance(cells, list) or not 1 <= len(cells) <= 64
            or any(not isinstance(cell, list) or len(cell) != 2
                   or any(type(index) is not int for index in cell)
                   or not (0 <= cell[0] < rows and 0 <= cell[1] < columns) for cell in cells)):
        raise ValueError('Use bounded dimensions and 1–64 valid row and column pairs')
    engine = java_class('family_import_15', 'CosmicAlignmentApp')
    cell_width = int(engine.cellSpan(width, columns))
    cell_height = int(engine.cellSpan(height, rows))
    positions = [[int(engine.cellOrigin(20, column, cell_width)),
                  int(engine.cellOrigin(30, row, cell_height))] for row, column in cells]
    expected_width, expected_height = (width - 40) // columns, (height - 40) // rows
    return {'width': cell_width, 'height': cell_height, 'origins': positions, 'cell_count': len(positions)}, {
        'grid_spans': (cell_width, cell_height) == (expected_width, expected_height),
        'cell_origins': positions == [[20 + col * expected_width, 30 + row * expected_height]
                                      for row, col in cells],
    }


def heap_summary(data):
    if set(data) != {'used_bytes', 'max_bytes'}:
        raise ValueError('Supply used_bytes and max_bytes, using null for an unknown maximum')
    used, maximum = data['used_bytes'], data['max_bytes']
    if (type(used) is not int or not 0 <= used < 2**63
            or (maximum is not None and (type(maximum) is not int or not used <= maximum < 2**63))):
        raise ValueError('Heap values must be nonnegative Java long integers with used <= max')
    engine = java_class('family_import_43', 'JavaGridMonitor')
    used_mib = int(engine.heapMebibytes(used))
    max_mib = None if maximum is None else int(engine.heapMebibytes(maximum))
    return {'used_mib': used_mib, 'max_mib': max_mib}, {
        'binary_units': used_mib == used // 2**20 and
        max_mib == (None if maximum is None else maximum // 2**20),
    }


GRID_HEAP_TASKS = {
    'desktop-java-15-0': alignment_cells,
    'desktop-java-43-0': heap_summary,
}
