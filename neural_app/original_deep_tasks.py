"""Bounded entry points for the deeper original engines."""
from functools import lru_cache
from importlib import import_module
from math import isclose, isfinite
from pathlib import Path
from threading import Lock


@lru_cache(maxsize=1)
def forecast_engine():
    from .components.family_14.PostscarcityHub.neural_engine import NeuralEngine

    folder = Path(__file__).resolve().parents[1] / 'preserved/sources/postscarcity/PostscarcityHub/models'
    return NeuralEngine(folder)


forecast_lock = Lock()


def forecast(data):
    with forecast_lock:
        result = forecast_engine().infer(data)
    predicted, reference = result['predicted'], result['rule_reference']
    return result, {
        'four_matched_metrics': len(predicted) == 4 and predicted.keys() == reference.keys(),
        'bounded_forecasts': all(0 <= value <= 100 for value in (*predicted.values(), *reference.values())),
    }


def core_dynamics(data):
    signals = data.get('signals')
    if (set(data) != {'signals'} or not isinstance(signals, list) or not 1 <= len(signals) <= 24
            or any(type(value) not in (int, float) or not -1 <= value <= 1 for value in signals)):
        raise ValueError('Supply 1 to 24 signals between -1 and 1.')
    module = import_module('.components.family_1.CoreInteractionSystem-Python.core_interaction_system', __package__)
    engine = module.CoreEngine()
    engine.start()
    samples = []
    for signal in signals:
        engine.enqueue('study', 'bounded study signal', explicit=signal)
        sample = engine.tick(dt=0.25)
        samples.append({key: getattr(sample, key) for key in (
            'input', 'output', 'stability', 'probability_zero', 'probability_one')})
    return {'samples': samples}, {
        'inputs_preserved': all(isclose(row['input'], value) for row, value in zip(samples, signals)),
        'finite_samples': all(isfinite(value) for row in samples for value in row.values()),
        'normalized_probabilities': all(
            0 <= row['probability_zero'] <= 1 and 0 <= row['probability_one'] <= 1
            and isclose(row['probability_zero'] + row['probability_one'], 1) for row in samples),
    }


def inference_observatory(data):
    from .components.family_2.source.reference_calculators import LawSoulsOverDigitsController

    metrics = ('exploitation_index', 'human_uplift_index', 'resource_efficiency')
    if (set(data) != {'intent', *metrics} or not isinstance(data['intent'], str)
            or not 1 <= len(data['intent']) <= 240
            or any(type(data[key]) not in (int, float) or not 0 <= data[key] <= 1 for key in metrics)):
        raise ValueError('Supply a short intent and three metrics between zero and one.')
    result = LawSoulsOverDigitsController().evaluate_inference_intent(dict(data))
    blocked = data['exploitation_index'] > 0 or 'profit_over_life' in data['intent'].lower()
    expected = 'QUARANTINED' if blocked else 'SANCTIFIED_AND_ENFORCED'
    profile = result.get('allocation_profile', {})
    return {'decision': result['status'], 'reason': result.get('reason'),
            'allocation_multiplier_output': profile.get('resource_efficiency'),
            'scope': 'Local intent classification on supplied scenario metrics'}, {
        'matches_original_branch': result['status'] == expected,
        'allocation_shape': not profile if blocked else (
            profile.get('output_distribution') == 'OPEN_COMMONS'
            and isclose(profile.get('resource_efficiency', -1), 10 * data['resource_efficiency'])),
    }


DEEP_TASKS = {'postscarcity-forecast': forecast, 'core-dynamics': core_dynamics,
              'inference-observatory-intent': inference_observatory}
