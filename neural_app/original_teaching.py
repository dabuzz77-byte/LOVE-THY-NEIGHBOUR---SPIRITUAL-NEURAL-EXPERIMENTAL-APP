"""Explicit local study inputs for preserved component entry points."""
from dataclasses import asdict
from hashlib import sha256


def core(text, _raw):
    from importlib import import_module
    module = import_module(
        '.components.family_1.CoreInteractionSystem-Python.core_interaction_system',
        __package__,
    )
    engine = module.CoreEngine()
    engine.start()
    engine.enqueue('guided teaching study', text)
    return asdict(engine.tick())


def hydrogen(_text, raw):
    from .components.family_4.legacy.module_ternary_matrix import BalancedTernaryProcessor
    engine = BalancedTernaryProcessor()
    trits = engine.encode_bytes_balanced(raw)
    return {'input_bytes': len(raw), 'balanced_ternary': trits}


def carrier(_text, raw):
    from .components.family_0.carrier_lab import statistics
    bits = ''.join(f'{byte:08b}' for byte in raw)
    result = statistics(bits)
    return {key: result[key] for key in ('n', 'ones', 'zeros', 'runs', 'longest_run')}


def java_wave(section, raw):
    from .java_components import LOCK, bridge, on_ui
    classes = {
        'desktop-java-1-0': 'CallbackGraphicsEngineFrame',
        'desktop-java-1-1': 'WaveVisualizerPanel',
    }
    bits = ''.join(f'{byte:08b}' for byte in raw)
    alignment = 2 * bits.count('1') / len(bits) - 1
    coherence = 1 - sum(a != b for a, b in zip(bits, bits[1:])) / (len(bits) - 1)
    # Separate windowless study instances keep the user's open controls independent.
    study_id = 'teaching/' + section
    with LOCK:
        studio = bridge()
        on_ui(studio.open, study_id, 'family_import_1', classes[section])
        updated = int(on_ui(studio.coupleRuntime, study_id, alignment, coherence))
    if not updated:
        raise ValueError('The original section has no supported wave callback')
    return {'updated_drawings': updated, 'alignment': alignment, 'coherence': coherence}


ADAPTERS = {
    'core': core,
    'hydrogen': hydrogen,
    'carrier': carrier,
    'desktop-java-1-0': lambda _text, raw: java_wave('desktop-java-1-0', raw),
    'desktop-java-1-1': lambda _text, raw: java_wave('desktop-java-1-1', raw),
}


def study(section, lesson):
    text = (lesson['text'] or lesson['id'])[:240]
    raw = text.encode('utf-8')
    return {'input_sha256': sha256(raw).hexdigest(), 'input_bytes': len(raw),
            'calculation': ADAPTERS[section](text, raw)}
