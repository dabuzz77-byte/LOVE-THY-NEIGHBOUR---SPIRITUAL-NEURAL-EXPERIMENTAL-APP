"""Verified, bounded Java calculations backed by the original section classes."""
import csv
from datetime import datetime, timedelta, timezone
import io
import math

from .website_java import java_class
from .java_internal_tasks import INTERNAL_TASKS
from .java_helper_tasks import HELPER_TASKS
from .java_spatial_tasks import SPATIAL_TASKS
from .java_display_tasks import DISPLAY_TASKS
from .java_bounded_display_tasks import BOUNDED_DISPLAY_TASKS
from .java_wave_tasks import WAVE_TASKS
from .java_topology_tasks import TOPOLOGY_TASKS
from .java_parity_display_tasks import PARITY_DISPLAY_TASKS
from .java_visual_layout_tasks import VISUAL_LAYOUT_TASKS
from .java_grid_heap_tasks import GRID_HEAP_TASKS
from .java_display_motion_tasks import DISPLAY_MOTION_TASKS
from .java_projection_palette_tasks import PROJECTION_PALETTE_TASKS
from .java_canvas_tasks import CANVAS_TASKS
from .java_wave_marker_tasks import WAVE_MARKER_TASKS
from .java_sampled_display_tasks import SAMPLED_DISPLAY_TASKS
from .java_counter_scale_tasks import COUNTER_SCALE_TASKS


EVENT_STATES = frozenset(('READY', 'QUEUED', 'SENDING', 'SUCCESS', 'HTTP_ERROR',
                          'FAILED', 'TIMED_OUT', 'CANCELLED'))


def normalize_lan(data):
    """Normalize supplied metrics using the core owned by LAN Coordinator."""
    if set(data) != {'dimensions', 'threshold', 'metrics'}:
        raise ValueError('Supply dimensions, threshold and metrics')
    dimensions, threshold, metrics = (data[key] for key in ('dimensions', 'threshold', 'metrics'))
    if type(dimensions) is not int or not 1 <= dimensions <= 6:
        raise ValueError('Use 1 to 6 dimension bits')
    if type(threshold) not in (int, float) or not 0 <= threshold <= 1:
        raise ValueError('Use a threshold from 0 to 1')
    size = 1 << dimensions
    if not isinstance(metrics, list) or not 1 <= len(metrics) <= size or any(
            type(value) not in (int, float) or not -1e12 <= value <= 1e12 for value in metrics):
        raise ValueError(f'Provide 1 to {size} finite metrics within ±1e12')

    from jpype import JArray, JDouble
    engine = java_class('family_2', 'QuantumTernaryBinaryCore')(dimensions, threshold)
    engine.processQuantumState(JArray(JDouble)(metrics))
    probabilities = list(map(float, engine.getProbabilities()))
    binary = list(map(int, engine.getBinaryStream()))
    ternary = list(map(int, engine.getTernaryStream()))
    entropy = float(engine.getEntropy())

    scale = max(map(abs, metrics))
    weights = ([(value / scale) ** 2 for value in metrics] + [0] * (size - len(metrics))
               if scale else [1] * size)
    total = math.fsum(weights)
    expected = [weight / total for weight in weights]
    # Use the original threshold boundary on the returned probabilities and separately
    # check every probability against the reference calculation.
    mean = 1 / size
    expected_ternary = [1 if p > mean * (1 + threshold) else -1 if p < mean * (1 - threshold)
                        else 0 for p in probabilities]
    expected_entropy = -math.fsum(p * math.log2(p) for p in expected if p > 0)
    checks = {
        'normalization': len(probabilities) == size and
        all(math.isclose(a, b, rel_tol=1e-12, abs_tol=1e-15) for a, b in zip(probabilities, expected)),
        'registers': ternary == expected_ternary and binary == [int(t == 1) for t in expected_ternary],
        'entropy': math.isclose(entropy, expected_entropy, rel_tol=1e-12, abs_tol=1e-12),
    }
    return {'probabilities': probabilities, 'binary': binary, 'ternary': ternary,
            'entropy_bits': entropy, 'scope': 'Supplied metrics normalized locally'}, checks


def csv_text(text):
    return "'" + text if text and text[0] in "=+-@\t\r" else text


def export_planetary(data):
    """Format supplied, already-recorded events without constructing a grid or dashboard."""
    if set(data) != {'events'} or not isinstance(data['events'], list) or not 1 <= len(data['events']) <= 20:
        raise ValueError('Supply 1 to 20 recorded events')
    expected = []
    for event in data['events']:
        if not isinstance(event, dict) or set(event) != {'time_ms', 'endpoint', 'state', 'detail'}:
            raise ValueError('Each event needs time_ms, endpoint, state and detail')
        if type(event['time_ms']) is not int or not 0 <= event['time_ms'] <= 253402300799999:
            raise ValueError('Use an epoch timestamp in milliseconds through year 9999')
        if not isinstance(event['state'], str) or event['state'] not in EVENT_STATES:
            raise ValueError('Use a recognized grid event state')
        for key, limit in (('endpoint', 120), ('detail', 400)):
            value = event[key]
            if not isinstance(value, str) or len(value) > limit or '\0' in value:
                raise ValueError(f'Invalid {key}')
        timestamp = datetime(1970, 1, 1, tzinfo=timezone.utc) + timedelta(milliseconds=event['time_ms'])
        fmt = 'milliseconds' if timestamp.microsecond else 'seconds'
        expected.append([timestamp.isoformat(timespec=fmt).replace('+00:00', 'Z'),
                         csv_text(event['endpoint']), event['state'].replace('_', ' '), csv_text(event['detail'])])

    from jpype import JClass, JLong
    dashboard = java_class('family_5', 'ResonanceDashboard')
    # Resolve the event classes with the same loader as the dashboard, even if
    # another thread is loading classes from another Java family.
    loader = dashboard.class_.getClassLoader()
    event_class = JClass('GridEngine$Event', loader=loader)
    state_class = JClass('GridEngine$State', loader=loader)
    rows = JClass('java.util.ArrayList')()
    for event in data['events']:
        rows.add(event_class(JLong(event['time_ms']), event['endpoint'], state_class.valueOf(event['state']),
                             event['detail']))
    output = str(dashboard.csv(rows))
    parsed = list(csv.reader(io.StringIO(output, newline='')))
    return {'csv': output, 'event_count': len(data['events']), 'scope': 'Supplied event CSV only'}, {
        'headers_match': parsed[:1] == [['Time', 'Endpoint', 'State', 'Detail']],
        'events_round_trip_with_spreadsheet_escaping': parsed[1:] == expected,
    }


JAVA_TASKS = {'lan': normalize_lan, 'planetary': export_planetary}


def manifold_rates(data):
    """Apply the existing Manifold rate calculation to two supplied counter snapshots."""
    if set(data) != {'previous', 'current', 'elapsed_ms'}:
        raise ValueError('Supply previous and current counter lists and elapsed_ms')
    elapsed = data['elapsed_ms']
    if type(elapsed) is not int or not 1 <= elapsed <= 86400000:
        raise ValueError('Use an elapsed interval of 1 to 86400000 milliseconds')

    def counters(rows):
        if not isinstance(rows, list) or len(rows) > 24:
            raise ValueError('Use up to 24 supplied adapter counters per snapshot')
        indexed = {}
        for row in rows:
            if not isinstance(row, dict) or set(row) != {'id', 'name', 'received', 'sent'}:
                raise ValueError('Each counter needs id, name, received and sent')
            for key in ('id', 'name'):
                if not isinstance(row[key], str) or not 1 <= len(row[key]) <= 80:
                    raise ValueError('Counter IDs and names must be 1 to 80 characters')
            if row['id'] in indexed:
                raise ValueError('Counter IDs must be unique within a snapshot')
            if any(type(row[key]) is not int or not 0 <= row[key] <= 2**53-1
                   for key in ('received', 'sent')):
                raise ValueError('Use nonnegative integer byte counters within JSON safe integer range')
            indexed[row['id']] = row
        return indexed

    previous, current = counters(data['previous']), counters(data['current'])
    if not current:
        raise ValueError('Supply at least one current adapter counter')
    from jpype import JClass, JLong
    monitor = java_class('family_4', 'net.manifold.telemetry.NetworkMonitor')
    counter = JClass('net.manifold.telemetry.WindowsNetworkCollector$Counter',
                     loader=monitor.class_.getClassLoader())
    before, after = JClass('java.util.HashMap')(), JClass('java.util.ArrayList')()
    for row in previous.values():
        before.put(row['id'], counter(row['id'], row['name'], JLong(row['received']), JLong(row['sent'])))
    for row in current.values():
        after.add(counter(row['id'], row['name'], JLong(row['received']), JLong(row['sent'])))
    output = monitor.calculateRates(after, before, JLong(elapsed * 1000000), bool(previous))
    results = [{'id': str(row.id()), 'name': str(row.name()), 'received': int(row.receivedBytes()),
                'sent': int(row.sentBytes()), 'receive_rate': float(row.receiveRate()),
                'send_rate': float(row.sendRate()), 'available': bool(row.rateAvailable())}
               for row in output]
    checks = [len(results) == len(current), {row['id'] for row in results} == current.keys()]
    for result in results:
        row, old = current[result['id']], previous.get(result['id'])
        valid = old is not None and all(row[key] >= old[key] for key in ('received', 'sent'))
        checks.append(result['available'] == valid and result['name'] == row['name'])
        for key, rate in (('received', 'receive_rate'), ('sent', 'send_rate')):
            expected = (row[key] - old[key]) * 1000 / elapsed if valid else 0
            checks.append(result[key] == row[key] and math.isclose(result[rate], expected, rel_tol=1e-12))
    return {'adapters': results, 'rated_adapters': sum(r['available'] for r in results),
            'scope': 'Supplied counters only; rates in bytes per second'}, {'counter_deltas_and_reset_handling': all(checks)}


def localbus_activity(data):
    """Use the original deterministic activity rules with explicit telemetry."""
    if set(data) != {'cpu', 'memory', 'bytes_per_second'}:
        raise ValueError('Supply cpu, memory and bytes_per_second')
    cpu, memory, rate = (data[key] for key in ('cpu', 'memory', 'bytes_per_second'))
    if any(type(v) not in (float, int) or not 0 <= v <= 1 for v in (cpu, memory)):
        raise ValueError('CPU and memory must be fractions between 0 and 1')
    if type(rate) not in (float, int) or not 0 <= rate <= 1e12:
        raise ValueError('Use a finite nonnegative byte rate up to 1e12')
    from jpype import JArray, JClass, JDouble
    owner = java_class('family_3', 'LocalInferenceBusEngine')
    model = JClass('LocalInferenceBusEngine$NeuralModel', loader=owner.class_.getClassLoader())
    array = JArray(JDouble)
    normalize = owner.class_.getDeclaredMethod('networkInput', JDouble.class_)
    label = model.class_.getDeclaredMethod('label', array.class_)
    normalize.setAccessible(True)
    label.setAccessible(True)
    normalized = float(normalize.invoke(None, JDouble(rate)))
    selected = int(label.invoke(None, array([cpu, memory, normalized])))
    expected = min(1, math.log1p(rate / 1024) / math.log1p(1024))
    scores = [.28, cpu, expected, max(0, (memory - .6) * 2)]
    return {'network_input': normalized, 'activity_index': selected,
            'activity': ('quiet', 'compute', 'network', 'memory')[selected],
            'scope': 'Original activity labeling rule; no model training or host measurement'}, {
                'log_scaling': math.isclose(normalized, expected, rel_tol=1e-12),
                'label_matches_score_order': selected == max(range(4), key=scores.__getitem__),
            }


def translate_workbench(data):
    """Expose the common Java translator without starting a workbench."""
    from .website_java import qutrit
    if set(data) == {'bits'}:
        bits = data['bits']
        if not isinstance(bits, str) or not 1 <= len(bits) <= 512 or set(bits) - {'0', '1'}:
            raise ValueError('Supply 1 to 512 binary digits')
    elif set(data) == {'text'}:
        value = data['text']
        if not isinstance(value, str) or not value or len(value.encode('utf-8')) > 64:
            raise ValueError('Supply 1 to 64 UTF-8 bytes of text')
        bits = ''.join(f'{byte:08b}' for byte in value.encode('utf-8'))
    else:
        raise ValueError('Supply bits or text')
    result = qutrit({'bits': bits})
    result['bit_count'] = len(bits)
    result['trit_count'] = len(result['ternary'])
    result['scope'] = 'Shared Java binary/ternary/qutrit translator on supplied content'
    return result, {'java_round_trip': result['verified'] and result['bits'] == bits,
                    'independent_base_conversion': int(result['ternary'], 3) == int(bits, 2),
                    'finite_sample_phases': all(math.isfinite(p) for s in result['states'] for p in s['phases'])}


TRANSLATOR_SECTIONS = ('beacon-run6gridkernel', 'beacon-runkernelgrid', 'beacon-runlivegrid',
                       'beacon-runoperaflux', 'beacon-runscriptfluxbus', 'beacon-runtranslator')

JAVA_TASKS.update({'manifold': manifold_rates, 'localbus': localbus_activity,
                   **dict.fromkeys(TRANSLATOR_SECTIONS, translate_workbench), **INTERNAL_TASKS, **HELPER_TASKS, **SPATIAL_TASKS, **DISPLAY_TASKS, **BOUNDED_DISPLAY_TASKS, **WAVE_TASKS, **TOPOLOGY_TASKS, **PARITY_DISPLAY_TASKS, **VISUAL_LAYOUT_TASKS, **GRID_HEAP_TASKS, **DISPLAY_MOTION_TASKS, **PROJECTION_PALETTE_TASKS, **CANVAS_TASKS, **WAVE_MARKER_TASKS, **SAMPLED_DISPLAY_TASKS, **COUNTER_SCALE_TASKS})
