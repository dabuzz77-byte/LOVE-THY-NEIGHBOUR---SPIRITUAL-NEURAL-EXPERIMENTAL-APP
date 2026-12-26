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


def lesson_coordinates(raw):
    # Give numeric models two reproducible coordinates from the excerpt bytes.
    first = raw[::2]
    second = raw[1::2] or first
    return [sum(part) / (255 * len(part)) for part in (first, second)]


def atelier(_text, raw):
    from .components.family_6.atelier import Engine
    engine = Engine()
    engine.stochastic = False
    engine.stimulus = 2 * lesson_coordinates(raw)[0] - 1
    engine.step()
    return {'values': engine.values, 'ticks': engine.ticks}


def monad(_text, raw):
    from .components.family_13.monad_matrix_engine import MonadEngine
    engine = MonadEngine()
    # Apply the section's four-bit model to every nibble rather than classifying the text.
    output = []
    for byte in raw:
        for nibble in (byte >> 4, byte & 15):
            engine.active_register = nibble
            engine.process_bitwise_gates()
            output.append(engine.purified_register)
    return {'registers': output, 'model': 'four-bit register transform'}


def original_neural(_text, raw):
    from .components.family_16.unified_graphical_engine import NeuralNetwork
    coordinates = lesson_coordinates(raw)
    return {'coordinates': coordinates, 'probability': NeuralNetwork().predict(coordinates)}


def godmind(_text, raw):
    from .components.family_3.neural_lab.module2 import TotalBitRealityEngine
    coordinates = lesson_coordinates(raw)
    probabilities = TotalBitRealityEngine().predict([coordinates])
    return {'coordinates': coordinates, 'probability': float(probabilities[0][0])}


def scenario_hub(_text, raw):
    from .components.family_14.PostscarcityHub.neural_engine import NeuralEngine
    from .runtime import ROOT
    access, comfort = lesson_coordinates(raw)
    model = NeuralEngine(ROOT / 'preserved/sources/postscarcity/PostscarcityHub/models')
    return model.infer({'access': 100 * access, 'comfort': 100 * comfort,
                        'transition': 50, 'automation': 50, 'valve': True, 'gate': True})


def java_render(family, panel_class, method, parameter, value):
    """Call an identified local panel's numeric input and render its own output."""
    from jpype import JClass
    from .java_components import LOCK, on_ui
    from .website_java import java_class

    def render(owner):
        constructor = owner.getDeclaredConstructor()
        constructor.setAccessible(True)
        panel = constructor.newInstance()
        update = owner.getDeclaredMethod(method, parameter.class_)
        update.setAccessible(True)
        update.invoke(panel, parameter(value))
        width, height = 320, 200
        panel.setSize(width, height)
        image = JClass('java.awt.image.BufferedImage')(width, height, 2)
        graphics = image.createGraphics()
        try:
            panel.paint(graphics)
        finally:
            graphics.dispose()
        pixels = image.getRGB(0, 0, width, height, None, 0, width)
        digest = sha256(bytes(channel for pixel in pixels
                               for channel in ((pixel >> 16) & 255, (pixel >> 8) & 255, pixel & 255)))
        return {'input': value, 'width': width, 'height': height, 'render_sha256': digest.hexdigest()}

    with LOCK:
        owner = java_class(family, panel_class).class_
        return on_ui(render, owner)


def register_panel(_text, raw):
    from jpype import JInt
    return java_render('family_import_29', 'GodEngineInteractConsole$RegisterPanel',
                       'updateLatticeStates', JInt, sum(raw) % 2)


def virtue_balancer(_text, raw):
    from jpype import JLong
    return java_render('family_import_55', 'CenterMatrixViewPanel',
                       'updateSystemAnimation', JLong, sum(raw) % 1000)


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
    'atelier': atelier,
    'monad': monad,
    'unified-neural': original_neural,
    'godmind': godmind,
    'scenario-hub': scenario_hub,
    'desktop-java-29-0': register_panel,
    'desktop-java-55-0': virtue_balancer,
}


def study(section, lesson):
    text = (lesson['text'] or lesson['id'])[:240]
    raw = text.encode('utf-8')
    return {'input_sha256': sha256(raw).hexdigest(), 'input_bytes': len(raw),
            'calculation': ADAPTERS[section](text, raw)}
