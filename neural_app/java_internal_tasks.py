"""Bounded calculations taken from original Java visualizers."""
import math

from .website_java import java_class


def method(owner, name, *types):
    result = owner.class_.getDeclaredMethod(name, *(t.class_ for t in types))
    result.setAccessible(True)
    return result


def constructor(owner, *types):
    result = owner.class_.getDeclaredConstructor(*(t.class_ for t in types))
    result.setAccessible(True)
    return result


def field(owner, name):
    result = owner.class_.getDeclaredField(name)
    result.setAccessible(True)
    return result


def nested(owner, name):
    from jpype import JClass
    return JClass(str(owner.class_.getName()) + '$' + name, loader=owner.class_.getClassLoader())


def bounded(value, lower, upper):
    return type(value) in (int, float) and lower <= value <= upper


def godmind_step(data):
    if set(data) != {'nodes', 'dt', 'coupling', 'pulse_node'}:
        raise ValueError('Supply nodes, dt, coupling and pulse_node')
    count, dt, coupling, pulse = (data[key] for key in ('nodes', 'dt', 'coupling', 'pulse_node'))
    if (type(count) is not int or not 8 <= count <= 64 or not bounded(dt, .001, .05)
            or not bounded(coupling, 0, 3) or (pulse is not None and
                                               (type(pulse) is not int or not 0 <= pulse < count))):
        raise ValueError('Use 8–64 nodes, dt from .001 to .05, coupling from 0 to 3, and a valid pulse node or null')

    from jpype import JDouble, JInt
    owner = java_class('family_1', 'GodMindInteractiveVisualizer')
    model_type = nested(owner, 'Model')
    edge_type = nested(owner, 'Edge')
    model = constructor(model_type, JInt).newInstance(JInt(count))
    field(model_type, 'autoInput').setBoolean(model, False)
    field(model_type, 'coupling').setDouble(model, coupling)
    if pulse is not None:
        method(model_type, 'pulse', JInt).invoke(model, JInt(pulse))
    activation_field = field(model_type, 'activation')
    start = list(activation_field.get(model))
    bias = list(field(model_type, 'bias').get(model))
    stimulus = list(field(model_type, 'stimulus').get(model))
    incoming = [0.0] * count
    degree = [0.0] * count
    edge_from, edge_to, weight = (field(edge_type, name) for name in ('from', 'to', 'weight'))
    for edge in field(model_type, 'edges').get(model):
        target = edge_to.getInt(edge)
        w = weight.getDouble(edge)
        incoming[target] += w * start[edge_from.getInt(edge)]
        degree[target] += abs(w)
    expected = []
    for i, previous in enumerate(start):
        signal = incoming[i] / max(1, degree[i])
        aim = 1 / (1 + math.exp(-(4.4 * (coupling * signal - .48) + bias[i] + stimulus[i])))
        expected.append(previous + (aim - previous) * -math.expm1(-4 * dt))
    method(model_type, 'step', JDouble).invoke(model, JDouble(dt))
    activation = list(map(float, activation_field.get(model)))
    active = int(method(model_type, 'active').invoke(model))
    mean = float(method(model_type, 'mean').invoke(model))
    return {'activation': activation, 'active_nodes': active, 'mean_activation': mean,
            'scope': 'One step of the original simulated graph'}, {
        'node_step_matches_reference': len(activation) == count and
        all(math.isclose(a, b, abs_tol=1e-12) for a, b in zip(activation, expected)),
        'activity_summary_matches_nodes': active == sum(a >= .65 for a in activation)
        and math.isclose(mean, math.fsum(activation) / count, abs_tol=1e-12),
    }


def browser_signal(data):
    if set(data) != {'waveform', 'frequency', 'amplitude', 'times'}:
        raise ValueError('Supply waveform, frequency, amplitude and times')
    wave, frequency, amplitude, times = (data[k] for k in ('waveform', 'frequency', 'amplitude', 'times'))
    if (wave not in ('sine', 'triangle', 'square') or not bounded(frequency, .1, 20)
            or not bounded(amplitude, 0, 1) or not isinstance(times, list) or not 1 <= len(times) <= 64
            or any(not bounded(t, 0, 60) for t in times)):
        raise ValueError('Use a sine, triangle or square wave, .1–20 Hz, amplitude 0–1 and up to 64 times in 0–60 s')
    from jpype import JBoolean, JDouble, JString
    owner = java_class('family_6', 'QuantumBrowserBus')
    settings_type = nested(owner, 'Settings')
    engine_type = nested(owner, 'BusEngine')
    settings = constructor(settings_type, JDouble, JDouble, JString, JBoolean).newInstance(
        JDouble(frequency), JDouble(amplitude), JString(wave), JBoolean(False))
    signal = method(engine_type, 'signal', JDouble, settings_type)
    phases = [(t * frequency) % 1 for t in times]
    values = [float(signal.invoke(None, JDouble(p), settings)) for p in phases]
    sines = [math.sin(p * math.tau) for p in phases]
    expected = ([2 / math.pi * math.asin(v) for v in sines] if wave == 'triangle'
                else [1 if v >= 0 else -1 for v in sines] if wave == 'square' else sines)
    return {'samples': values, 'sample_count': len(values),
            'scope': 'Calculated waveform, with no browser server or live capture'}, {
        'matches_waveform': all(math.isclose(a, amplitude * b, abs_tol=1e-12)
                                for a, b in zip(values, expected)),
        'amplitude_bounded': all(abs(a) <= amplitude + 1e-12 for a in values),
    }


def console_cpu(data):
    keys = ('before_cpu_ns', 'before_time_ns', 'cpu_ns', 'time_ns', 'cores')
    if set(data) != set(keys) or any(type(data[k]) is not int for k in keys):
        raise ValueError('Supply integer before_cpu_ns, before_time_ns, cpu_ns, time_ns and cores')
    before_cpu, before_time, cpu, now, cores = (data[k] for k in keys)
    if not 1 <= cores <= 256 or not 0 <= before_cpu <= 2**53-1 or not 0 <= cpu <= 2**53-1 or not 0 <= before_time < now <= 2**53-1:
        raise ValueError('Supply increasing timestamps, nonnegative counters within JSON safe integer range and 1–256 cores')
    from jpype import JArray, JInt, JLong
    owner = java_class('family_7', 'QuantumMindConsole')
    telemetry = nested(owner, 'Telemetry')
    array = JArray(JLong)
    sample = float(method(telemetry, 'cpuPercent', array, JLong, JLong, JInt).invoke(
        None, array([before_cpu, before_time]), JLong(cpu), JLong(now), JInt(cores)))
    expected = None if cpu < before_cpu else min(100, 100 * (cpu - before_cpu) / (now - before_time) / cores)
    result = None if sample < 0 else sample
    return {'cpu_percent': result, 'available': result is not None,
            'scope': 'Supplied counters only'}, {
        'rate_and_counter_reset_match': result is None if expected is None else
        result is not None and math.isclose(result, expected, abs_tol=1e-12),
    }


def cyclic_translate(data):
    if set(data) != {'bits', 'phase'}:
        raise ValueError('Supply bits and phase')
    bits, phase = data['bits'], data['phase']
    if not isinstance(bits, str) or not 1 <= len(bits) <= 16 or set(bits) - {'0', '1'} or not bounded(phase, -1000, 1000):
        raise ValueError('Use 1–16 binary digits and a finite phase from -1000 to 1000')
    owner = java_class('family_8', 'CyclicFluxDashboard')
    nodes = []
    for bit in bits:
        row = owner.translateNode(int(bit), phase)
        nodes.append({'alpha': float(row.alpha()), 'beta': float(row.beta()), 'ternary': int(row.ternary()),
                      'binary': int(row.binary())})
    return {'nodes': nodes, 'terminal_ones': sum(row['binary'] for row in nodes),
            'scope': 'Original simulated register translation'}, {
        'unit_amplitudes': all(math.isclose(row['alpha']**2 + row['beta']**2, 1, abs_tol=1e-12) for row in nodes),
        'registers_match_reference': all(row['ternary'] == (1 if bit == '0' else -1) and row['binary'] == 1
                                         for row, bit in zip(nodes, bits)),
        'phase_matches_reference': all(math.isclose(row['alpha'], math.cos(int(bit) * math.pi / 2 +
                                                                            math.sin(phase) * .2), abs_tol=1e-12)
                                       for row, bit in zip(nodes, bits)),
    }


INTERNAL_TASKS = {'godmind-java': godmind_step, 'quantum-browser': browser_signal,
                  'quantum-mind': console_cpu, 'beacon-runemcorbit': cyclic_translate}
