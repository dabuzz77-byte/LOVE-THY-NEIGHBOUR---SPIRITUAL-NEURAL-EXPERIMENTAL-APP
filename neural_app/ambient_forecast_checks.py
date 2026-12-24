"""Score committed numeric forecasts against the next distinct capture."""
from collections import OrderedDict


class NumericForecastChecks:
    """Keep one pending forecast per model and a bounded error window per source."""

    WINDOW = 32
    MINIMUM = 12

    def __init__(self):
        self.sources = OrderedDict()

    def score(self, source, first_byte):
        state = self.sources.setdefault(source, {'pending': {}, 'history': {}})
        self.sources.move_to_end(source)
        while len(self.sources) > 32:
            self.sources.popitem(last=False)
        actual = first_byte / 127.5 - 1
        for name, predictions in state['pending'].items():
            errors = tuple((value - actual) ** 2 for value in predictions)
            history = state['history'].setdefault(name, [])
            history.append(errors)
            del history[:-self.WINDOW]
        state['pending'] = {}

    def commit(self, source, raw, check):
        state = self.sources[source]
        mean = sum(raw) / len(raw) / 127.5 - 1
        persistence = raw[-1] / 127.5 - 1
        for key in ('temporal_prediction', 'representation_prediction'):
            result = check[key]
            prediction = result.get('forecast_normalized_byte')
            if prediction is None:
                continue
            name = result.get('forecast_predictor', 'temporal')
            if name in ('mean', 'persistence'):
                continue
            # Commit even a withheld candidate so it can recover on new evidence.
            state['pending'][name] = (prediction, mean, persistence)
            rows = state['history'].get(name, [])
            summary = {
                'predictor': name, 'recent_forecasts': len(rows),
                'evaluated_before_training': True, 'contradicted': False,
                'status': 'waiting-for-next-capture',
                'minimum_forecasts': self.MINIMUM, 'window': self.WINDOW,
                'scope': 'First byte of the next distinct capture of this source. Gaps may break continuity.',
            }
            if rows:
                model, average, last = (sum(col) / len(rows) for col in zip(*rows))
                best = min(average, last)
                # A model can predict neighbours within one block yet fail across
                # discontinuous blocks. Require a sustained, material loss to veto it.
                contradicted = len(rows) >= self.MINIMUM and model > 1.2 * best + 1e-12
                summary.update(status='evaluated', model_mse=model, mean_baseline_mse=average,
                               persistence_baseline_mse=last, contradicted=contradicted,
                               gain_over_best_baseline=best - model)
            result['next_capture_forecast_check'] = summary
