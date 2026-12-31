"""Bounded motion from original Java display simulations."""
import math
import struct

from .java_internal_tasks import bounded
from .website_java import java_class


def float32(value):
    return struct.unpack('f', struct.pack('f', value))[0]


def packet_step(data):
    keys = ('x', 'y', 'speed', 'phase', 'width', 'reset_sample')
    if set(data) != set(keys):
        raise ValueError('Supply x, y, speed, phase, width, and reset_sample')
    x, y, speed, phase, width, sample = (data[key] for key in keys)
    if (type(width) is not int or not 80 <= width <= 10000 or not bounded(x, 0, width)
            or not bounded(y, -10000, 10000) or not bounded(speed, 2, 8)
            or not bounded(phase, -10000, 10000) or not bounded(sample, 0, 1)):
        raise ValueError('Packet simulation inputs are out of bounds')
    from jpype import JFloat
    engine = java_class('family_import_48', 'LocalInferenceBusEngine')
    advanced = engine.advanceX(JFloat(x), JFloat(speed))
    wrapped = bool(engine.wraps(advanced, width))
    next_x = JFloat(40) if wrapped else advanced
    next_speed = float(engine.resetDisplaySpeed(JFloat(sample))) if wrapped else float(JFloat(speed))
    next_y = float(engine.advanceY(JFloat(y), float(phase), next_x))
    expected_x = float32(float32(x) + float32(speed))
    expected_wrap = expected_x > width - 40
    if expected_wrap:
        expected_x = 40
    expected_speed = float32(2 + float32(float32(sample) * 6)) if expected_wrap else float32(speed)
    return {'x': float(next_x), 'y': next_y, 'speed': next_speed, 'wrapped': wrapped}, {
        'horizontal_advance_and_wrap': float(next_x) == expected_x and wrapped == expected_wrap,
        'speed_retention_or_reset': next_speed == expected_speed,
        'vertical_drift': math.isclose(next_y, float32(float32(y) + math.sin(phase + expected_x) * .5),
                                       abs_tol=1e-8),
    }


def speed_steps(data):
    initial, steps = data.get('initial_kmh'), data.get('steps')
    if (set(data) != {'initial_kmh', 'steps'} or not bounded(initial, 0, 10**6)
            or type(steps) is not int or not 1 <= steps <= 32):
        raise ValueError('Supply simulated initial speed in [0,1000000] and 1–32 steps')
    engine = java_class('family_import_61', 'RoadrunnerVelocityEngine')
    speed = float(initial)
    trajectory = []
    for _ in range(steps):
        speed = float(engine.advanceDisplaySpeed(speed))
        trajectory.append(speed)
    return {'trajectory_kmh': trajectory, 'final_kmh': speed}, {
        'fixed_increment': all(math.isclose(value, initial + 150.33 * count, abs_tol=1e-8)
                               for count, value in enumerate(trajectory, 1)),
    }


DISPLAY_MOTION_TASKS = {
    'desktop-java-48-0': packet_step,
    'desktop-java-61-0': speed_steps,
}
