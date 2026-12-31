"""Bounded layout calculations from the original Java canvases."""
from .website_java import java_class


def forest_layout(data):
    width, count = data.get('width'), data.get('count')
    if (set(data) != {'width', 'count'} or type(width) is not int or not 60 <= width <= 10000
            or type(count) is not int or not 1 <= count <= 64):
        raise ValueError('Supply integer canvas width in [60,10000] and shape count in [1,64]')
    engine = java_class('family_import_69', 'StickForestMatrixApp')
    position = 30
    positions = []
    for _ in range(count):
        positions.append(position)
        position = int(engine.nextShapeX(position, width))
    slots = width // 60
    expected = [30 + (index % slots) * 60 for index in range(count)]
    return {'x_positions': positions, 'shape_count': count}, {'spacing_and_wrap': positions == expected}


def checkerboard(data):
    rows, columns, phase = (data.get(key) for key in ('rows', 'columns', 'phase'))
    if (set(data) != {'rows', 'columns', 'phase'} or any(type(v) is not int for v in (rows, columns, phase))
            or not (1 <= rows <= 16 and 1 <= columns <= 16 and phase in (0, 1))):
        raise ValueError('Supply rows and columns in [1,16] and a binary phase')
    engine = java_class('family_import_78', 'X4DefenseVirtueEngine')
    grid = [[int(engine.displayCell(row, col, phase)) for col in range(columns)] for row in range(rows)]
    expected = [[1 ^ (row & 1) ^ (col & 1) ^ phase for col in range(columns)] for row in range(rows)]
    return {'cells': grid, 'on_count': sum(map(sum, grid))}, {'alternating_cell_state': grid == expected}


CANVAS_TASKS = {
    'desktop-java-69-0': forest_layout,
    'desktop-java-78-0': checkerboard,
}
