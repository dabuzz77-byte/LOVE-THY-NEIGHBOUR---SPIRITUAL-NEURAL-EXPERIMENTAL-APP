"""Local tasks backed by signal, geometry and telemetry helpers."""
from datetime import datetime, timedelta, timezone
import json
import math

from .java_internal_tasks import bounded, method, nested
from .website_java import java_class


def activity_filter(data):
    if set(data) != {'initial', 'influence', 'samples'}:
        raise ValueError('Supply initial activity, influence and samples')
    initial, influence, samples = (data[k] for k in ('initial', 'influence', 'samples'))
    if not bounded(initial, 0, 1) or not bounded(influence, 0, 1) or not isinstance(samples, list) or not 1 <= len(samples) <= 32:
        raise ValueError('Supply an initial activity and influence in [0,1], and 1–32 samples')
    for sample in samples:
        if (not isinstance(sample, dict) or set(sample) != {'cpu', 'variation'}
                or (sample['cpu'] is not None and not bounded(sample['cpu'], 0, 1))
                or not bounded(sample['variation'], 0, 1)):
            raise ValueError('Each sample needs cpu (null or a fraction) and variation in [0,1]')
    engine = java_class('family_0', 'AllPrevUnifiedEngine')
    actual, reference = float(initial), float(initial)
    trajectory, expected = [], []
    for sample in samples:
        cpu, variation = sample['cpu'], sample['variation']
        actual = float(engine.nextActivity(actual, -1 if cpu is None else cpu, variation, influence))
        mixed = (0.12 if cpu is None else cpu) * (1 - influence) + variation * influence
        reference = min(1, max(0, reference * .58 + mixed * .42))
        trajectory.append(actual)
        expected.append(reference)
    return {'activity': actual, 'trajectory': trajectory, 'sample_count': len(trajectory),
            'missing_cpu_count': sum(row['cpu'] is None for row in samples),
            'scope': 'Smoothed display signal from supplied samples'}, {
        'filter_and_missing_sample_rule': all(math.isclose(a, b, abs_tol=1e-12) for a,b in zip(trajectory, expected))}


def coordinate_pair(value):
    return isinstance(value, list) and len(value) == 2 and all(type(v) is int and abs(v) <= 10000 for v in value)


def orbit_pair(data):
    if set(data) != {'center', 'radii', 'angles'}:
        raise ValueError('Supply center, radii and angles')
    center, radii, angles = (data[k] for k in ('center', 'radii', 'angles'))
    if (not coordinate_pair(center) or not isinstance(radii, list) or len(radii) != 2 or
            any(not bounded(v, 0, 1000) for v in radii) or not isinstance(angles, list) or
            not 1 <= len(angles) <= 32 or any(not bounded(v, -100, 100) for v in angles)):
        raise ValueError('Use a bounded integer center, two radii and up to 32 angles in radians')
    owner = java_class('family_import_50', 'MicrocosmicOrbitApp')
    cx, cy = center
    rx, ry = radii
    rows, expected = [], []
    for angle in angles:
        values = [owner.orbitPoint(cx, cy, float(rx), float(ry), float(a)) for a in (angle, angle + math.pi)]
        rows.append([[int(v.x), int(v.y)] for v in values])
        expected.append([[math.trunc(cx + rx * math.cos(a)), math.trunc(cy + ry * math.sin(a))]
                         for a in (angle, angle + math.pi)])
    return {'pairs': rows, 'phase_count': len(rows), 'scope': 'Opposite-phase display coordinates'}, {
        'ellipse_coordinates_and_integer_projection': rows == expected}


def biter_projection(data):
    if set(data) != {'points', 'pulse', 'rx', 'ry', 'center'}:
        raise ValueError('Supply points, pulse, rx, ry and center')
    points, pulse, rx, ry, center = (data[k] for k in ('points', 'pulse', 'rx', 'ry', 'center'))
    if (not coordinate_pair(center) or not bounded(pulse, .8, 1.2) or not bounded(rx, -100, 100)
            or not bounded(ry, -100, 100) or not isinstance(points, list) or not 1 <= len(points) <= 32
            or any(not isinstance(p, list) or len(p) != 3 or any(not bounded(v, -100, 100) for v in p)
                   for p in points)):
        raise ValueError('Use a bounded center, pulse from 0.8 to 1.2, two angles and up to 32 XYZ points')
    from jpype import JDouble, JInt
    panel = java_class('family_import_8', 'QuantumMeshPanel')
    projection = nested(panel, 'Projection')
    project = method(panel, 'project', *([JDouble] * 6), JInt, JInt)
    fields = [method(projection, name) for name in ('x', 'y', 'opacity')]
    rows, expected = [], []
    for x, y, z in points:
        point = project.invoke(None, *(JDouble(v) for v in (x, y, z, pulse, rx, ry)),
                               JInt(center[0]), JInt(center[1]))
        rows.append([int(getter.invoke(point)) for getter in fields])
        sx, sz = x * pulse, z * pulse
        x1, z1 = sx * math.cos(ry) - sz * math.sin(ry), sx * math.sin(ry) + sz * math.cos(ry)
        y2, z2 = y * math.cos(rx) - z1 * math.sin(rx), y * math.sin(rx) + z1 * math.cos(rx)
        scale = 450 / (450 + z2)
        expected.append([center[0] + math.trunc(x1 * scale), center[1] + math.trunc(y2 * scale),
                         math.trunc(max(20, min(255, 200 * scale)))])
    return {'projected': rows, 'point_count': len(rows), 'scope': 'Scaled two-axis mesh projection'}, {
        'positions_and_opacity_match_reference': rows == expected}


def telemetry_frame(data):
    keys = ('time_ms', 'active_java_instances', 'thread_depth', 'heap_allocated_mb')
    if set(data) != set(keys) or any(type(data[k]) is not int for k in keys):
        raise ValueError('Supply integer time_ms, active_java_instances, thread_depth and heap_allocated_mb')
    epoch, processes, threads, heap = (data[k] for k in keys)
    if (not 0 <= epoch <= 253402300799999 or not 0 <= processes <= 100000
            or not 0 <= threads <= 1000000 or not 0 <= heap <= 10**9):
        raise ValueError('Telemetry values are out of bounds')
    from jpype import JClass, JInt, JLong
    packet = java_class('family_8', 'net.activeinference.beacon.backbone.BusTelemetryPacket')
    timestamp = str(JClass('java.time.Instant').ofEpochMilli(JLong(epoch)))
    value = packet(timestamp, JInt(processes), JInt(threads), JLong(heap))
    output = json.loads(str(value.toString()))
    expected_time = datetime(1970, 1, 1, tzinfo=timezone.utc) + timedelta(milliseconds=epoch)
    expected = {'timestamp': expected_time.isoformat(timespec='milliseconds' if epoch % 1000 else 'seconds').replace('+00:00','Z'),
                **{k: data[k] for k in keys[1:]}}
    return {'frame': output, 'field_count': len(output), 'scope': 'Local serialization of supplied telemetry'}, {
        'all_supplied_fields_round_trip': output == expected}


DISPLAY_TASKS = {'allprev': activity_filter, 'desktop-java-50-0': orbit_pair,
                 'desktop-java-8-0': biter_projection, 'beacon-runbackbone': telemetry_frame}
