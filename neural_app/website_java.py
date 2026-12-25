"""Read-only adapters for compiled Java engines in the desktop JVM."""
from functools import lru_cache
import math
import re

from .java_components import bridge, ROOT


@lru_cache(maxsize=4)
def java_class(family, name):
    import jpype
    studio = bridge()
    url = jpype.JClass('java.net.URI')(
        (ROOT / 'neural_app' / 'java_library' / family / 'classes').resolve().as_uri() + '/'
    ).toURL()
    loader = jpype.JClass('java.net.URLClassLoader')(
        jpype.JArray(jpype.JClass('java.net.URL'))([url]), studio.class_.getClassLoader())
    return jpype.JClass(name, loader=loader)


def feedback(data):
    bits = data.get('bits')
    if not isinstance(bits, str) or not re.fullmatch('[01]{1,6}', bits):
        raise ValueError('Provide one to six binary digits.')
    from jpype import JArray, JInt
    engine = java_class('family_import_75', 'SelfReflectiveCognition')('Deep Engine Lab')
    engine.perceiveAndReason('Website sample', JArray(JInt)([int(bit) for bit in bits]))
    return {'salience': float(engine.getLastSalience()),
            'scores': [float(node.confidenceRating) for node in engine.getTraceNodes()]}


def spectral(data):
    values = data.get('amplitudes')
    if not isinstance(values, list) or not 1 <= len(values) <= 6 or any(
            type(value) not in (float, int) or not 0 <= value <= 1 for value in values):
        raise ValueError('Provide one to six amplitudes from 0 to 1.')
    from jpype import JArray, JDouble
    engine = java_class('family_import_79', 'AethericCognitionLoop')('Deep Engine Lab')
    engine.evaluateAethericIntent(JArray(JDouble)(values))
    return {'salience': float(engine.getLastSalience()),
            'scores': [float(node.resonanceLock) for node in engine.getHardwareNodes()]}


def ternary(data):
    clarity, floor = data.get('clarity'), data.get('floor')
    if type(clarity) not in (float, int) or not 0 <= clarity <= 1 or type(floor) is not bool:
        raise ValueError('Provide clarity from 0 to 1 and a Boolean floor condition.')
    from jpype import JDouble, JInt
    engine_class = java_class('family_import_71', 'QBiTerEngine')
    lookup = engine_class.class_
    level_method = lookup.getDeclaredMethod('resolveEnneadLevel', JDouble.class_)
    weights_method = lookup.getDeclaredMethod('computeQuantumTernaryAmplitudes', JInt.class_)
    sample_method = lookup.getDeclaredMethod('collapseState', weights_method.getReturnType())
    for method in (level_method, weights_method, sample_method):
        method.setAccessible(True)
    engine = engine_class()
    adjusted = max(0, clarity - (0 if floor else .3))
    level = int(level_method.invoke(engine, JDouble(adjusted)))
    weights = weights_method.invoke(engine, JInt(level))
    probabilities = []
    for name in ('m1Prob', 'zProb', 'p1Prob'):
        field = weights.getClass().getDeclaredField(name)
        field.setAccessible(True)
        probabilities.append(float(field.getDouble(weights)))
    return {'level': level, 'adjusted': adjusted, 'probabilities': probabilities,
            'state': int(sample_method.invoke(engine, weights))}


def qutrit(data):
    raw = data.get('bits')
    if not isinstance(raw, str) or not 1 <= len(raw) <= 8192:
        raise ValueError('Provide up to 4,096 binary digits, with optional separators.')
    translator = java_class('family_8', 'net.activeinference.beacon.translation.BinaryTernaryQutritTranslator')
    result = translator.translate(raw)
    bits, trits = str(result.getBinary()), str(result.getTernary())
    states = []
    source = result.getQutritStates()
    for index in range(min(int(source.size()), 8)):
        state = source.get(index)
        phases = []
        for basis in range(3):
            amplitude = state.getAmplitude(basis)
            phases.append(math.atan2(float(amplitude.getImaginary()), float(amplitude.getReal())))
        states.append({'trit': int(state.getTrit()), 'phases': phases})
    return {'bits': bits, 'ternary': trits, 'states': states,
            'verified': str(translator.fromTernary(trits, len(bits))) == bits}


JAVA_ENGINES = {'java-feedback': feedback, 'java-spectral': spectral,
                'java-ternary': ternary, 'java-qutrit': qutrit}
